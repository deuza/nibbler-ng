#!/usr/bin/env bash
set -e

# Builds Lc0 on this computer and puts it in the settings folder of Nibbler-NG, where
# Nibbler-NG looks for it. Lc0 publishes no Linux binary, and a build of Lc0 is made for
# the processor it is built on: this is why the Linux archive of Nibbler-NG has no Lc0.
#
# The sources are those of the Lc0 that comes with Nibbler-NG on Windows: the two commits
# that engines.lock names, fetched by their hash. Lc0 needs a network to play: the one of
# the official Windows archive of the same Lc0, which engines.lock names with its SHA256.
#
# It comes with Nibbler-NG for Linux, in its folder engines, next to engines.lock. Run it from
# your own account, for example after an installation for all the users:
#     bash /opt/nibbler-ng/engines/install_lc0.sh
# or from a clone of the repository:
#     bash files/scripts/install_lc0.sh
# If packages are missing, it shows the command that installs them, and only runs it, with
# sudo, once you have said yes. The rest never needs sudo.
#
# install_linux.sh runs it with --offer, once Nibbler-NG is installed: it then asks before it
# builds anything, and does nothing if this very Lc0 is already there.

# with CDPATH set, cd can write the folder it found, which would end up in the path below
unset CDPATH
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOCK="${SCRIPT_DIR}/engines.lock"
PACKAGES="git g++ meson ninja-build libopenblas-dev zlib1g-dev curl"
# the command to give when Lc0 is left for later (%q: with quotes where the path needs them)
AGAIN="bash $(printf '%q' "${SCRIPT_DIR}/$(basename "${BASH_SOURCE[0]}")")"

OFFER="no"
if [[ "$1" == --offer ]]; then
    OFFER="yes"
    echo
else
    echo "You are building Lc0 for Nibbler-NG, on this computer and for this account"
fi

if [[ "$(uname -s)" != Linux ]]; then
    echo "This script is for Linux: on Windows, Lc0 comes with Nibbler-NG, and on macOS,"
    echo "Nibbler-NG uses the Lc0 of Homebrew (brew install lc0)"
    echo "Aborting"
    exit 1
fi

# Lc0 goes to the settings folder of one user, and Nibbler-NG does not run as root
if [[ "$(id -u)" -eq 0 ]]; then
    if [[ "${OFFER}" == yes ]]; then
        echo "Lc0 can be added too, for one account at a time. From yours, not as root, run:"
        echo "    ${AGAIN}"
        exit 0
    fi
    echo "Please run this script from your own account, not as root:"
    echo "Lc0 goes to the settings folder of Nibbler-NG, in your home folder"
    echo "Aborting"
    exit 1
fi

if [[ ! -f "${LOCK}" ]]; then
    echo "${LOCK} is missing: run this script from the folder engines of Nibbler-NG,"
    echo "or from a clone of the repository"
    echo "Aborting"
    exit 1
fi

# field N of the line "source <platform> <folder> <commit> <git URL>" of engines.lock
lock_source() {
    awk -v d="$1" -v n="$2" '$1 == "source" && $3 == d { print $n; exit }' "${LOCK}"
}

# field N of the line "archive windows lc0 <SHA256> <URL>" of engines.lock
lock_archive() {
    awk -v n="$1" '$1 == "archive" && $2 == "windows" && $3 == "lc0" { print $n; exit }' "${LOCK}"
}

LC0_COMMIT=$(lock_source lc0/src 4)
LC0_URL=$(lock_source lc0/src 5)
COMMON_COMMIT=$(lock_source lc0/src/libs/lczero-common 4)
COMMON_URL=$(lock_source lc0/src/libs/lczero-common 5)
ARCHIVE_SHA256=$(lock_archive 4)
ARCHIVE_URL=$(lock_archive 5)

for VALUE in "${LC0_COMMIT}" "${LC0_URL}" "${COMMON_COMMIT}" "${COMMON_URL}" "${ARCHIVE_SHA256}" "${ARCHIVE_URL}"; do
    if [[ -z "${VALUE}" ]]; then
        echo "${LOCK} does not name the sources of Lc0 and its Windows archive"
        echo "Aborting"
        exit 1
    fi
done

# the settings folder of Nibbler-NG: the XDG Base Directory Specification says to ignore
# a relative path
CONFIG_HOME="${XDG_CONFIG_HOME:-}"
if [[ "${CONFIG_HOME}" != /* ]]; then
    CONFIG_HOME="${HOME}/.config"
fi
SETTINGS_DIR="${CONFIG_HOME}/Nibbler-NG"
INSTALL_DIR="${SETTINGS_DIR}/lc0"

# create the temp dir, removed when the script ends, whatever the outcome (error, "n", Ctrl-C),
# with the folder that only exists while Lc0 is being put in place
TEMP_DIR=$(mktemp -d)
trap 'rm -rf "${TEMP_DIR}" "${INSTALL_DIR}.new"' EXIT

# check the tools, then the two libraries with their headers, before anything is downloaded
# (python3 comes with meson, and unpacks the network)
find_missing() {
    local TOOL
    MISSING=""
    for TOOL in git g++ meson ninja python3 curl sha256sum; do
        if ! command -v "${TOOL}" 1>/dev/null 2>&1; then
            MISSING="${MISSING} ${TOOL}"
        fi
    done
    if command -v g++ 1>/dev/null 2>&1; then
        # Fedora and Arch put the headers of OpenBLAS in a folder of their own, where Lc0 looks too
        # (openblas_include, in its meson_options.txt)
        if ! printf '#include <cblas.h>\nint main() { return 0; }\n' |
            g++ -x c++ - -o "${TEMP_DIR}/check-openblas" -I/usr/include/openblas -lopenblas 1>/dev/null 2>&1; then
            MISSING="${MISSING} OpenBLAS(libopenblas-dev)"
        fi
        if ! printf '#include <zlib.h>\nint main() { return 0; }\n' |
            g++ -x c++ - -o "${TEMP_DIR}/check-zlib" -lz 1>/dev/null 2>&1; then
            MISSING="${MISSING} zlib(zlib1g-dev)"
        fi
    fi
}
find_missing

# the commands that install all of it, one per line, on the distributions where this script was
# tried, and on those that say they derive from them (os-release(5), which a shell can read).
# Those that derive from Red Hat Enterprise Linux name Fedora too, but most of them keep some of
# these packages in a repository that is not enabled
INSTALL=()
# shellcheck source=/dev/null
for DISTRIBUTION in $(. /etc/os-release 2>/dev/null && echo "${ID} ${ID_LIKE}"); do
    case "${DISTRIBUTION}" in
        debian | ubuntu) INSTALL=("apt update" "apt install ${PACKAGES}") ;;
        fedora) INSTALL=("dnf install git gcc-c++ meson ninja-build openblas-devel zlib-devel curl") ;;
        arch) INSTALL=("pacman -S --needed git gcc meson ninja openblas zlib curl") ;;
        opensuse* | suse) INSTALL=("zypper install git gcc-c++ meson ninja openblas-devel zlib-devel curl") ;;
        rhel) break ;;
    esac
    if [[ ${#INSTALL[@]} -gt 0 ]]; then
        break
    fi
done

# what to do by hand, when this script cannot install the packages
say_by_hand() {
    if [[ ${#INSTALL[@]} -gt 0 ]]; then
        echo "As root, install the packages that the build needs:"
        printf '    %s\n' "${INSTALL[@]}"
    else
        echo "Missing on this computer:${MISSING}"
        echo "On Debian or Ubuntu, root installs everything this script needs with:"
        echo "    apt install ${PACKAGES}"
    fi
    echo "Then, from your own account, run:"
    echo "    ${AGAIN}"
}

# a question with y or n for an answer, where the end of the input is a no. What was typed before
# the question does not answer it, such as Enter after the y of an earlier question
ask() {
    local ANSWER
    if [[ -t 0 ]]; then
        while read -r -t 0; do
            read -r || break
        done
    fi
    while read -r -p "$1 [y/n] " ANSWER; do
        case "${ANSWER}" in
            [Yy]*) return 0 ;;
            [Nn]*) return 1 ;;
        esac
    done
    echo
    return 1
}

# check if already installed: only a folder that holds an Lc0 is replaced
INTRO="Lc0 can be added now, for this account."
if [[ -e "${INSTALL_DIR}" ]]; then
    if [[ ! -f "${INSTALL_DIR}/lc0" ]]; then
        echo "${INSTALL_DIR} exists, but it does not hold an Lc0"
        echo "Aborting"
        exit 1
    fi
    if [[ "${OFFER}" == yes ]]; then
        # an Lc0 that this script built gives the start of its commit at the end of its name:
        # "id name Lc0 v0.32.1+git.fd71a2d"
        THERE=$(printf 'uci\nquit\n' | timeout 20 "${INSTALL_DIR}/lc0" 2>/dev/null | sed -n 's/^id name //p')
        if [[ "${THERE}" == *+git.?* ]] && [[ "${LC0_COMMIT}" == "${THERE##*+git.}"* ]]; then
            echo "${THERE}, built for this account in ${INSTALL_DIR}, is left as it is"
            exit 0
        fi
        # the version is in the address of the archive: .../releases/download/v0.32.1/<archive>
        INTRO="This account has ${THERE:-an Lc0 that does not start}. The one of this Nibbler-NG, $(basename "$(dirname "${ARCHIVE_URL}")"), can replace it now."
    else
        echo "${INSTALL_DIR} already exists!"
        echo "It looks like Lc0 was already built for Nibbler-NG on this account"
        if ! read -r -p "Would you like to build it again and replace it? [y/n]" -n 1 CONFIRM_INSTALL; then
            CONFIRM_INSTALL=""
        fi
        echo
        if ! [[ "$CONFIRM_INSTALL" =~ ^[Yy]$ ]]; then
            echo "Aborting"
            exit 1
        fi
    fi
fi

# the offer of install_linux.sh, and the packages: nothing is installed or built without a yes
if [[ "${OFFER}" == yes ]] || [[ -n "${MISSING}" ]]; then
    NOT_NOW=1
    if [[ "${OFFER}" == yes ]]; then
        # a no to install_linux.sh is an answer, not an error
        NOT_NOW=0
        echo "${INTRO}"
        echo "It is built on this computer, in a few minutes."
    fi
    QUESTION="Build Lc0?"
    if [[ -n "${MISSING}" ]]; then
        if [[ ${#INSTALL[@]} -eq 0 ]] || ! command -v sudo 1>/dev/null 2>&1; then
            say_by_hand
            exit "${NOT_NOW}"
        fi
        echo "The build needs some packages, which this script installs with:"
        printf '    sudo %s\n' "${INSTALL[@]}"
        QUESTION="Install them and build Lc0?"
    fi
    if ! ask "${QUESTION}"; then
        echo "To do it later, run:"
        echo "    ${AGAIN}"
        exit "${NOT_NOW}"
    fi
    if [[ -n "${MISSING}" ]]; then
        # true and not -v, which can ask for a password where sudo itself needs none
        if ! sudo true; then
            echo "sudo failed"
            say_by_hand
            exit 1
        fi
        for COMMAND in "${INSTALL[@]}"; do
            # an error is not the end: what counts is whether something is still missing
            # shellcheck disable=SC2086 # the words of one of the commands above
            sudo ${COMMAND} || true
        done
        find_missing
        if [[ -n "${MISSING}" ]]; then
            echo "Still missing on this computer:${MISSING}"
            echo "Aborting"
            exit 1
        fi
    fi
fi

cd "${TEMP_DIR}"

# the network first, since it is quicker to get than Lc0 is to build: the only one of the
# official Windows archive of this Lc0
ARCHIVE_NAME=$(basename "${ARCHIVE_URL}")
echo "Downloading ${ARCHIVE_URL}, for its network"
if ! curl -fL -o "${ARCHIVE_NAME}" "${ARCHIVE_URL}"; then
    echo "Failed to download ${ARCHIVE_NAME}"
    echo "Aborting"
    exit 1
fi
if echo "${ARCHIVE_SHA256}  ${ARCHIVE_NAME}" | sha256sum -c -; then
    echo "Checksum verified"
else
    echo "${ARCHIVE_NAME} does not match its SHA256 in engines.lock"
    echo "Aborting"
    exit 1
fi
mkdir network
if ! python3 -I -c 'import os, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    names = [name for name in archive.namelist() if name.endswith(".pb.gz")]
    if len(names) != 1:
        sys.exit(1)
    with archive.open(names[0]) as source, open(os.path.join(sys.argv[2], os.path.basename(names[0])), "wb") as target:
        target.write(source.read())' "${ARCHIVE_NAME}" network; then
    echo "${ARCHIVE_NAME} was expected to hold one network (*.pb.gz)"
    echo "Aborting"
    exit 1
fi

# one commit, fetched by its hash: git checks that what it receives matches it
fetch_commit() {
    git init -q "$1"
    git -C "$1" remote add origin "$2"
    if ! git -C "$1" fetch -q --depth 1 origin "$3"; then
        echo "Failed to fetch commit $3 from $2"
        echo "Aborting"
        exit 1
    fi
    git -C "$1" -c advice.detachedHead=false checkout -q FETCH_HEAD
    if [[ "$(git -C "$1" rev-parse HEAD)" != "$3" ]]; then
        echo "Unexpected commit in $1"
        echo "Aborting"
        exit 1
    fi
}

echo "Fetching the sources of Lc0, commit ${LC0_COMMIT}"
fetch_commit lc0 "${LC0_URL}" "${LC0_COMMIT}"

# the commit of lczero-common in engines.lock must be the one that Lc0 itself points to
WANTED_COMMON=$(git -C lc0 ls-tree HEAD libs/lczero-common | awk '{ print $3 }')
if [[ "${WANTED_COMMON}" != "${COMMON_COMMIT}" ]]; then
    echo "lczero-common: engines.lock says ${COMMON_COMMIT}, Lc0 points to ${WANTED_COMMON}"
    echo "Aborting"
    exit 1
fi
fetch_commit lc0/libs/lczero-common "${COMMON_URL}" "${COMMON_COMMIT}"

# the BLAS backend with OpenBLAS: the Lc0 for CPU of the Windows archive uses the BLAS
# backend too. No tests, no ONNX, no OpenCL: they would need more packages.
# Meson downloads abseil-cpp and Eigen itself, and checks them against the hashes that
# the sources of Lc0 hold.
echo "Building Lc0: a few minutes"
if ! meson setup lc0/build/release lc0 --buildtype release -Dgtest=false -Donnx=false -Dopencl=false ||
    ! ninja -C lc0/build/release; then
    echo "Failed to build Lc0: see the messages above"
    echo "Aborting"
    exit 1
fi

# the Lc0 that was built must answer
if ! printf 'uci\nquit\n' | lc0/build/release/lc0 2>/dev/null | grep -q '^uciok'; then
    echo "The Lc0 that was built does not answer"
    echo "Aborting"
    exit 1
fi

# put everything in a new folder next to the final one, then swap them. Nibbler-NG makes
# its settings folder readable by its user only: so does this script if it comes first
if [[ ! -d "${SETTINGS_DIR}" ]]; then
    mkdir -p "${CONFIG_HOME}"
    mkdir -m 700 "${SETTINGS_DIR}"
fi
rm -rf "${INSTALL_DIR}.new"
mkdir "${INSTALL_DIR}.new"
cp lc0/build/release/lc0 "${INSTALL_DIR}.new/lc0"
cp lc0/COPYING "${INSTALL_DIR}.new/COPYING"
cp network/*.pb.gz "${INSTALL_DIR}.new/"
chmod 755 "${INSTALL_DIR}.new/lc0"
chmod 644 "${INSTALL_DIR}.new/COPYING" "${INSTALL_DIR}.new"/*.pb.gz

# from that folder, Lc0 must find its network and give a move, as it will for Nibbler-NG.
# bash forgets the coprocess as soon as it ends: its pipes and its PID are copied first
BESTMOVE=""
coproc LC0 { exec "${INSTALL_DIR}.new/lc0" 2>/dev/null; }
LC0_READ="${LC0[0]}"
LC0_WRITE="${LC0[1]}"
LC0_RUNNING="${LC0_PID}"
{ printf 'position startpos\ngo nodes 1\n' 1>&"${LC0_WRITE}"; } 2>/dev/null || true
while read -r -t 120 -u "${LC0_READ}" LINE 2>/dev/null; do
    if [[ "${LINE}" == bestmove* ]]; then
        BESTMOVE="${LINE}"
        break
    fi
done
{ printf 'quit\n' 1>&"${LC0_WRITE}"; } 2>/dev/null || true
if [[ -z "${BESTMOVE}" ]]; then
    kill "${LC0_RUNNING}" 2>/dev/null || true
fi
wait "${LC0_RUNNING}" 2>/dev/null || true
if [[ -z "${BESTMOVE}" ]]; then
    echo "The Lc0 that was built gives no move with its network"
    echo "Aborting"
    rm -rf "${INSTALL_DIR}.new"
    exit 1
fi
echo "Lc0 answers: ${BESTMOVE}"

rm -rf "${INSTALL_DIR}"
mv "${INSTALL_DIR}.new" "${INSTALL_DIR}"

echo "Lc0 is in ${INSTALL_DIR}"
echo "In Nibbler-NG, Lc0 is now in Engine > Choose known engine...,"
echo "and Maia is in the box of Play > Play against an engine..."
# next to engines.json, this script is the one of the Nibbler-NG that holds them both
if [[ ! -f "${SCRIPT_DIR}/engines.json" ]]; then
    echo "A Nibbler-NG older than this script does not look there:"
    echo "show it this Lc0 with Engine > Choose engine..."
fi

#!/usr/bin/env bash
set -e

BASE_URL="https://github.com/deuza/nibbler-ng"

# check curl
if ! command -v curl 1>/dev/null 2>&1 ; then
    echo "Please install curl and make sure it's added to \$PATH"
    echo "Aborting"
    exit 1
fi

# check sha256sum, used to verify the download
if ! command -v sha256sum 1>/dev/null 2>&1 ; then
    echo "Please install sha256sum (coreutils) and make sure it's added to \$PATH"
    echo "Aborting"
    exit 1
fi

# start
echo "You are installing Nibbler-NG"

# an installation of Nibbler-NG holds its executable and the package.json of the application
is_nibbler_ng() {
    [[ -x "$1/nibbler-ng" ]] && grep -qs '"name": "nibbler-ng"' "$1/resources/app/package.json"
}

# choose where to install, before anything is downloaded: for all the users, in the
# folders of the system, with sudo; or for you only, in your home folder, without sudo
DATA_HOME="${XDG_DATA_HOME:-}"
# the XDG Base Directory Specification says to ignore a relative path
if [[ "${DATA_HOME}" != /* ]]; then
    DATA_HOME="${HOME}/.local/share"
fi
SYSTEM_DIR="/opt/nibbler-ng"
USER_DIR="${DATA_HOME}/nibbler-ng"
echo "Where should Nibbler-NG be installed?"
echo "  1) for all the users, in ${SYSTEM_DIR} (needs sudo)"
echo "  2) for you only, in ${USER_DIR}"
while true; do
    if ! read -r -p "Your choice [1]: " INSTALL_FOR; then
        echo
        echo "Aborting"
        exit 1
    fi
    INSTALL_FOR="${INSTALL_FOR:-1}"
    case "${INSTALL_FOR}" in
        1 | 2) break ;;
        *) echo "Please answer 1 or 2" ;;
    esac
done
if [[ "${INSTALL_FOR}" == 1 ]]; then
    INSTALL_DIR="${SYSTEM_DIR}"
    OTHER_DIR="${USER_DIR}"
    BIN_DIR="/usr/local/bin"
    SHARE_DIR="/usr/local/share"
    # all the users must be able to read what is installed, whatever the umask of this account
    umask 022
else
    INSTALL_DIR="${USER_DIR}"
    OTHER_DIR="${SYSTEM_DIR}"
    BIN_DIR="${HOME}/.local/bin"
    SHARE_DIR="${DATA_HOME}"
fi

# the menu entry starts Nibbler-NG by its full path, between double quotes, where these
# characters would need an escape (Desktop Entry Specification); sed below uses | and &
case "${INSTALL_DIR}" in
    *[\"\`\$\\=%\|\&]* | *$'\n'*)
        echo "${INSTALL_DIR} holds a character that the menu entry cannot hold"
        echo "Aborting"
        exit 1
        ;;
esac

# check if already installed: only an installation of Nibbler-NG is replaced
if [[ -e "${INSTALL_DIR}" ]]; then
    if ! is_nibbler_ng "${INSTALL_DIR}"; then
        echo "${INSTALL_DIR} exists, but it is not an installation of Nibbler-NG"
        echo "If it is what is left of one, or one that this account cannot read, remove it,"
        echo "then run this script again"
        echo "Aborting"
        exit 1
    fi
    echo "${INSTALL_DIR} already exists!"
    echo "It looks like there is an existing installation of Nibbler-NG on your system"
    if ! read -r -p "Would you like to overwrite it? [y/n]" -n 1 CONFIRM_INSTALL; then
        CONFIRM_INSTALL=""
    fi
    echo
    if ! [[ "$CONFIRM_INSTALL" =~ ^[Yy]$ ]]; then
        echo "Aborting"
        exit 1
    fi
fi

# sudo is only for an installation for all the users, and not when the script runs as root
USE_SUDO="no"
if [[ "${INSTALL_FOR}" == 1 ]] && [[ "$(id -u)" -ne 0 ]]; then
    USE_SUDO="yes"
    echo "This will require sudo privilege."
    # true and not -v, which can ask for a password where sudo itself needs none
    if ! sudo true; then
        echo "sudo failed: choose 2 to install Nibbler-NG for you only"
        echo "Aborting"
        exit 1
    fi
fi

# run a command with sudo when the installation needs it
as_installer() {
    if [[ "${USE_SUDO}" == yes ]]; then
        sudo "$@"
    else
        "$@"
    fi
}

# get the latest release version: GitHub redirects this address to the page of that release
LATEST_URL=$(curl -fs -o /dev/null -w "%{redirect_url}" "${BASE_URL}/releases/latest" || true)
if [[ "${LATEST_URL}" != */releases/tag/v* ]]; then
    echo "GitHub did not say which release of Nibbler-NG is the latest"
    echo "Check your connection, then run this script again"
    echo "Aborting"
    exit 1
fi
VERSION=$(basename "${LATEST_URL}")
echo "Latest release is ${VERSION}"
ARCHIVE_NAME="nibbler-ng-${VERSION#v}-linux.tar.gz"
ARCHIVE_URL="${BASE_URL}/releases/download/${VERSION}/${ARCHIVE_NAME}"
SUMS_URL="${BASE_URL}/releases/download/${VERSION}/SHA256SUMS"

# create and enter temp dir
TEMP_DIR=$(mktemp -d)
# remove it when the script ends, whatever the outcome (error, "n", Ctrl-C), with the folder
# that only exists while Nibbler-NG is being put in place (see below). If the script stops
# between the two moves of the swap, the version that was there comes back first
STAGING_DIR=""
clean_up() {
    cd /
    rm -rf "${TEMP_DIR}"
    if [[ -n "${STAGING_DIR}" ]]; then
        if [[ -e "${STAGING_DIR}/old" ]] && [[ ! -e "${INSTALL_DIR}" ]]; then
            as_installer mv "${STAGING_DIR}/old" "${INSTALL_DIR}"
        fi
        as_installer rm -rf "${STAGING_DIR}"
    fi
}
trap clean_up EXIT
cd "${TEMP_DIR}"

# download
echo "Downloading release from ${ARCHIVE_URL}"
if curl -fOL "${ARCHIVE_URL}" && curl -fsSL -o SHA256SUMS "${SUMS_URL}"; then
    echo "Successfully downloaded ${ARCHIVE_NAME} and SHA256SUMS"
else
    echo "Failed to download ${ARCHIVE_NAME} or SHA256SUMS"
    echo "Exiting"
    exit 1
fi

# verify: the archive must match its line in the SHA256SUMS of the release
if awk -v name="${ARCHIVE_NAME}" '$2 == name' SHA256SUMS | sha256sum -c -; then
    echo "Checksum verified"
else
    echo "${ARCHIVE_NAME} does not match the SHA256SUMS of the release"
    echo "Exiting"
    exit 1
fi

# extract
echo "Extracting..."
tar -xzf "${ARCHIVE_NAME}"
echo "Successfully extracted Nibbler-NG"
EXTRACTED_NAME="${ARCHIVE_NAME%.tar.gz}"

# prepare
chmod +x "${EXTRACTED_NAME}/nibbler-ng"
mv "${EXTRACTED_NAME}/resources/"{nibbler.png,nibbler.svg,linux} ./

# start install
BIN_SYMLINK_PATH="${BIN_DIR}/nibbler-ng"
DESKTOP_ENTRY_PATH="${SHARE_DIR}/applications/nibbler-ng.desktop"
ICON_PNG_PATH="${SHARE_DIR}/icons/hicolor/512x512/apps/nibbler-ng.png"
ICON_SVG_PATH="${SHARE_DIR}/icons/hicolor/scalable/apps/nibbler-ng.svg"
echo "Installing Nibbler-NG to ${INSTALL_DIR}"
echo "Creating binary symlink at ${BIN_SYMLINK_PATH}"
echo "Installing desktop entry to ${DESKTOP_ENTRY_PATH}"
echo "Installing icons to ${ICON_PNG_PATH} and ${ICON_SVG_PATH}"

# put the new version in a folder next to the final one. The temporary folder is often on
# another disk: this is then a copy, which a full disk or Ctrl-C can stop half way. Until it
# is complete, the version in place is not touched
STAGING_DIR="${INSTALL_DIR}.installing"
as_installer rm -rf "${STAGING_DIR}"
as_installer mkdir -p "${STAGING_DIR}"
if ! as_installer mv "${EXTRACTED_NAME}" "${STAGING_DIR}/new"; then
    echo "Failed to copy Nibbler-NG to ${STAGING_DIR}: nothing was installed or replaced"
    echo "If the disk is full, make room there, then run this script again"
    echo "Exiting"
    exit 1
fi
if [[ "${INSTALL_FOR}" == 1 ]]; then
    as_installer chown -R -h root:root "${STAGING_DIR}/new"
    # Chromium builds its sandbox by itself where the system lets it. Elsewhere, as on Ubuntu
    # since 24.04, it needs this file with these rights, or the command nibbler-ng does not start
    if [[ -f "${STAGING_DIR}/new/chrome-sandbox" ]]; then
        as_installer chmod 4755 "${STAGING_DIR}/new/chrome-sandbox"
    fi
fi

# swap the two versions: both moves are immediate
if [[ -e "${INSTALL_DIR}" ]]; then
    as_installer mv "${INSTALL_DIR}" "${STAGING_DIR}/old"
fi
as_installer mv "${STAGING_DIR}/new" "${INSTALL_DIR}"
as_installer rm -rf "${STAGING_DIR}"
STAGING_DIR=""

# remove old and make sure directories are created
for FILE in "${BIN_SYMLINK_PATH}" "${DESKTOP_ENTRY_PATH}" "${ICON_PNG_PATH}" "${ICON_SVG_PATH}"; do
    as_installer rm -rf "$FILE"
    as_installer mkdir -p "$(dirname "$FILE")"
done

# can Chromium build its sandbox by itself, without a file that belongs to root?
sandbox_works() {
    ! grep -qsx 1 /proc/sys/kernel/apparmor_restrict_unprivileged_userns &&
        { ! command -v unshare 1>/dev/null 2>&1 || unshare -Ur true 1>/dev/null 2>&1; }
}

# install new
if [[ "${INSTALL_FOR}" == 1 ]] || sandbox_works; then
    as_installer ln -s "${INSTALL_DIR}/nibbler-ng" "${BIN_SYMLINK_PATH}"
else
    # only root could give chrome-sandbox its rights: the command does as the menu entry
    echo "This system keeps Chromium from building its sandbox: the command nibbler-ng will"
    echo "start Nibbler-NG without it, with --no-sandbox, as the menu entry does"
    printf '#!/bin/sh\nexec "%s/nibbler-ng" --no-sandbox "$@"\n' "${INSTALL_DIR}" >"${BIN_SYMLINK_PATH}"
    chmod 755 "${BIN_SYMLINK_PATH}"
fi
sed -i "s|^Exec=.*|Exec=\"${INSTALL_DIR}/nibbler-ng\" --no-sandbox|" "linux/nibbler.desktop"
as_installer mv "linux/nibbler.desktop" "${DESKTOP_ENTRY_PATH}"
as_installer mv "nibbler.png" "${ICON_PNG_PATH}"
as_installer mv "nibbler.svg" "${ICON_SVG_PATH}"

# an installation for all the users belongs to root, not to the user who ran this script;
# -h changes the symbolic links themselves, never the files they point to
if [[ "${INSTALL_FOR}" == 1 ]]; then
    as_installer chown -h root:root "${BIN_SYMLINK_PATH}" \
        "${DESKTOP_ENTRY_PATH}" "${ICON_PNG_PATH}" "${ICON_SVG_PATH}"
fi

# done
echo "Successfully installed Nibbler-NG ${VERSION} to ${INSTALL_DIR}"
echo "You will be able to find Nibbler-NG in your launcher shortly"
case ":${PATH}:" in
    *":${BIN_DIR}:"*) ;;
    *) echo "${BIN_DIR} is not in your PATH: the command nibbler-ng works once it is (Debian adds it at your next login)" ;;
esac
if is_nibbler_ng "${OTHER_DIR}"; then
    echo "Another installation of Nibbler-NG, in ${OTHER_DIR}, is left as it is"
fi

# Lc0 is not in the archive, since it has no official build for Linux, but the script that builds
# it on this computer is. It asks first. The temporary folder is often in memory, and the build
# needs room there: what is left of the download goes first. Ctrl-C only stops the build of Lc0
LC0_SCRIPT="${INSTALL_DIR}/engines/install_lc0.sh"
if [[ -f "${LC0_SCRIPT}" ]]; then
    clean_up
    trap : INT
    if ! bash "${LC0_SCRIPT}" --offer; then
        echo "Nibbler-NG itself is installed. To try again to add Lc0, run:"
        echo "    bash $(printf '%q' "${LC0_SCRIPT}")"
    fi
fi

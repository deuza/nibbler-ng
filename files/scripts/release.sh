#!/bin/sh
#
# Build the release archives of Nibbler-NG in a reproducible way.
#
# Usage, from a clean clone of the repository, at the commit or tag to release:
#
#     sh files/scripts/release.sh
#
# Before the commit of a new release, to give it the latest mate puzzles (see
# step 7):
#
#     UPDATE_MATE_PUZZLES=1 sh files/scripts/release.sh
#
# What it does:
#
#   1. Reads the Nibbler-NG version from files/src/package.json and the Electron
#      version from files/scripts/builder.py, and checks that
#      files/scripts/install_mac.sh, which builds the macOS version on the
#      user's Mac, names the same two versions.
#   2. Downloads the official Electron archives for Windows and Linux (x64),
#      with Electron's own SHA256SUMS list, and checks them against it.
#   3. Downloads the official archives of the engines that come with Nibbler,
#      and those of the extra engines, from the addresses given in
#      files/scripts/engines.lock, and checks them against the SHA256 given
#      there.
#   4. Runs builder.py, which assembles the Windows and Linux versions, with
#      the licence and the documentation of Nibbler-NG next to the executable
#      (LICENSE.md, README, CHANGELOG, ENGINES and TECHNICAL), the screenshots
#      that the README and ENGINES show (files/misc/screenshots) and the licence
#      of Electron renamed LICENSE.electron.txt, then puts the engines in an
#      engines folder next to the executable, with the engines.json of the
#      platform (files/engines) and, for Lc0, its sources, fetched with git at
#      the commit given in engines.lock. Lc0 has no official build for Linux:
#      there, the folder gets the script that builds it on the computer of the
#      user, files/scripts/install_lc0.sh, with engines.lock, which it reads.
#   5. Puts the extra engines of each platform in an engines folder of their
#      own, with their sources where engines.lock gives a commit. Unpacked in
#      the folder of Nibbler-NG, they join the engines that come with it.
#   6. Normalises what could differ from one build to another (dates, file
#      permissions, file order, owners) and creates:
#          files/scripts/dist/nibbler-ng-<version>-engines-windows.zip
#          files/scripts/dist/nibbler-ng-<version>-engines-linux.tar.gz
#          files/scripts/dist/nibbler-ng-<version>-windows.zip
#          files/scripts/dist/nibbler-ng-<version>-linux.tar.gz
#          files/scripts/dist/nibbler-ng-<version>-mate-puzzles.tar.gz
#          files/scripts/dist/SHA256SUMS
#      The archives of extra engines come first: the engines folder of each
#      version of Nibbler-NG gets a file extra.json with the name, the size
#      and the SHA256 of the archive of extra engines of its platform, which
#      Engine > Install the extra engines... downloads and checks against it.
#   7. Builds the package of mate puzzles, the same for every platform, from
#      the puzzle database of Lichess (a dump of database.lichess.org, which it
#      downloads before anything else, and checks against the SHA256 given in
#      files/src/mate_puzzles.json).
#      Its size and its SHA256 are in that same file, written before the commit
#      of the release: Play > Mate puzzles > Install the puzzle database...
#      checks its download against them, macOS included, and the build stops if
#      the package differs.
#      Lichess serves the latest dump only, and replaces it about once a month:
#        - UPDATE_MATE_PUZZLES=1 is for a new release. If Lichess has a newer
#          dump than the one of mate_puzzles.json, it downloads it, checks it
#          against the SHA256 published by Lichess, makes the package, and
#          writes in mate_puzzles.json what describes them both, to be
#          committed. It builds nothing else.
#        - SKIP_MATE_PUZZLES=1 is for one who rebuilds an older release, whose
#          dump is gone: it leaves the package out. The other files are the
#          same, and SHA256SUMS then lists them alone.
#   8. Copies the two installation scripts, files/scripts/install_linux.sh and
#      files/scripts/install_mac.sh, into files/scripts/dist, as they are in
#      the commit, and lists them in SHA256SUMS after the archives: the
#      release holds them, so that they can be downloaded from it with no
#      clone of the repository, and the signature of SHA256SUMS covers them.
#
# These downloads stay in files/scripts/electron_zipped/, engines_zipped/ and
# puzzles_zipped/ (ignored by git), for the next build, and are checked on every
# run. Only the sources of the engines are fetched again by each build.
#
# All dates are set to SOURCE_DATE_EPOCH, see
# https://reproducible-builds.org/specs/source-date-epoch/
# If it is not set, the date of the current commit is used, so two builds of
# the same commit give the same archives, byte for byte, as long as the same
# tools are used (GNU tar, gzip and Info-ZIP zip). With other versions of these
# tools the archives may differ, but their contents must stay identical: the
# reliable check is then to extract both and compare them with diff -r.
#
# Needs: git, curl, sha256sum, python3, zip, GNU tar, gzip, zstd (unless
# SKIP_MATE_PUZZLES=1) and GNU coreutils (touch -d @SECONDS). Written for a
# POSIX shell; tested on Debian.

set -eu

die() {
	printf 'release.sh: %s\n' "$1" >&2
	exit 1
}

info() {
	printf '==> %s\n' "$1"
}

# download FILE SHA256 URL: puts in FILE what URL gives, unless FILE is already
# there with this SHA256. If FILE has another one, it is kept as FILE.old. If URL
# gives a file with another SHA256, it is deleted, FILE stays as it was, and the
# function returns 1, with the SHA256 received in $received.
download() {
	if [ ! -f "$1" ]; then
		info "Downloading ${1##*/}"
	elif printf '%s  %s\n' "$2" "$1" | sha256sum -c --status -; then
		return 0
	else
		info "Downloading ${1##*/}: the one in place has another SHA256"
	fi
	if ! curl --proto '=https' --tlsv1.2 -fL -o "$1.part" "$3"; then
		rm -f "$1.part"
		die "cannot download $3
If you have this file, place it there:
    $1"
	fi
	if ! printf '%s  %s\n' "$2" "$1.part" | sha256sum -c --status -; then
		received=$(sha256sum <"$1.part" | cut -d' ' -f1)
		rm -f "$1.part"
		return 1
	fi
	[ ! -f "$1" ] || mv "$1" "$1.old" || die "cannot rename $1"
	mv "$1.part" "$1" || die "cannot write $1"
}

# last_modified URL: when the file of URL was last changed, in seconds since
# 1970, or nothing if this cannot be read.
last_modified() {
	modified=$(curl --proto '=https' --tlsv1.2 --max-time 60 -fsSIL "$1" | tr -d '\r' |
		sed -n 's/^[Ll]ast-[Mm]odified: *//p' | tail -n 1)
	[ -z "$modified" ] || date -u -d "$modified" +%s || :
}

# Everything below must not depend on the environment of whoever runs the
# script: fixed locale for sorting, UTC for the dates stored in zip files, and
# a umask that does not leave files group-writable.
LC_ALL=C
TZ=UTC
export LC_ALL TZ
umask 022

for tool in git curl sha256sum python3 zip tar gzip find sort touch chmod awk sed; do
	command -v "$tool" >/dev/null 2>&1 || die "$tool is needed but was not found"
done

case ${SKIP_MATE_PUZZLES:-} in
'' | 0) skip_puzzles= ;;
1) skip_puzzles=1 ;;
*) die "SKIP_MATE_PUZZLES must be 1 or unset, not '$SKIP_MATE_PUZZLES'" ;;
esac
case ${UPDATE_MATE_PUZZLES:-} in
'' | 0) update_puzzles= ;;
1) update_puzzles=1 ;;
*) die "UPDATE_MATE_PUZZLES must be 1 or unset, not '$UPDATE_MATE_PUZZLES'" ;;
esac
[ -z "$skip_puzzles" ] || [ -z "$update_puzzles" ] ||
	die "SKIP_MATE_PUZZLES=1 and UPDATE_MATE_PUZZLES=1 exclude each other"
[ -n "$skip_puzzles" ] || command -v zstd >/dev/null 2>&1 ||
	die "zstd is needed for the mate puzzles but was not found (a build with SKIP_MATE_PUZZLES=1 does without it)"

# Locate the repository from the place of this script, wherever it is run from.
# With CDPATH set, cd can write the folder it found, which would end up here.
unset CDPATH
script_dir=$(cd "$(dirname "$0")" && pwd)
repo_dir=$(cd "$script_dir/../.." && pwd)
[ -f "$repo_dir/files/src/package.json" ] || die "cannot find files/src/package.json from $script_dir"
cd "$repo_dir"

# builder.py copies files/src, files/res, files/misc/screenshots and, from the
# root, the licence and the documentation (its list docs, the same as below)
# as they are on disk, and this script adds what files/engines and
# engines.lock describe: any file that is not exactly the committed one
# (modified, untracked or ignored) would end up in the archives without being
# part of the commit. The two installation scripts go to the release as they
# are on disk too, install_lc0.sh goes to the Linux archive, and builder.py and
# this script make all the rest.
# UPDATE_MATE_PUZZLES=1 builds none of the archives, and changes one of these
# files.
committed="files/src files/res files/engines files/scripts/engines.lock"
committed="$committed files/scripts/release.sh files/scripts/builder.py"
committed="$committed files/scripts/install_linux.sh files/scripts/install_mac.sh"
committed="$committed files/scripts/install_lc0.sh"
committed="$committed files/misc/screenshots"
committed="$committed LICENSE.md README.md README.fr.md CHANGELOG.md"
committed="$committed ENGINES.md ENGINES.fr.md TECHNICAL.md TECHNICAL.fr.md"
# shellcheck disable=SC2086 # $committed is a list of paths without spaces.
if [ -z "$update_puzzles" ] && [ -n "$(git status --porcelain --ignored -- $committed)" ]; then
	git status --short --ignored -- $committed >&2
	die "$committed must not differ from the commit (see above): build from a clean checkout"
fi

version=$(python3 -I -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' files/src/package.json)
electron_linux=$(sed -n 's/.*electron-v\([0-9][0-9.]*\)-linux-x64\.zip.*/\1/p' files/scripts/builder.py)
electron_windows=$(sed -n 's/.*electron-v\([0-9][0-9.]*\)-win32-x64\.zip.*/\1/p' files/scripts/builder.py)
[ -n "$electron_linux" ] || die "cannot read the Electron version from builder.py"
[ "$electron_linux" = "$electron_windows" ] || die "builder.py uses Electron $electron_windows for Windows but $electron_linux for Linux"
electron=$electron_linux

# install_mac.sh builds the macOS application on the user's Mac, so it carries
# its own copy of both versions: they must be those of this release.
mac_version=$(sed -n 's/^VERSION="\([^"]*\)".*/\1/p' files/scripts/install_mac.sh)
mac_electron=$(sed -n 's/^ELECTRON_VERSION="\([^"]*\)".*/\1/p' files/scripts/install_mac.sh)
[ -n "$mac_version" ] || die "cannot read VERSION from install_mac.sh"
[ -n "$mac_electron" ] || die "cannot read ELECTRON_VERSION from install_mac.sh"
[ "$mac_version" = "$version" ] || die "install_mac.sh installs Nibbler-NG $mac_version but package.json says $version"
[ "$mac_electron" = "$electron" ] || die "install_mac.sh uses Electron $mac_electron but builder.py uses $electron"

# The reference date of the build: the one given by the caller, or the date
# of the commit being built.
if [ -z "${SOURCE_DATE_EPOCH:-}" ]; then
	SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)
fi
case $SOURCE_DATE_EPOCH in
'' | *[!0-9]*) die "SOURCE_DATE_EPOCH must be a number of seconds, not '$SOURCE_DATE_EPOCH'" ;;
esac
export SOURCE_DATE_EPOCH

info "Nibbler-NG $version, Electron $electron, commit $(git rev-parse HEAD)"
info "SOURCE_DATE_EPOCH=$SOURCE_DATE_EPOCH ($(date -u -d "@$SOURCE_DATE_EPOCH" '+%Y-%m-%d %H:%M:%S UTC'))"

# normalise BUILD: the same permissions whatever the umask of the clone (read
# for everyone, write for the owner only, execute only where the file already
# had it), and the same date for every file and directory.
normalise() {
	[ -d "$dist_dir/$1" ] || die "$1 was not created"
	chmod -R u+rwX,go+rX,go-w "$dist_dir/$1"
	find "$dist_dir/$1" -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +
}

# The package of mate puzzles: a folder puzzles with one file per level,
# mate1.csv to mate5.csv (the themes mateIn1 to mateIn5 of Lichess, mateIn5
# being a mate in 5 or more), each line PuzzleId,FEN,Moves,Rating in the order
# of the dump, and a README.txt. A line that is not what Nibbler-NG expects
# (fields, FEN, moves, number of moves for the level) is left out. Nothing in
# the package depends on the commit, its date is the one of the dump: its
# SHA256 can be written in mate_puzzles.json before the commit of the release.
make_puzzles_package() {
	cd "$dist_dir"
	puzzles=nibbler-ng-$version-mate-puzzles
	puzzles_dir=$dist_dir/$puzzles/puzzles
	mkdir -p "$puzzles_dir"
	info "Extracting the mate puzzles from ${puzzles_url##*/}"
	rm -f "$dist_dir/zstd.failed" "$dist_dir/tar.failed"
	skipped=$({ zstd -q -dc "$puzzles_dump" || : >"$dist_dir/zstd.failed"; } | awk -F, -v dir="$puzzles_dir" '
	NR == 1 {
		for (i = 1; i <= NF; i++) {
			col[$i] = i
		}
		if (!("PuzzleId" in col) || !("FEN" in col) || !("Moves" in col) || !("Rating" in col) || !("Themes" in col)) {
			print "release.sh: the first line of the dump does not name the columns PuzzleId, FEN, Moves, Rating and Themes" >"/dev/stderr"
			failed = 1
			exit 1
		}
		fields = NF
		for (n = 1; n <= 5; n++) {
			print "PuzzleId,FEN,Moves,Rating" >(dir "/mate" n ".csv")
		}
		next
	}
	NF != fields {
		skipped++
		next
	}
	{
		level = 0
		k = split($(col["Themes"]), themes, " ")
		for (i = 1; i <= k; i++) {
			if (themes[i] ~ "^mateIn[1-5]$") {
				level = level ? -1 : substr(themes[i], 7) + 0
			}
		}
		if (level == 0) {
			next
		}
		id = $(col["PuzzleId"])
		fen = $(col["FEN"])
		moves = $(col["Moves"])
		rating = $(col["Rating"])
		m = split(moves, move, " ")
		ok = level > 0 && id ~ "^[A-Za-z0-9]+$" && length(id) <= 16 && rating ~ "^[0-9]+$" && length(rating) <= 5
		ok = ok && fen ~ "^[1-8KQRBNPkqrbnp/]+ [wb] [KQkq-]+ [a-h1-8-]+ [0-9]+ [0-9]+$"
		ok = ok && m % 2 == 0 && (level < 5 ? m == 2 * level : m >= 10)
		for (i = 1; ok && i <= m; i++) {
			ok = move[i] ~ "^[a-h][1-8][a-h][1-8][qrbn]?$"
		}
		if (!ok) {
			skipped++
			next
		}
		print id "," fen "," moves "," rating >(dir "/mate" level ".csv")
	}
	END {
		if (failed) {
			exit 1
		}
		print skipped + 0
	}') || die "cannot extract the mate puzzles from ${puzzles_url##*/} (see above)"
	[ ! -e "$dist_dir/zstd.failed" ] || die "zstd could not read ${puzzles_url##*/}"
	counts=""
	for n in 1 2 3 4 5; do
		counts="${counts}mate$n.csv: $(($(wc -l <"$puzzles_dir/mate$n.csv") - 1)) puzzles
"
	done
	cat >"$puzzles_dir/README.txt" <<-EOF
		Mate puzzles for Nibbler-NG (Play > Mate puzzles)

		The puzzles of the Lichess puzzle database that have one of the themes
		mateIn1 to mateIn5, one file per theme: mate1.csv to mate5.csv (mateIn5 is a
		mate in 5 or more). Each line holds four fields of the database:
		PuzzleId,FEN,Moves,Rating. FEN is the position before the move of the
		opponent, which is the first of Moves (UCI): the other moves are the
		solution. The page of a puzzle on Lichess is
		https://lichess.org/training/<PuzzleId>

		Source: https://database.lichess.org/#puzzles
		File: ${puzzles_url##*/} of $puzzles_date
		SHA256: $puzzles_source_sha256
		Licence: Creative Commons CC0, like all the exports of database.lichess.org

		${counts}
		Made by files/scripts/release.sh of Nibbler-NG:
		https://github.com/deuza/nibbler-ng
	EOF
	info "Mate puzzles left out: $skipped line(s) of the dump"
	normalise "$puzzles"
	info "Creating $puzzles.tar.gz"
	{ tar --sort=name --format=gnu --owner=0 --group=0 --numeric-owner \
		--mtime="@$(date -u -d "$puzzles_date" +%s)" -C "$puzzles" -cf - puzzles || : >"$dist_dir/tar.failed"; } |
		gzip -9 -n >"$puzzles.tar.gz"
	[ ! -e "$dist_dir/tar.failed" ] || die "tar could not make $puzzles.tar.gz (see above)"
	size=$(wc -c <"$puzzles.tar.gz" | tr -d ' ')
	sha256=$(sha256sum <"$puzzles.tar.gz" | cut -d' ' -f1)
}

# Mate puzzles: the dump of the puzzle database of Lichess (CC0) that
# files/src/mate_puzzles.json names by its address, its date and its SHA256.
# The same file gives the size and the SHA256 of the package of mate puzzles
# made from that dump (see above). It is part of the sources of Nibbler-NG, so
# that every platform has it, macOS included: install_mac.sh takes files/src
# from the sources of the tag.
#
# Lichess serves the latest dump only, so this comes first: of all that this
# script downloads, it is the one that can be gone. The dump is kept in
# puzzles_zipped under a name that starts with its date, so that a newer one
# does not replace the only copy from which the package of an older release can
# be built again.
puzzles_json=files/src/mate_puzzles.json
puzzles_fields=$(python3 -I -c 'import json, re, sys
o = json.load(open(sys.argv[1]))
def text(key, pattern):
    return isinstance(o.get(key), str) and re.fullmatch(pattern, o[key]) is not None
if not (text("source", r"https://[A-Za-z0-9./_-]+/[A-Za-z0-9][A-Za-z0-9._-]*") and text("source_sha256", r"[0-9a-f]{64}") and
        text("source_date", r"[0-9]{4}-[0-9]{2}-[0-9]{2}") and type(o.get("size")) is int and o["size"] > 0 and text("sha256", r"[0-9a-f]{64}")):
    sys.exit("unexpected content")
print(o["source"], o["source_sha256"], o["source_date"], o["size"], o["sha256"])' "$repo_dir/$puzzles_json") ||
	die "cannot read $puzzles_json"
read -r puzzles_url puzzles_source_sha256 puzzles_date puzzles_size puzzles_sha256 <<EOF
$puzzles_fields
EOF
puzzles_name=${puzzles_url##*/}
puzzles_zip_dir=$script_dir/puzzles_zipped

if [ -n "$skip_puzzles" ]; then
	info "SKIP_MATE_PUZZLES=1: no package of mate puzzles"
else
	# The SHA256 of the dump that Lichess serves, from the list that it
	# publishes some hours after the dump, or nothing if it cannot be read.
	sums_url=${puzzles_url%/*}/sha256sums.txt
	info "Reading $sums_url"
	listed=$(curl --proto '=https' --tlsv1.2 --max-time 60 -fsSL "$sums_url" | awk -v name="$puzzles_name" '
		{ n = $2; sub(/^\*/, "", n); if (n == name && length($1) == 64 && $1 ~ /^[0-9a-f]+$/) print $1 }')
	named_by=$puzzles_json

	if [ -n "$update_puzzles" ]; then
		[ -n "$listed" ] || die "cannot read the SHA256 of $puzzles_name in $sums_url"
		latest=$(last_modified "$puzzles_url")
		[ -n "$latest" ] || die "cannot read the date of $puzzles_url"
		listed_at=$(last_modified "$sums_url")
		[ -n "$listed_at" ] || die "cannot read the date of $sums_url"
		later="Lichess publishes the SHA256 of a new file some hours after it: try again later"
		[ "$listed_at" -ge "$latest" ] ||
			die "Lichess has a file of $(date -u -d "@$latest" +%Y-%m-%d), newer than $sums_url. $later"
		if [ "$listed" = "$puzzles_source_sha256" ]; then
			info "$puzzles_json already names the latest Lichess file, of $puzzles_date: nothing to do"
			exit 0
		fi
		latest=$(date -u -d "@$latest" +%Y-%m-%d)
		info "Lichess has a newer file, of $latest: $puzzles_json names the one of $puzzles_date"
		puzzles_date=$latest
		puzzles_source_sha256=$listed
		named_by=$sums_url
	elif [ -z "$listed" ]; then
		info "It gives no SHA256 of $puzzles_name: going on without it"
	fi

	puzzles_dump=$puzzles_zip_dir/$puzzles_date-$puzzles_name
	mkdir -p "$puzzles_zip_dir"
	if [ -n "$update_puzzles" ]; then
		advice=$later
	else
		advice="For a new release, run this, commit $puzzles_json, then build:
    UPDATE_MATE_PUZZLES=1 sh files/scripts/release.sh
To build an older release again, leave the mate puzzles out:
    SKIP_MATE_PUZZLES=1 sh files/scripts/release.sh
or, if you have kept its file (SHA256 $puzzles_source_sha256), place it there:
    $puzzles_dump"
	fi
	if [ -n "$listed" ] && [ "$listed" != "$puzzles_source_sha256" ]; then
		if [ ! -f "$puzzles_dump" ] || ! printf '%s  %s\n' "$puzzles_source_sha256" "$puzzles_dump" | sha256sum -c --status -; then
			die "Lichess no longer serves its file of $puzzles_date, which $puzzles_json names: a newer one has replaced it.
$advice"
		fi
		info "Lichess has a newer file than the one of $puzzles_date: for a new release, see UPDATE_MATE_PUZZLES=1"
	fi
	download "$puzzles_dump" "$puzzles_source_sha256" "$puzzles_url" ||
		die "the file of $puzzles_url is not, or no longer, the one that $named_by names (SHA256 $received, not $puzzles_source_sha256).
$advice"
	info "${puzzles_dump##*/} matches $named_by"
fi

# UPDATE_MATE_PUZZLES=1: the package is made only to know its size, its SHA256
# and the figures that TECHNICAL.md gives.
if [ -n "$update_puzzles" ]; then
	dist_dir=$puzzles_zip_dir/package.tmp
	trap 'rm -rf "$dist_dir"' EXIT
	trap 'trap - EXIT; rm -rf "$dist_dir"; exit 1' HUP INT TERM
	rm -rf "$dist_dir"
	mkdir "$dist_dir"
	make_puzzles_package
	unpacked=$(cat "$puzzles_dir"/* | wc -c | tr -d ' ')
	mates=$(($(cat "$puzzles_dir"/*.csv | wc -l) - 5))
	cd "$repo_dir"
	python3 -I -c 'import json, sys
path, source_date, source_sha256, size, sha256 = sys.argv[1:]
with open(path) as f:
    o = json.load(f)
o.update(size=int(size), sha256=sha256, source_sha256=source_sha256, source_date=source_date)
with open(path, "w") as f:
    f.write(json.dumps(o, indent="\t") + "\n")' "$puzzles_json" "$puzzles_date" "$puzzles_source_sha256" "$size" "$sha256" ||
		die "cannot write $puzzles_json"
	info "$puzzles_json now describes the package made from the Lichess file of $puzzles_date:"
	printf '%s: %s puzzles\n' "$puzzles_name" "$(($(zstd -q -dc "$puzzles_dump" | wc -l) - 1))"
	printf 'mates: %s puzzles\n' "$mates"
	printf '%s' "$counts"
	printf 'package: %s bytes, %s once unpacked\n' "$size" "$unpacked"
	info "TECHNICAL.md and TECHNICAL.fr.md give these figures: update them, commit, then run release.sh"
	exit 0
fi

# Electron archives: downloaded once into electron_zipped (ignored by git),
# and checked against Electron's SHA256SUMS on every run.
zip_dir=$script_dir/electron_zipped
base_url=https://github.com/electron/electron/releases/download/v$electron
mkdir -p "$zip_dir"
cd "$zip_dir"

info "Fetching Electron's SHA256SUMS"
curl --proto '=https' --tlsv1.2 -fsSL -o SHASUMS256.txt "$base_url/SHASUMS256.txt" ||
	die "cannot download $base_url/SHASUMS256.txt"

for platform in win32-x64 linux-x64; do
	archive=electron-v$electron-$platform.zip
	if [ ! -f "$archive" ]; then
		info "Downloading $archive"
		curl --proto '=https' --tlsv1.2 -fL -o "$archive.part" "$base_url/$archive" ||
			die "cannot download $base_url/$archive"
		mv "$archive.part" "$archive"
	fi
	# The list writes "<hash> *<name>": keep the line of this archive only, in
	# the "<hash>  <name>" form that sha256sum -c expects.
	expected=$(awk -v name="$archive" '{ n = $2; sub(/^\*/, "", n); if (n == name) print $1 "  " n }' SHASUMS256.txt)
	[ -n "$expected" ] || die "$archive is not listed in Electron's SHA256SUMS"
	if ! printf '%s\n' "$expected" | sha256sum -c --quiet -; then
		rm -f "$archive"
		die "$archive does not match Electron's SHA256SUMS; it has been deleted, run the script again"
	fi
	info "$archive matches Electron's SHA256SUMS"
done

# Engines that come with Nibbler, and extra engines: their official archives
# (or a file on its own, the executable of an engine or a licence), downloaded
# once into engines_zipped (ignored by git) from the addresses of engines.lock,
# and checked against the SHA256 of engines.lock on every run.
engines_lock=$script_dir/engines.lock
engines_zip_dir=$script_dir/engines_zipped
[ -f "$engines_lock" ] || die "cannot find $engines_lock"
mkdir -p "$engines_zip_dir"

seen=" "
while read -r kind platform target value url; do
	case $kind in
	archive | file) ;;
	*) continue ;;
	esac
	archive=${url##*/}
	case $seen in
	*" $archive=$value "*) ;;
	*" $archive="*) die "engines.lock names two different files called $archive (the second one for $platform, $target): $engines_zip_dir can hold only one of them" ;;
	*) seen="$seen$archive=$value " ;;
	esac
	download "$engines_zip_dir/$archive" "$value" "$url" ||
		die "the file of $url is not the one that engines.lock names for $platform, $target (SHA256 $received, not $value).
If it is the one wanted, write its SHA256 in engines.lock, commit, and run release.sh again. If you have the other one, place it there:
    $engines_zip_dir/$archive"
	info "$archive matches engines.lock"
done <"$engines_lock"

# Fresh build directory, then builder.py.
cd "$repo_dir"
dist_dir=$script_dir/dist
rm -rf "$dist_dir"
info "Running builder.py"
python3 "$script_dir/builder.py"

windows=nibbler-ng-$version-windows
linux=nibbler-ng-$version-linux
windows_engines=nibbler-ng-$version-engines-windows
linux_engines=nibbler-ng-$version-engines-linux

# The engines folder of each build, next to the executable, in the order of
# engines.lock. An archive is unpacked by python3 (zip, with the zipfile module)
# or tar (tar.gz); if all it holds is a single folder, that folder becomes
# engines/<folder>. Then the engines.json of the platform.
#
# The extra engines of a platform (windows-extra, linux-extra) come first, in
# an engines folder of their own, without engines.json: the one of the build
# names them too, so each of its entries must exist in one of the two folders,
# each extra engine must be named by it, and its entry must say "extra": true,
# which is how Nibbler-NG tells an extra engine from one that comes with it.
# An entry that says "built": true is the exception: no archive holds its
# engine, which a script builds on the computer of the user (install_lc0.sh),
# so it must be in neither folder. That script is in the engines folder of the
# Linux build, with engines.lock, where it reads what to build.
for group in windows-extra linux-extra windows linux; do
	platform=${group%-extra}
	if [ "$group" = "$platform" ]; then
		build=nibbler-ng-$version-$platform
		[ -d "$dist_dir/$build" ] || die "builder.py did not create $build"
	else
		build=nibbler-ng-$version-engines-$platform
		mkdir "$dist_dir/$build"
	fi
	engines_dir=$dist_dir/$build/engines
	mkdir "$engines_dir"
	while read -r kind for_platform target value url; do
		case $kind in
		'' | '#'*) continue ;;
		esac
		[ "$for_platform" = "$group" ] || continue
		case $kind in
		archive)
			archive=${url##*/}
			info "Unpacking $archive into $build/engines/$target"
			unpack_dir=$dist_dir/unpack.tmp
			rm -rf "$unpack_dir"
			mkdir "$unpack_dir"
			case $archive in
			*.zip)
				python3 -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' \
					"$engines_zip_dir/$archive" "$unpack_dir" || die "cannot unpack $archive"
				;;
			*.tar.gz)
				tar -xzf "$engines_zip_dir/$archive" -C "$unpack_dir" || die "cannot unpack $archive"
				;;
			*)
				die "engines.lock: cannot unpack $archive (only .zip and .tar.gz)"
				;;
			esac
			python3 -I -c 'import os, sys
src, dest = sys.argv[1], sys.argv[2]
names = os.listdir(src)
if len(names) == 1 and os.path.isdir(os.path.join(src, names[0])):
    os.rename(os.path.join(src, names[0]), dest)
    os.rmdir(src)
else:
    os.rename(src, dest)' "$unpack_dir" "$engines_dir/$target" || die "cannot move $archive into $build/engines/$target"
			;;
		file)
			archive=${url##*/}
			info "Copying $archive to $build/engines/$target"
			mkdir -p "$(dirname "$engines_dir/$target")"
			cp "$engines_zip_dir/$archive" "$engines_dir/$target" || die "cannot copy $archive to $build/engines/$target"
			chmod 755 "$engines_dir/$target"
			;;
		rename)
			[ -f "$engines_dir/$target" ] || die "engines.lock: $build/engines/$target does not exist"
			mv "$engines_dir/$target" "$(dirname "$engines_dir/$target")/$value"
			;;
		remove)
			[ -f "$engines_dir/$target" ] || die "engines.lock: $build/engines/$target does not exist"
			rm "$engines_dir/$target"
			;;
		source)
			info "Fetching the sources of $build/engines/$target, commit $value"
			source_git=$dist_dir/source.git
			rm -rf "$source_git"
			git init -q --bare "$source_git"
			git --git-dir="$source_git" fetch -q --depth 1 "$url" "$value" ||
				die "cannot fetch commit $value from $url"
			mkdir -p "$engines_dir/$target"
			git --git-dir="$source_git" archive "$value" | tar -xf - -C "$engines_dir/$target" ||
				die "cannot extract commit $value into $build/engines/$target"
			rm -rf "$source_git"
			;;
		*)
			die "engines.lock: unknown step '$kind'"
			;;
		esac
	done <"$engines_lock"
	[ "$group" = "$platform" ] || continue
	cp "files/engines/$platform/engines.json" "$engines_dir/engines.json"
	if [ "$platform" = linux ]; then
		cp "$script_dir/install_lc0.sh" "$engines_lock" "$engines_dir/"
	fi
	python3 -I -c 'import json, os, sys
folder, extra = sys.argv[1], sys.argv[2]
entries = json.load(open(os.path.join(folder, "engines.json")))
built = [key for key in entries if entries[key].get("built") is True]
for key in built:
    if os.path.isabs(key) or entries[key].get("extra") is True or os.path.isfile(os.path.join(folder, key)) or os.path.isfile(os.path.join(extra, key)):
        sys.exit("engines.json: the field built of " + key + " is for an engine that no archive holds, under a relative path")
keys = [key for key in entries if not os.path.isabs(key) and key not in built]
for key in keys:
    if not os.path.isfile(os.path.join(folder, key)) and not os.path.isfile(os.path.join(extra, key)):
        sys.exit("engines.json names " + key + ", which is neither in " + folder + " nor in " + extra)
    if (entries[key].get("extra") is True) != os.path.isfile(os.path.join(extra, key)):
        sys.exit("engines.json: the field extra of " + key + " must be true for an extra engine, and only for one")
for name in sorted(os.listdir(extra)):
    if not any(key.split("/")[0] == name and os.path.isfile(os.path.join(extra, key)) for key in keys):
        sys.exit("engines.json names no engine of " + os.path.join(extra, name))' \
		"$engines_dir" "$dist_dir/nibbler-ng-$version-engines-$platform/engines" ||
		die "the engines.json of $platform does not match engines.lock"
done

# extra_json ARCHIVE BUILD: writes in the engines folder of BUILD the file
# extra.json, with the name, the size in bytes and the SHA256 of ARCHIVE, the
# archive of extra engines of the same platform. Nibbler-NG downloads that
# archive on request, and installs nothing that does not match this file.
extra_json() {
	printf '{\n\t"file": "%s",\n\t"size": %s,\n\t"sha256": "%s"\n}\n' \
		"$1" "$(wc -c <"$1" | tr -d ' ')" "$(sha256sum <"$1" | cut -d' ' -f1)" >"$2/engines/extra.json"
}

cd "$dist_dir"

# The extra engines first, since each version of Nibbler-NG names the archive
# of its platform. The archives hold the engines folder itself, with no folder
# above it, so that unpacking them in the folder of Nibbler-NG adds the extra
# engines to its engines folder.
#
# Windows: zip, files only (-D, no directory entries), in sorted order, with no
# extra field (-X: no uid, gid or extended timestamps).
normalise "$windows_engines"
info "Creating $windows_engines.zip"
(cd "$windows_engines" && find engines ! -type d | sort | zip -q -X -D -9 "../$windows_engines.zip" -@)

# Linux: tar keeps the executable permissions that a zip extracted by most
# tools would lose. Sorted names, numeric owner 0:0, fixed dates, and gzip -n
# so that gzip does not store its own name and date.
normalise "$linux_engines"
info "Creating $linux_engines.tar.gz"
tar --sort=name --format=gnu --owner=0 --group=0 --numeric-owner \
	--mtime="@$SOURCE_DATE_EPOCH" -C "$linux_engines" -cf - engines | gzip -9 -n >"$linux_engines.tar.gz"

# Nibbler-NG itself: same tools and same options, with the folder of the
# version at the top of each archive.
extra_json "$windows_engines.zip" "$windows"
normalise "$windows"
info "Creating $windows.zip"
find "$windows" ! -type d | sort | zip -q -X -D -9 "$windows.zip" -@

extra_json "$linux_engines.tar.gz" "$linux"
normalise "$linux"
info "Creating $linux.tar.gz"
tar --sort=name --format=gnu --owner=0 --group=0 --numeric-owner \
	--mtime="@$SOURCE_DATE_EPOCH" -cf - "$linux" | gzip -9 -n >"$linux.tar.gz"

# The package of mate puzzles, which must be the one of mate_puzzles.json.
if [ -z "$skip_puzzles" ]; then
	make_puzzles_package
	if [ "$size" != "$puzzles_size" ] || [ "$sha256" != "$puzzles_sha256" ]; then
		printf '%s' "$counts" >&2
		die "$puzzles.tar.gz is not the package that $puzzles_json describes (size $puzzles_size, SHA256 $puzzles_sha256). It has:
    \"size\": $size,
    \"sha256\": \"$sha256\"
It is made from the right Lichess file: the difference comes from another version of tar or gzip, or from a change to release.sh.
For a new release, write these two values in $puzzles_json, commit, and run release.sh again.
To check a published release, compare the contents of its archives with those of $dist_dir (see TECHNICAL.md, \"Build it yourself\")."
	fi
	info "$puzzles.tar.gz matches $puzzles_json"
fi

# The installation scripts, as they are in the commit (checked above): the
# release holds them, so that they can be downloaded from it with no clone of
# the repository, and SHA256SUMS lists them, so that its signature covers them.
cp "$script_dir/install_linux.sh" "$script_dir/install_mac.sh" "$dist_dir/"

set -- "$windows.zip" "$linux.tar.gz" "$windows_engines.zip" "$linux_engines.tar.gz"
[ -n "$skip_puzzles" ] || set -- "$@" "$puzzles.tar.gz"
set -- "$@" install_linux.sh install_mac.sh
sha256sum "$@" >SHA256SUMS

info "Done, in $dist_dir:"
cat SHA256SUMS

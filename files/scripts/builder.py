import json, os, shutil, zipfile

zips = {
	"windows": "scripts/electron_zipped/electron-v45.8.3-win32-x64.zip",
	"linux": "scripts/electron_zipped/electron-v45.8.3-linux-x64.zip",
}

# To build Nibbler-NG: (for info see https://electronjs.org/docs/tutorial/application-distribution)
#
# Run release.sh, which downloads the Electron assets named above, runs this script, then adds the engines
#
# This script alone builds Nibbler-NG without its engines:
#
# Obtain the appropriate Electron asset named above, from https://github.com/electron/electron/releases
# Create a folder at scripts/electron_zipped and place the Electron asset in it
# Run python3 builder.py

# The link to the repository, next to the executable of the Windows build only, as install_mac.sh puts one next to the
# application on macOS: an Internet Shortcut, a text file in the format of an .ini file, with the line endings of Windows.
# Nibbler-NG writes the same file, under the same name, in its folder of the Start menu (src/modules/windows_shortcuts.js).
repository_link = "Nibbler-NG on GitHub.url"
repository_link_text = "[InternetShortcut]\r\nURL=https://github.com/deuza/nibbler-ng\r\n"

# The licence of Nibbler-NG and its documentation, copied from the root of the repository next to the
# executable: the GPL asks that a copy of the licence comes with the program, and the documentation says
# what it is, what changed and when, and where its sources are. release.sh checks the same list.
docs = [
	"LICENSE.md",
	"README.md", "README.fr.md",
	"CHANGELOG.md",
	"ENGINES.md", "ENGINES.fr.md",
	"TECHNICAL.md", "TECHNICAL.fr.md",
]

os.chdir(os.path.dirname(os.path.realpath(__file__)))		# Ensure we're in builder.py's directory.
os.chdir("..")												# Then come up one level.

with open("src/package.json") as f:
	version = json.load(f)["version"]

for key, value in zips.items():

	# check if electron archives exist
	if not os.path.exists(value):
		print("Skipping {} build: {} not present.".format(key, value))
		continue

	# make build directory
	build_dir = "scripts/dist/nibbler-ng-{}-{}".format(version, key)
	os.makedirs(build_dir)

	# copy files, without those of res that neither platform needs: the icon that install_mac.sh takes from the
	# sources, and the drawing that the small sizes of nibbler.ico and nibbler.icns are made from
	build_res_dir = os.path.join(build_dir, "resources")
	shutil.copytree("res", build_res_dir, ignore=shutil.ignore_patterns("macos", "nibbler-small.svg"))
	shutil.copytree("src", os.path.join(build_res_dir, "app"))

	# extract electron
	print("Extracting for {}...".format(key))
	z = zipfile.ZipFile(value, "r")
	for info in z.infolist():
		path = z.extract(info, build_dir)
		# extractall() would drop the Unix permissions stored in the archive, leaving the Linux binary non-executable.
		if info.create_system == 3:
			mode = (info.external_attr >> 16) & 0o777
			if mode:
				os.chmod(path, mode)
	z.close()

	# rename executable
	if os.path.exists(os.path.join(build_dir, "electron.exe")):
		os.rename(os.path.join(build_dir, "electron.exe"), os.path.join(build_dir, "nibbler-ng.exe"))
	if os.path.exists(os.path.join(build_dir, "electron")):
		os.rename(os.path.join(build_dir, "electron"), os.path.join(build_dir, "nibbler-ng"))

	# rename the Windows Error Reporting helper too: Electron looks for it as <executable name>_wer.dll
	if os.path.exists(os.path.join(build_dir, "electron_wer.dll")):
		os.rename(os.path.join(build_dir, "electron_wer.dll"), os.path.join(build_dir, "nibbler-ng_wer.dll"))

	# the licence of Electron (MIT), which its archive names LICENSE: next to the executable, it would pass for
	# that of Nibbler-NG, so it keeps its place under a name that says whose it is, as electron-builder does.
	# LICENSES.chromium.html, the licences of Chromium and of the libraries it uses, stays as it is.
	if os.path.exists(os.path.join(build_dir, "LICENSE")):
		os.rename(os.path.join(build_dir, "LICENSE"), os.path.join(build_dir, "LICENSE.electron.txt"))

	# the licence and the documentation of Nibbler-NG, the same files as in the repository
	for name in docs:
		shutil.copyfile(os.path.join("..", name), os.path.join(build_dir, name))

	# the screenshots that the README and ENGINES show, at the same place next to them as in the repository,
	# so that the documentation of an archive shows its images offline. release.sh checks them too.
	shutil.copytree("misc/screenshots", os.path.join(build_dir, "files", "misc", "screenshots"))

	# the link to the repository, Windows only, written byte for byte (newline="" keeps the \r\n as they are)
	if key == "windows":
		with open(os.path.join(build_dir, repository_link), "w", encoding="ascii", newline="") as f:
			f.write(repository_link_text)

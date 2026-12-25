"use strict";

// Fork: the shortcuts of Nibbler-NG on Windows, made when the user asks for them, by the box of the start (see
// show_shortcuts_box() in 95_hub.js) or by File > Add to Start menu and desktop: Nibbler-NG on the desktop, and in
// the Start menu a folder Nibbler-NG that holds Nibbler-NG and a link to the repository. They are those of the account that
// runs Nibbler-NG, in its own folders: no rights are needed. A Windows archive is extracted anywhere, in a folder named
// after its version, so the shortcuts open one copy only: at startup, main.js offers to point them to the copy that runs.
// electron.shell.writeShortcutLink() and readShortcutLink() exist on Windows only. For the main process only.

const electron = require("electron");
const fs = require("fs");
const path = require("path");

const shortcut_name = "Nibbler-NG.lnk";
const folder_name = "Nibbler-NG";

// The link to the repository, an Internet Shortcut: a text file in the format of an .ini file, with the line endings of
// Windows. builder.py puts the same file, under the same name, next to the executable in the Windows archive.

const link_name = "Nibbler-NG on GitHub.url";
const link_text = "[InternetShortcut]\r\nURL=https://github.com/deuza/nibbler-ng\r\n";

// The tooltip of the shortcuts, the comment of the menu entry that install.sh makes on Linux (files/res/linux).

const description = "Nibbler-NG is a real-time analysis GUI for Leela Chess Zero (Lc0).";

// The icon of the shortcuts, also that of the window (see main.js). The executable, electron.exe renamed, has that of Electron.

const icon = path.join(__dirname, "..", "nibbler.ico");

exports.available = function() {
	return process.platform === "win32" && typeof electron.shell.writeShortcutLink === "function";
};

exports.paths = function() {

	// The folder Programs of the Start menu of the account (FOLDERID_Programs, %APPDATA%\Microsoft\Windows\Start Menu\Programs),
	// which app.getPath() does not name. The desktop is that of app.getPath(), which follows a desktop moved elsewhere.

	let folder = path.join(electron.app.getPath("appData"), "Microsoft", "Windows", "Start Menu", "Programs", folder_name);

	return {
		desktop: path.join(electron.app.getPath("desktop"), shortcut_name),
		start_menu: path.join(folder, shortcut_name),
		folder: folder,
		link: path.join(folder, link_name),
	};
};

function target_of(lnk) {					// The target of the shortcut lnk, or "" if there is none there, or none that can be read.
	try {
		return fs.existsSync(lnk) ? (electron.shell.readShortcutLink(lnk).target || "") : "";
	} catch (err) {
		return "";
	}
}

function same_path(a, b) {

	// Windows ignores the case of the letters of a path. Two different paths can also name the same file: Chromium reads the
	// target of a shortcut with the flag SLGP_UNCPRIORITY of IShellLink::GetPath(), which can give the network path
	// (\\server\share\...) of a file on a mapped drive, and a drive can be made by subst, a folder be a junction. The final
	// paths that Windows gives for the two files, by fs.realpathSync.native(), then tell. A target that does not exist any
	// more is another copy.

	if (path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase()) {
		return true;
	}
	try {
		return fs.realpathSync.native(a).toLowerCase() === fs.realpathSync.native(b).toLowerCase();
	} catch (err) {
		return false;
	}
}

function on_network(file) {

	// Whether file is on another computer. The final path that Windows gives (see same_path()) then starts with \\, as in
	// \\server\share\..., for a mapped drive too. If Windows gives none, the path itself has to tell.

	try {
		return fs.realpathSync.native(file).startsWith("\\\\");
	} catch (err) {
		return file.startsWith("\\\\");
	}
}

exports.other_copy = function(exe) {

	// The target of a shortcut of Nibbler-NG, in the Start menu or on the desktop, that does not open exe: another copy of
	// Nibbler-NG, as a rule. "" when each of them opens exe, or does not exist.

	let p = exports.paths();

	for (let lnk of [p.start_menu, p.desktop]) {
		let target = target_of(lnk);
		if (target && !same_path(target, exe)) {
			return target;
		}
	}

	return "";
};

exports.make = function(exe, existing_only) {

	// Writes the two shortcuts, which open exe, and the link to the repository. With existing_only, only rewrites the shortcuts
	// that exist, so that they open exe (see other_copy()): one that the user deleted stays deleted, and so does the link.
	// Returns the files that could not be written, none if all went well.

	let p = exports.paths();
	let failed = [];

	let details = {
		target: exe,
		cwd: path.dirname(exe),
		description: description,
	};

	// By default, Windows does not show the icon of a shortcut that comes from another computer (its policy "Allow the use of
	// remote paths in file shortcut icons"): when Nibbler-NG runs from a network folder, its shortcuts keep the icon of the
	// executable. Electron wants icon and iconIndex together.

	if (!on_network(icon)) {
		details.icon = icon;
		details.iconIndex = 0;
	}

	for (let lnk of [p.start_menu, p.desktop]) {
		if (existing_only && !fs.existsSync(lnk)) {
			continue;
		}
		try {
			fs.mkdirSync(path.dirname(lnk), {recursive: true});
			if (!electron.shell.writeShortcutLink(lnk, existing_only ? "replace" : "create", details)) {
				failed.push(lnk);
			}
		} catch (err) {
			failed.push(lnk);
		}
	}

	if (!existing_only) {
		try {
			fs.mkdirSync(p.folder, {recursive: true});
			fs.writeFileSync(p.link, link_text);
		} catch (err) {
			failed.push(p.link);
		}
	}

	return failed;
};

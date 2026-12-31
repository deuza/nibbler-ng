"use strict";

// Fork: the shortcuts of Nibbler-NG on Windows, made when the user asks for them, by the box of the start (see
// show_shortcuts_box() in 95_hub.js) or by File > Add to Start menu and desktop: Nibbler-NG on the desktop, and in
// the Start menu a folder Nibbler-NG that holds Nibbler-NG and a link to the website. They are those of the account that
// runs Nibbler-NG, in its own folders: no rights are needed. A Windows archive is extracted anywhere, in a folder named
// after its version, so the shortcuts open one copy only: at startup, main.js offers to point them to the copy that runs.
// electron.shell.writeShortcutLink() and readShortcutLink() exist on Windows only. For the main process only.

const electron = require("electron");
const fs = require("fs");
const path = require("path");

const shortcut_name = "Nibbler-NG.lnk";
const folder_name = "Nibbler-NG";

// The link to the website, an Internet Shortcut: a text file in the format of an .ini file, with the line endings of
// Windows. builder.py puts the same file, under the same name, next to the executable in the Windows archive.

const link_name = "Nibbler-NG website.url";
const link_text = "[InternetShortcut]\r\nURL=https://www.nibbler-ng.net/\r\n";

// The tooltip of the shortcuts, the comment of the menu entry that install_linux.sh makes on Linux (files/res/linux).

const description = "Nibbler-NG is a real-time analysis GUI for Leela Chess Zero (Lc0).";

// The icon of the shortcuts, also that of the window (see main.js). The executable, electron.exe renamed, has that of Electron.

const icon = path.join(__dirname, "..", "nibbler.ico");

exports.available = function() {
	return process.platform === "win32" && typeof electron.shell.writeShortcutLink === "function";
};

exports.paths = function() {

	// The folder Programs of the Start menu of the account (FOLDERID_Programs, %APPDATA%\Microsoft\Windows\Start Menu\Programs),
	// which app.getPath() does not name. The desktop is that of app.getPath(), which follows a desktop moved elsewhere.

	let microsoft = path.join(electron.app.getPath("appData"), "Microsoft");
	let programs = path.join(microsoft, "Windows", "Start Menu", "Programs");
	let folder = path.join(programs, folder_name);

	return {
		desktop: path.join(electron.app.getPath("desktop"), shortcut_name),
		start_menu: path.join(folder, shortcut_name),
		folder: folder,
		link: path.join(folder, link_name),
		programs: programs,
		pinned: path.join(microsoft, "Internet Explorer", "Quick Launch", "User Pinned"),		// The icons pinned to the taskbar.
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

function shortcuts_in(folder, deep) {

	// The shortcuts that folder holds, with those of its subfolders if deep. None if it does not exist, or can't be read.

	let entries = [];
	try {
		entries = fs.readdirSync(folder, {withFileTypes: true});
	} catch (err) {
		return [];
	}

	let ret = [];
	for (let entry of entries) {
		let full = path.join(folder, entry.name);
		if (entry.isDirectory()) {
			if (deep) {
				ret.push(...shortcuts_in(full, true));
			}
		} else if (entry.name.toLowerCase().endsWith(".lnk")) {
			ret.push(full);
		}
	}
	return ret;
}

function opens_nibbler(lnk) {

	// Whether the shortcut lnk opens a Nibbler-NG and nothing more: this copy or another, that still exists or not. One that
	// has arguments, a game to open for instance, does what the shortcuts of Nibbler-NG don't.

	try {
		let details = electron.shell.readShortcutLink(lnk);
		return path.basename(details.target || "").toLowerCase() === "nibbler-ng.exe" && !details.args;
	} catch (err) {
		return false;
	}
}

exports.others = function() {

	// The other shortcuts of the account that open a Nibbler-NG, on its desktop and in its Start menu: made by hand, as a rule.

	let p = exports.paths();

	return shortcuts_in(path.dirname(p.desktop), false).concat(shortcuts_in(p.programs, true)).filter(lnk => {
		return !same_path(lnk, p.desktop) && !same_path(lnk, p.start_menu) && opens_nibbler(lnk);
	});
};

exports.remove_others = async function() {

	// Moves them to the Recycle Bin, where the user can take them back. One that can't go there stays where it is. Returns
	// how many went.

	let removed = 0;

	for (let lnk of exports.others()) {
		try {
			await electron.shell.trashItem(lnk);
			removed++;
		} catch (err) {
			console.log(`Could not move ${lnk} to the Recycle Bin: ${err}`);
		}
	}

	return removed;
};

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

	// Writes the two shortcuts, which open exe, and the link to the website. With existing_only, only rewrites the shortcuts
	// that exist, so that they open exe (see other_copy()): one that the user deleted stays deleted, and so does the link.
	// In both cases, an icon of Nibbler-NG pinned to the taskbar opens exe too. Returns the files that could not be written,
	// none if all went well.

	let p = exports.paths();
	let failed = [];

	// By default, Windows does not show the icon of a shortcut that comes from another computer (its policy "Allow the use of
	// remote paths in file shortcut icons"): when Nibbler-NG runs from a network folder, its shortcuts have the icon of the
	// executable, which an empty icon gives. Electron wants icon and iconIndex together.

	let details = {
		target: exe,
		cwd: path.dirname(exe),
		description: description,
		icon: on_network(icon) ? "" : icon,
		iconIndex: 0,
	};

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

	// An icon pinned to the taskbar is a shortcut too, which Windows keeps in a folder of its own, and the taskbar shows the icon
	// of that shortcut in place of that of the window. Only the user can pin an icon, or unpin it: it is updated where it is.

	for (let lnk of shortcuts_in(p.pinned, true).filter(opens_nibbler)) {
		try {
			if (!electron.shell.writeShortcutLink(lnk, "update", details)) {
				failed.push(lnk);
			}
		} catch (err) {
			failed.push(lnk);
		}
	}

	// Up to 4.5.0, the link opened the repository, under this name: the new one replaces it.

	let old_link = path.join(p.folder, "Nibbler-NG on GitHub.url");

	if (!existing_only || fs.existsSync(old_link)) {
		try {
			fs.mkdirSync(p.folder, {recursive: true});
			fs.writeFileSync(p.link, link_text);
			fs.rmSync(old_link, {force: true});
		} catch (err) {
			failed.push(p.link);
		}
	}

	return failed;
};

"use strict";

// Fork: the work folder of an installation from the menu (see extra_engines.js and mate_puzzles.js), where an archive is
// downloaded, checked and unpacked, next to the folder that it will replace, "dest" below.
//
// Several Nibbler-NG can be open at the same time, each one a process of its own. So the name of a work folder ends with
// the ID of the process that made it: a Nibbler-NG that starts removes those of the processes that are gone, never the one
// of an installation that is still running.
//
// "ours" below: a function that is given a folder, dest or the one it was before being replaced, and returns the names of
// the files and folders that an installation put there. Anything else in it belongs to the user, and stays.

const fs = require("fs");
const path = require("path");

const suffix = ".download";
const previous_name = "previous";			// In the work folder: the folder replaced, once the new one can take its place

function remove(target) {
	return fs.promises.rm(target, {recursive: true, force: true, maxRetries: 3, retryDelay: 200});
}

async function rename(from, to) {

	// Windows can refuse for a moment to move a folder whose files were just written (an antivirus reading them).

	for (let n = 0; ; n++) {
		try {
			return fs.renameSync(from, to);
		} catch (err) {
			if (n >= 4 || ["EPERM", "EBUSY", "EACCES"].includes(err.code) === false) {
				throw err;
			}
			await new Promise(resolve => setTimeout(resolve, 300));
		}
	}
}

function running(pid) {

	// Whether another process has this ID. It may be anything if the ID was given again: the folder then stays until a
	// later start, which is harmless.

	if (pid === process.pid) {
		return false;
	}

	try {
		process.kill(pid, 0);				// The signal 0 is not sent: it only tells whether the process is there
		return true;
	} catch (err) {
		return err.code === "EPERM";
	}
}

async function settle(work, dest, ours) {

	// Before a work folder is removed: what it holds of the folder replaced, and that must not be lost. This is the whole
	// folder if the new one could not take its place, or else what the user had put in it.

	let previous = path.join(work, previous_name);

	if (fs.existsSync(previous) === false) {
		return;
	}

	if (fs.existsSync(dest) === false) {
		await rename(previous, dest);
		return;
	}

	for (let name of exports.others(previous, ours)) {
		if (fs.existsSync(path.join(dest, name)) === false) {
			await rename(path.join(previous, name), path.join(dest, name));
		}
	}
}

exports.others = (dirpath, ours) => {

	// The names of what the user has put in this folder.

	let names = ours(dirpath);
	return fs.readdirSync(dirpath).filter(name => names.includes(name) === false);
};

exports.make = async (dest, ours) => {

	// Makes the work folder of an installation, empty, and returns its path.

	let work = `${dest}${suffix}-${process.pid}`;

	try {
		await exports.finish(work, dest, ours);		// If an earlier installation of this Nibbler-NG could not remove it
		await fs.promises.mkdir(work, {recursive: true});
	} catch (err) {
		throw new Error(`Nibbler-NG cannot write to ${path.dirname(dest)} (${err.code || err.message}).`);
	}

	return work;
};

exports.replace = async (work, unpacked, dest, ours, what, advice = "") => {

	// Puts the folder unpacked in place of dest, with one rename, so that dest is either the old folder or the new one,
	// never a mix. finish() then puts back what the user had added to the old one. Throws on failure, with a message for
	// the user, where "what" names what is installed. If err.lost is true, dest is gone until the next start: it is in the
	// work folder, which finish() keeps.

	let previous = path.join(work, previous_name);
	let had_previous = fs.existsSync(dest);

	if (had_previous) {

		let names = fs.readdirSync(unpacked).map(name => name.toLowerCase());
		let clash = exports.others(dest, ours).find(name => names.includes(name.toLowerCase()));

		if (clash) {
			throw new Error(`The folder above holds ${clash}, which this menu did not put there. Move it away first.`);
		}

		try {
			await rename(dest, previous);
		} catch (err) {
			throw new Error(`The ${what} installed earlier could not be replaced (${err.code || err.message}). ${advice}`.trim());
		}
	}

	try {
		await rename(unpacked, dest);
	} catch (err) {
		if (had_previous) {
			try {
				await rename(previous, dest);
			} catch (err2) {
				throw Object.assign(new Error(`The ${what} could not be put in ${dest} (${err2.code || err2.message}). ` +
					"Restart Nibbler-NG to get back those installed earlier."), {lost: true});
			}
		}
		throw new Error(`The ${what} could not be put in ${dest} (${err.code || err.message}).`);
	}
};

exports.finish = async (work, dest, ours) => {

	// Removes a work folder. If what it holds of the folder replaced can't go back, it stays, for the next start.

	await settle(work, dest, ours);
	await remove(work);
};

exports.finish_all = (dest, ours) => {

	// Called once, when Nibbler-NG starts: the work folders of the installations that did not reach their end (Nibbler-NG
	// closed or stopped meanwhile). One without a process ID was made by a version earlier than 4.6.0. What goes back is
	// back before the window opens, as rename() does not wait unless it is refused.

	let start = path.basename(dest) + suffix;
	let names = [];

	try {
		names = fs.readdirSync(path.dirname(dest));
	} catch (err) {
		return;								// No such folder
	}

	for (let name of names) {

		let pid = name.startsWith(start) ? name.slice(start.length).match(/^(?:-(\d+))?$/) : null;

		if (!pid || (pid[1] && running(parseInt(pid[1], 10)))) {
			continue;
		}

		exports.finish(path.join(path.dirname(dest), name), dest, ours).catch(err => {
			console.log(`${name} could not be removed: ${err}`);
		});
	}
};

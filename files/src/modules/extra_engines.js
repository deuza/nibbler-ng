"use strict";

// Fork: Engine > Install the extra engines... (main process).
//
// Each release of Nibbler-NG has an archive of extra engines for Windows and for Linux, which is not part of Nibbler-NG
// (see TECHNICAL.md, "Extra engines"). scripts/release.sh builds it first, then writes its name, its size and its SHA256
// in the engines folder of Nibbler-NG, in the file extra.json. On request, and only then, this module downloads that
// archive from the release of this version on GitHub, checks it against extra.json, unpacks it, and puts its engines in
// a folder of their own: next to Nibbler-NG on Windows, in the settings folder on Linux (see dirpaths() below). A
// download that does not have the size and the SHA256 of extra.json is deleted: nothing of it is unpacked, and nothing
// is ever run here.
//
// Without extra.json (macOS, or Nibbler-NG run from its sources), there is nothing to install and no menu entry.

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const unpack = require("./unpack");

exports.filename = "extra.json";
exports.stamp_filename = "installed.json";
exports.release_url = "https://github.com/deuza/nibbler-ng/releases/download";

const work_suffix = ".download";		// The work folder of an installation is next to the folder of the engines, with this after its name

exports.info = (bundled_dirpath) => {

	// What extra.json says, {file, size, sha256}, or null if it is absent or is not what release.sh writes.

	let o;

	try {
		let filepath = path.join(bundled_dirpath, exports.filename);
		if (fs.existsSync(filepath) === false) {
			return null;
		}
		o = JSON.parse(fs.readFileSync(filepath, "utf8"));
	} catch (err) {
		console.log(exports.filename, err.toString());
		return null;
	}

	if (typeof o !== "object" || o === null) {
		return null;
	}
	if (typeof o.file !== "string" || /^[A-Za-z0-9][A-Za-z0-9._-]*\.(zip|tar\.gz)$/.test(o.file) === false) {
		return null;
	}
	if (Number.isSafeInteger(o.size) === false || o.size <= 0) {
		return null;
	}
	if (typeof o.sha256 !== "string" || /^[0-9a-f]{64}$/.test(o.sha256) === false) {
		return null;
	}

	return {file: o.file, size: o.size, sha256: o.sha256};
};

exports.names = (bundled_dirpath) => {

	// The names of the extra engines of this Nibbler-NG, as its engines.json gives them ("Arasan 26.1, extra engine for
	// Nibbler-NG"...), in the order of the file. They carry the versions of the engines: install() keeps them next to
	// the engines, so that a later Nibbler-NG can tell whether the engines installed are the ones it would install.

	try {
		let o = JSON.parse(fs.readFileSync(path.join(bundled_dirpath, "engines.json"), "utf8"));
		return Object.values(o).filter(v => typeof v === "object" && v !== null && v.extra === true && typeof v.name === "string").map(v => v.name);
	} catch (err) {
		return [];
	}
};

exports.url = (info, version, override) => {

	// The archive is an asset of the release of this version. The key extra_engines_url of config.json, which no menu
	// sets, gives another address: what is downloaded is checked against extra.json in the same way.

	if (typeof override === "string" && /^https?:\/\//.test(override.trim())) {
		return override.trim();
	}
	return `${exports.release_url}/v${version}/${info.file}`;
};

exports.dirpaths = (bundled_dirpath, user_data_path) => {

	// The folders that install() can put the engines in, the best one first. The last one, "engines" in the settings
	// folder, is the one place that Nibbler-NG can always write to. On Windows, where Nibbler-NG is a folder that the user
	// unpacked, "extra" in its engines folder comes before it. This is a folder of its own, so that an installation can
	// replace it as a whole without touching what came with Nibbler-NG (Stockfish, Lc0, engines.json, extra.json).
	// bundled_engines.js looks for the engines in the same folders.

	let ret = [path.join(user_data_path, "engines")];

	if (process.platform === "win32") {
		ret.unshift(path.join(bundled_dirpath, "extra"));
	}

	return ret;
};

function can_write(dirpath) {

	// Whether Nibbler-NG can add a folder and a file to this folder, and delete them. Only a real try can tell: on
	// Windows, fs.access() does not look at the permissions of a folder. The two names differ, because a name that was
	// just deleted there may not be free at once.

	let folder = path.join(dirpath, "extra.test");
	let file = path.join(dirpath, "extra.test.txt");

	try {
		fs.mkdirSync(folder, {recursive: true});			// recursive: no error if an earlier try left it there
		fs.rmdirSync(folder);
		fs.writeFileSync(file, "");
		fs.unlinkSync(file);
		return true;
	} catch (err) {
		return false;
	}
}

exports.dirpath = (dirpaths) => {

	// The one of these folders to install in: the first one that already has engines put there by install(), or whose
	// parent folder lets Nibbler-NG write. The last one is not tried.

	for (let dirpath of dirpaths.slice(0, -1)) {
		if (exports.installed(dirpath) || can_write(path.dirname(dirpath))) {
			return dirpath;
		}
	}

	return dirpaths[dirpaths.length - 1];
};

exports.installed = (dirpath) => {

	// What install() wrote in this folder after its last success, {file, sha256, version, names}, or null.

	try {
		let o = JSON.parse(fs.readFileSync(path.join(dirpath, exports.stamp_filename), "utf8"));
		if (typeof o === "object" && o !== null && typeof o.sha256 === "string") {
			return o;
		}
	} catch (err) {
		// Not installed
	}
	return null;
};

function remove(target) {
	return fs.promises.rm(target, {recursive: true, force: true, maxRetries: 3, retryDelay: 200});
}

async function rename(from, to) {

	// Windows can refuse for a moment to move a folder whose files were just written (an antivirus reading them).

	for (let n = 0; ; n++) {
		try {
			return await fs.promises.rename(from, to);
		} catch (err) {
			if (n >= 4 || ["EPERM", "EBUSY", "EACCES"].includes(err.code) === false) {
				throw err;
			}
			await new Promise(resolve => setTimeout(resolve, 300));
		}
	}
}

exports.foreign = (dirpath) => {

	// Whether the folder of the engines exists, holds something, and was not put there by install(). Such a folder is
	// never replaced: its files are not ours to delete.

	try {
		return fs.readdirSync(dirpath).length > 0 && exports.installed(dirpath) === null;
	} catch (err) {
		return false;				// No such folder
	}
};

exports.remove_leftovers = (dirpaths) => {

	// The work folder of an installation that did not reach its end (Nibbler-NG closed or stopped meanwhile). Called
	// once, when Nibbler-NG starts: no installation of this Nibbler-NG runs yet.

	for (let dirpath of dirpaths) {
		remove(dirpath + work_suffix).catch(err => {
			console.log(`Extra engines: ${err}`);
		});
	}
};

exports.install = async (o) => {

	// o: {info, names, url, version, dirpath, fetch, signal, progress}
	//
	// Downloads the archive to a work folder next to the folder of the engines, checks it, unpacks it there, then puts
	// the folder unpacked in place of the folder of the engines, with one rename, so that the engines are either the
	// old ones or the new ones, never a mix. The work folder is removed whatever happens. progress() is called with
	// {stage: "download", done, total}, then {stage: "check"}, then {stage: "unpack", files}. Throws on any failure,
	// and on o.signal being aborted, with a message for the user.

	let dest = o.dirpath;
	let work = dest + work_suffix;
	let archive = path.join(work, o.info.file);
	let unpacked = path.join(work, "engines");
	let previous = path.join(work, "previous");

	let stop_if_cancelled = () => {
		if (o.signal && o.signal.aborted) {
			throw new Error("Cancelled.");
		}
	};

	if (exports.foreign(dest)) {
		throw new Error("The folder above holds files that this menu did not put there. Move it away first.");
	}

	try {
		await remove(work);
		await fs.promises.mkdir(work, {recursive: true});
	} catch (err) {
		throw new Error(`Nibbler-NG cannot write to ${path.dirname(dest)} (${err.code || err.message}).`);
	}

	try {

		// Download...

		let response;

		try {
			response = await o.fetch(o.url, {signal: o.signal});
		} catch (err) {
			stop_if_cancelled();
			throw new Error(`The download could not start: ${err.message || err}`);
		}

		if (!response.ok || !response.body) {
			throw new Error(`The download could not start: HTTP status ${response.status}.`);
		}

		let hash = crypto.createHash("sha256");
		let handle = await fs.promises.open(archive, "wx");
		let done = 0;

		try {
			let reader = response.body.getReader();
			while (true) {
				let chunk;
				try {
					chunk = await reader.read();
				} catch (err) {
					stop_if_cancelled();
					throw new Error(`The download stopped: ${err.message || err}`);
				}
				if (chunk.done) {
					break;
				}
				stop_if_cancelled();
				let buf = Buffer.from(chunk.value.buffer, chunk.value.byteOffset, chunk.value.byteLength);
				done += buf.length;
				if (done > o.info.size) {
					try {
						await reader.cancel();
					} catch (err) {
						// Nothing more to do
					}
					throw new Error("The file received is larger than the archive of this version. It was deleted.");
				}
				hash.update(buf);
				await handle.write(buf, 0, buf.length);
				o.progress({stage: "download", done: done, total: o.info.size});
			}
		} finally {
			await handle.close();
		}

		// Check...

		o.progress({stage: "check"});

		if (done !== o.info.size || hash.digest("hex") !== o.info.sha256) {
			throw new Error("The file received is not the archive of this version (size or SHA256). It was deleted.");
		}

		// Unpack...

		let unpacker = o.info.file.endsWith(".zip") ? unpack.unzip : unpack.untar_gz;

		let files = await unpacker(archive, unpacked, "engines", (n) => {
			stop_if_cancelled();
			o.progress({stage: "unpack", files: n});
		});

		if (files === 0) {
			throw new Error("The archive holds no file.");
		}

		await fs.promises.writeFile(path.join(unpacked, exports.stamp_filename),
			JSON.stringify({file: o.info.file, sha256: o.info.sha256, version: o.version, names: o.names}, null, "\t") + "\n");

		stop_if_cancelled();

		// Put in place...

		let had_previous = fs.existsSync(dest);

		if (had_previous) {
			try {
				await rename(dest, previous);
			} catch (err) {
				throw new Error(`The engines installed earlier could not be replaced (${err.code || err.message}). ` +
								"If one of them is running, choose another engine first.");
			}
		}

		try {
			await rename(unpacked, dest);
		} catch (err) {
			if (had_previous) {
				await rename(previous, dest);
			}
			throw new Error(`The engines could not be put in ${dest} (${err.code || err.message}).`);
		}

		return {files: files, dirpath: dest};

	} finally {
		try {
			await remove(work);
		} catch (err) {
			console.log(`Extra engines: ${work} could not be removed: ${err}`);
		}
	}
};

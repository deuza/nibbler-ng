"use strict";

// Fork: the engines that come with Nibbler.
//
// The folder "engines" holds an engines.json in the format of the one in the settings folder: each key is the path of
// an executable, each value its entry (args, options, node limits...). A relative key is a path inside the folder, an
// absolute key is used as it is (the macOS file lists the usual places of Homebrew). Six fields are about the engine,
// and are never copied to its entry in the settings:
//
//		"name"			shown next to the engine in Engine > Choose known engine...
//		"requires"		DLLs that the engine cannot start without (Windows). Each one must be in the folder of the
//						engine or in System32, or else Nibbler does not start the engine and says why.
//		"extra"			true for an extra engine: one that is not in the archive of Nibbler-NG, but in the archive of
//						extra engines of the same release. On macOS, the Fairy-Stockfish of Homebrew has it too,
//						so that it is treated as on Windows and Linux.
//		"built"			true for an engine that no archive holds: a script of Nibbler-NG builds it on the computer of
//						the user (install_lc0.sh, on Linux).
//		"elo"			the lowest and the highest UCI_Elo that the engine announces, for the lists that show it before the
//						engine has run once (see hub.engine_elo_string()).
//		"recommended"	the limit that Nibbler-NG recommends for analysis, in nodes, or in milliseconds if the entry has
//						"limit_by_time": about ten seconds of search per position (see hub.recommended_node_limit()).
//
// An extra engine is looked for in several places, in this order: on Windows, the folder "extra" of the folder "engines"
// above, where Engine > Install the extra engines... puts it, then this folder "engines" itself, where its archive can be
// unpacked by hand, then the folder "engines" of the settings folder, where the menu puts it on Linux, and on Windows if
// Nibbler-NG cannot write to its own folder (see extra_engines.js). It is never started by itself and its node limit is
// not asked on the first start: it gets its entry, and its node limit box, the first time it is chosen.
//
// A built engine has one place: its key is a path inside the settings folder itself, where the script puts it, since
// Engine > Install the extra engines... replaces the whole folder "engines" of the settings folder. Apart from that, it
// is an engine like those of this folder: if it is there on the first start, it is started or asked about as they are.
//
// The folder is next to the executable on Windows and Linux, and in the Resources folder of the application on macOS:
// main.js passes its path in the query. Only the engines whose executable exists are listed, in the order of the file.
// Without the folder (running from the sources, or an older installation), the list is empty and nothing changes.
//
// The settings get an entry for such an engine only when it is used for the first time (hub.engine_start()), or when the box
// of its node limit shows at the first start (see show_next_node_limit_chooser()).

const fs = require("fs");
const path = require("path");
const querystring = require("querystring");

const engineconfig_io = require("./engineconfig_io");

exports.filename = "engines.json";

exports.dirpath = (global.location && querystring.parse(global.location.search.slice(1))["bundled_engines_path"]) || "";

// The folder of the extra engines in the settings folder (main.js passes the path of the latter too).

exports.user_dirpath = (global.location && querystring.parse(global.location.search.slice(1))["user_data_path"]) ?
		path.join(querystring.parse(global.location.search.slice(1))["user_data_path"], "engines") : "";

// The settings folder itself, where a built engine is.

exports.settings_dirpath = (global.location && querystring.parse(global.location.search.slice(1))["user_data_path"]) || "";

let manifest = null;		// Array of {filepaths, name, requires, extra, built, elo, recommended, entry}, made once by read_manifest().

function read_manifest() {

	if (manifest) {
		return manifest;
	}

	manifest = [];

	if (!exports.dirpath) {
		return manifest;
	}

	let filepath = path.join(exports.dirpath, exports.filename);
	let o;

	try {
		if (fs.existsSync(filepath) === false) {
			return manifest;
		}
		o = JSON.parse(fs.readFileSync(filepath, "utf8"));
	} catch (err) {
		console.log(filepath, err.toString());
		return manifest;
	}

	if (typeof o !== "object" || o === null || Array.isArray(o)) {
		return manifest;
	}

	for (let [key, value] of Object.entries(o)) {

		if (!key || typeof value !== "object" || value === null || Array.isArray(value)) {
			continue;
		}

		let entry = Object.assign({}, value);
		delete entry.name;
		delete entry.requires;
		delete entry.extra;
		delete entry.built;
		delete entry.elo;
		delete entry.recommended;

		let extra = value.extra === true;
		let built = value.built === true;

		if (built && (!exports.settings_dirpath || path.isAbsolute(key))) {
			continue;												// A built engine is in the settings folder, or nowhere.
		}

		let dirpaths = [built ? exports.settings_dirpath : exports.dirpath];

		if (extra && process.platform === "win32") {
			dirpaths.unshift(path.join(exports.dirpath, "extra"));
		}
		if (extra && exports.user_dirpath) {
			dirpaths.push(exports.user_dirpath);
		}

		manifest.push({
			filepaths: dirpaths.map(dirpath => path.resolve(dirpath, key)),			// An absolute key stays as it is.
			name: typeof value.name === "string" ? value.name : "",
			requires: Array.isArray(value.requires) ? value.requires.filter(s => typeof s === "string") : [],
			extra: extra,
			built: built,
			elo: value.elo,
			recommended: value.recommended,
			entry: entry,
		});
	}

	return manifest;
}

function find(filepath) {
	return read_manifest().find(o => o.filepaths.includes(filepath));
}

exports.list = () => {

	// The engines whose executable exists now, in the order of the file, each with its "filepath". An extra engine that
	// is in several of its places is listed once, in the first of them.

	let ret = [];

	for (let o of read_manifest()) {
		let filepath = o.filepaths.find(s => fs.existsSync(s));
		if (filepath) {
			ret.push(Object.assign({}, o, {filepath: filepath}));
		}
	}

	return ret;
};

exports.name = (filepath) => {

	// The name to show for an engine that came with Nibbler, or "" for any other engine.

	let o = find(filepath);
	return o ? o.name : "";
};

exports.elo = (filepath) => {

	// The lowest and the highest Elo of an engine that came with Nibbler, as its file gives them, or undefined.

	let o = find(filepath);
	return o ? o.elo : undefined;
};

exports.recommended = (filepath) => {

	// The limit that Nibbler-NG recommends to analyse with an engine that came with it, or null.

	let o = find(filepath);
	return o && typeof o.recommended === "number" ? o.recommended : null;
};

exports.newentry = (filepath) => {

	// The entry that hub.engine_start() creates for an engine it has never seen: engineconfig_io.newentry(), with the
	// fields of this file on top for an engine that came with Nibbler. Copied, so that the two share no object.

	let ret = engineconfig_io.newentry();
	let o = find(filepath);

	if (o) {
		Object.assign(ret, JSON.parse(JSON.stringify(o.entry)));
		if (Array.isArray(ret.args) === false) {
			ret.args = [];
		}
		if (typeof ret.options !== "object" || ret.options === null) {
			ret.options = {};
		}
		if (typeof ret.limit_by_time !== "boolean") {
			ret.limit_by_time = ret.limit_by_time ? true : false;
		}
	}

	return ret;
};

exports.missing_files = (filepath) => {

	// The DLLs of "requires" that are neither in the folder of the engine nor in System32, for an engine that came with
	// Nibbler. Without them, Windows would not even start the engine, and Nibbler would get no word from it.

	let o = find(filepath);

	if (!o || o.requires.length === 0 || process.platform !== "win32") {
		return [];
	}

	let system32 = path.join(process.env.SystemRoot || "C:\\Windows", "System32");

	return o.requires.filter(dll => {
		return fs.existsSync(path.join(path.dirname(filepath), dll)) === false && fs.existsSync(path.join(system32, dll)) === false;
	});
};

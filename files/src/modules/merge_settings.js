"use strict";

// Fork: two Nibbler-NG may run at the same time, on the same settings files, and each of them writes a file as a whole. The
// last one to close put back all that it had read when it opened: what had been set in the other one was lost, a Lichess
// token or an engine for instance. So the file is read again just before it is written, and what has changed in it since the
// last time, but not here, is kept.
//
// config_io.js and engineconfig_io.js have one of these objects each. The values compared are the entries of the file: a
// setting, or an engine with all that is set for it. entries_may_go says whether an entry that has left the file was removed
// on purpose, as an engine is. A setting only does so if another version of Nibbler-NG, which does not know it, wrote the file.
// The Elo that an engine announces is only noted in its entry here (see hub.remember_engine_elo()): that alone changes nothing,
// and if the entry has changed in the file, it is the one of the file that stays.

const fs = require("fs");

function copy(o) {
	return JSON.parse(JSON.stringify(o));
}

function same(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}

function without_elo(o) {
	return o && o.elo ? Object.assign({}, o, {elo: undefined}) : o;
}

module.exports = (entries_may_go) => {

	let file_had = null;				// What we knew of the file the last time that it was read or written here, and...
	let we_had = null;					// ...what we had then: a new version adds settings, or repairs one.

	return {

		remember: function(in_file, ours) {			// Once the file is written, both are ours: what another window has set stays a change.
			file_had = copy(in_file);
			we_had = copy(ours);
		},

		merge: function(filepath, ours) {			// Returns what should be written.

			let in_file;

			try {
				in_file = JSON.parse(fs.readFileSync(filepath, "utf8"));
			} catch (err) {
				return ours;						// No file, or it is not JSON (any more).
			}

			if (!file_had || !in_file || typeof in_file !== "object") {
				return ours;
			}

			let ret = {};

			for (let key of new Set(Object.keys(ours).concat(Object.keys(in_file)))) {
				let theirs = !same(in_file[key], file_had[key]) && same(without_elo(ours[key]), without_elo(we_had[key]));
				let from = theirs && (entries_may_go || in_file[key] !== undefined) ? in_file : ours;
				if (from[key] !== undefined) {
					ret[key] = from[key];
				}
			}

			return ret;
		},
	};
};

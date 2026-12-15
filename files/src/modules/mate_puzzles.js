"use strict";

// Fork: Play > Mate puzzles (main process and renderer).
//
// The mate puzzles come from the puzzle database of Lichess (CC0). Each release of Nibbler-NG has a package of them, the
// same for every platform, which is not part of Nibbler-NG (see TECHNICAL.md, "Mate puzzles"). scripts/release.sh builds
// it from a dump of that database, and checks it against the file mate_puzzles.json of the sources, which gives its size
// and its SHA256: that file is written before the commit of the release, so that every platform knows them, macOS
// included. On request, and only then, the main process downloads the package from the release of this version on
// GitHub, checks it against mate_puzzles.json, unpacks it, and puts its files in the folder "puzzles" of the settings
// folder, as extra_engines.js does for the extra engines. A download that does not have that size and that SHA256 is
// deleted: nothing of it is unpacked.
//
// The package holds one file per level, mate1.csv to mate5.csv (mate in 1 to 4, then mate in 5 or more). Their first line
// names the fields, then each line is a puzzle, PuzzleId,FEN,Moves,Rating, as in the database: FEN is the position before
// the move of the opponent, the first of Moves (UCI), and the other moves are the solution. The renderer draws a puzzle
// with draw(), which reads a few hundred bytes of one file.

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const unpack = require("./unpack");

exports.filename = "mate_puzzles.json";				// In the folder of the application, next to main.js
exports.stamp_filename = "installed.json";
exports.release_url = "https://github.com/deuza/nibbler-ng/releases/download";
exports.levels = ["1", "2", "3", "4", "5"];			// "5" is mate in 5 or more

const top_dirname = "puzzles";						// The folder at the top of the package, and its name in the settings folder
const work_dirname = "puzzles.download";			// In the settings folder, next to the folder of the puzzles, for the time of an installation

exports.info = () => {

	// What mate_puzzles.json says, {size, sha256, source_date}, or null if it is absent or is not what it should be.

	let o;

	try {
		o = JSON.parse(fs.readFileSync(path.join(__dirname, "..", exports.filename), "utf8"));
	} catch (err) {
		console.log(exports.filename, err.toString());
		return null;
	}

	if (typeof o !== "object" || o === null) {
		return null;
	}
	if (Number.isSafeInteger(o.size) === false || o.size <= 0) {
		return null;
	}
	if (typeof o.sha256 !== "string" || /^[0-9a-f]{64}$/.test(o.sha256) === false) {
		return null;
	}
	if (typeof o.source_date !== "string" || /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(o.source_date) === false) {
		return null;
	}

	return {size: o.size, sha256: o.sha256, source_date: o.source_date};
};

exports.file = (version) => {
	return `nibbler-ng-${version}-mate-puzzles.tar.gz`;
};

exports.url = (version, override) => {

	// The package is an asset of the release of this version. The key mate_puzzles_url of config.json, which no menu sets,
	// gives another address: what is downloaded is checked against mate_puzzles.json in the same way.

	if (typeof override === "string" && /^https?:\/\//.test(override.trim())) {
		return override.trim();
	}
	return `${exports.release_url}/v${version}/${exports.file(version)}`;
};

exports.dirpath = (user_data_path) => {
	return path.join(user_data_path, top_dirname);
};

exports.installed = (user_data_path) => {

	// What install() wrote after its last success, {file, sha256, version, source_date}, or null.

	try {
		let o = JSON.parse(fs.readFileSync(path.join(exports.dirpath(user_data_path), exports.stamp_filename), "utf8"));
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

exports.foreign = (user_data_path) => {

	// Whether the folder of the puzzles exists, holds something, and was not put there by install(). Such a folder is never
	// replaced: its files are not ours to delete.

	let dest = exports.dirpath(user_data_path);

	try {
		return fs.readdirSync(dest).length > 0 && exports.installed(user_data_path) === null;
	} catch (err) {
		return false;				// No such folder
	}
};

exports.remove_leftovers = (user_data_path) => {

	// The work folder of an installation that did not reach its end (Nibbler-NG closed or stopped meanwhile). Called once,
	// when Nibbler-NG starts: no installation of this Nibbler-NG runs yet.

	remove(path.join(user_data_path, work_dirname)).catch(err => {
		console.log(`Mate puzzles: ${err}`);
	});
};

exports.install = async (o) => {

	// o: {info, file, url, version, user_data_path, fetch, signal, progress}
	//
	// As install() of extra_engines.js: downloads the package to a work folder next to the folder of the puzzles, checks
	// it, unpacks it there, then puts the folder unpacked in place of the folder of the puzzles, with one rename, so that
	// the puzzles are either the old ones or the new ones, never a mix. The work folder is removed whatever happens.
	// progress() is called with {stage: "download", done, total}, then {stage: "check"}, then {stage: "unpack", files}.
	// Throws on any failure, and on o.signal being aborted, with a message for the user.

	let dest = exports.dirpath(o.user_data_path);
	let work = path.join(o.user_data_path, work_dirname);
	let archive = path.join(work, o.file);
	let unpacked = path.join(work, top_dirname);
	let previous = path.join(work, "previous");

	let stop_if_cancelled = () => {
		if (o.signal && o.signal.aborted) {
			throw new Error("Cancelled.");
		}
	};

	if (exports.foreign(o.user_data_path)) {
		throw new Error("The folder above holds files that this menu did not put there. Move it away first.");
	}

	await remove(work);
	await fs.promises.mkdir(work, {recursive: true});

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
					throw new Error("The file received is larger than the package of this version. It was deleted.");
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
			throw new Error("The file received is not the package of this version (size or SHA256). It was deleted.");
		}

		// Unpack...

		let files = await unpack.untar_gz(archive, unpacked, top_dirname, (n) => {
			stop_if_cancelled();
			o.progress({stage: "unpack", files: n});
		});

		for (let level of exports.levels) {
			if (fs.existsSync(path.join(unpacked, `mate${level}.csv`)) === false) {
				throw new Error(`The package holds no file mate${level}.csv.`);
			}
		}

		await fs.promises.writeFile(path.join(unpacked, exports.stamp_filename),
			JSON.stringify({file: o.file, sha256: o.info.sha256, version: o.version, source_date: o.info.source_date}, null, "\t") + "\n");

		stop_if_cancelled();

		// Put in place...

		let had_previous = fs.existsSync(dest);

		if (had_previous) {
			try {
				await rename(dest, previous);
			} catch (err) {
				throw new Error(`The puzzles installed earlier could not be replaced (${err.code || err.message}).`);
			}
		}

		try {
			await rename(unpacked, dest);
		} catch (err) {
			if (had_previous) {
				await rename(previous, dest);
			}
			throw new Error(`The puzzles could not be put in ${dest} (${err.code || err.message}).`);
		}

		return {files: files, dirpath: dest};

	} finally {
		try {
			await remove(work);
		} catch (err) {
			console.log(`Mate puzzles: ${work} could not be removed: ${err}`);
		}
	}
};

exports.parse = (line, level) => {

	// A line of mate<level>.csv as {id, fen, moves, rating, level}, or null if it is not what release.sh writes. The number
	// of moves is checked against the level: the move of the opponent, then 2n - 1 moves for a mate in n (n >= 5 for "5").

	let fields = line.split(",");

	if (fields.length !== 4) {
		return null;
	}

	let [id, fen, moves, rating] = fields;

	if (/^[A-Za-z0-9]{1,16}$/.test(id) === false || /^[0-9]{1,5}$/.test(rating) === false) {
		return null;
	}
	if (/^[1-8KQRBNPkqrbnp/]+ [wb] [KQkq-]+ [a-h1-8-]+ [0-9]+ [0-9]+$/.test(fen) === false) {
		return null;
	}

	moves = moves.split(" ");

	if (moves.some(s => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(s) === false) || moves.length % 2 !== 0) {
		return null;
	}
	if (level === "5" ? moves.length < 10 : moves.length !== 2 * parseInt(level, 10)) {
		return null;
	}

	return {id: id, fen: fen, moves: moves, rating: parseInt(rating, 10), level: level};
};

exports.draw = (user_data_path, level, random = Math.random) => {

	// A puzzle of the level ("1" to "5"), drawn at random, as parse() gives it, or null if the line drawn can't be read.
	// Throws if the file can't be read or holds no puzzle. In constant time, whatever the size of the file: a byte is drawn
	// among those of the puzzles, and the puzzle is the line that holds it. A longer line is a little more likely to be
	// drawn than a shorter one (the lines are 40 to 200 bytes long).

	if (exports.levels.includes(level) === false) {
		throw new Error(`Unknown level of mate puzzles: ${level}`);
	}

	let filepath = path.join(exports.dirpath(user_data_path), `mate${level}.csv`);
	let fd = fs.openSync(filepath, "r");

	try {

		let size = fs.fstatSync(fd).size;
		let buf = Buffer.alloc(1024);

		// The first line names the fields: the puzzles start after it.

		let n = fs.readSync(fd, buf, 0, buf.length, 0);
		let start = buf.subarray(0, n).indexOf(10) + 1;

		if (start === 0 || start >= size) {
			throw new Error(`${filepath} holds no puzzle`);			// Shown in parentheses (new_mate_puzzle())
		}

		// The byte drawn, then the line that holds it, read in a window around it: from the newline before it (or the start
		// of the puzzles) to the newline at or after it (or the end of the file).

		let pos = start + Math.floor(random() * (size - start));
		let from = Math.max(start, pos - 511);

		n = fs.readSync(fd, buf, 0, buf.length, from);

		let chunk = buf.subarray(0, n);
		let at = pos - from;
		let begin = at === 0 ? 0 : chunk.lastIndexOf(10, at - 1) + 1;
		let end = chunk.indexOf(10, at);

		if (begin === 0 && from > start) {
			return null;						// No newline before it in the window: not a line release.sh writes
		}
		if (end === -1) {
			if (from + n < size) {
				return null;					// Nor after it
			}
			end = n;							// The last line, without a newline
		}

		return exports.parse(chunk.toString("utf8", begin, end).replace(/\r$/, ""), level);

	} finally {
		fs.closeSync(fd);
	}
};

"use strict";

const fs = require("fs");
const path = require("path");

let sprites = {

	ready: false,			// Whether a complete set of sprites exists.
	load_id: 0,				// Identifies the most recent call to load_from().
	directory: null,		// Fork: the folder of the sprites in use, once ready.

	fully_loaded: function() {
		return this.ready;
	},

	validate_folder: function(directory) {

		if (typeof directory !== "string") {
			return false;
		}

		for (let c of "KkQqRrBbNnPp") {
			if (!sprites.piece_file(directory, c)) {
				return false;
			}
		}

		return true;
	},

	// Fork: the file of the piece c ("K" for the white king, "k" for the black king) in the folder, or null. The names
	// of Nibbler come first ("K.svg", "K.png", "_K.svg", "_K.png"), then those of Lichess ("wK.svg", "wK.png", "bK.svg",
	// "bK.png"), so that a folder of Lichess can be used as it is, and the sets that come from Lichess stay unchanged.

	piece_file: function(directory, c) {
		let upper = c.toUpperCase();
		let names = (c === upper) ? [upper, `w${upper}`] : [`_${upper}`, `b${upper}`];
		for (let name of names) {
			for (let ext of ["svg", "png"]) {
				let file = path.join(directory, `${name}.${ext}`);
				if (fs.existsSync(file)) {
					return file;
				}
			}
		}
		return null;
	},

	// The images are loaded in the background. Only when all 12 have loaded do they replace the
	// sprites in use; if any of them fails to load, the sprites in use are left alone. Either way
	// the callback (if any) is then called, with true or false - unless load_from() has been
	// called again in the meantime, in which case this call does nothing more at all.

	load_from: function(directory, callback) {

		let urlsafe_directory = directory.replace(/#/g, "%23");		// Looks like replacing # with %23 is the only thing that's needed? Maybe some others??

		let load_id = ++sprites.load_id;
		let new_sprites = Object.create(null);
		let loads = 0;
		let finished = false;

		let finish = (success) => {
			if (finished || sprites.load_id !== load_id) {
				return;
			}
			finished = true;
			if (success) {
				for (let c of "KkQqRrBbNnPp") {
					sprites[c] = new_sprites[c];
				}
				sprites.ready = true;
				sprites.directory = directory;
			}
			if (callback) {
				callback(success);
			}
		};

		for (let c of "KkQqRrBbNnPp") {

			let name = (c === c.toUpperCase()) ? c : `_${c.toUpperCase()}`;		// e.g. "K" for the white king, "_K" for the black king.

			new_sprites[c] = new Image();

			new_sprites[c].addEventListener("load", () => {
				if (++loads === 12) {
					finish(true);
				}
			}, {once: true});

			new_sprites[c].addEventListener("error", () => {
				console.log(`Failed to load image ${name}.svg or ${name}.png`);
				finish(false);
			}, {once: true});

			let file = sprites.piece_file(directory, c);		// Fork: the names of Nibbler, or else those of Lichess.

			if (file) {
				new_sprites[c].src = path.join(urlsafe_directory, path.basename(file));
			} else {
				console.log(`Failed to find image ${name}.svg or ${name}.png`);
				finish(false);
			}

			// Note that, after the src is set above, it is automatically changed by the JS engine to be something like
			// "file:///C:/foo/bar/whatever.png"

			new_sprites[c].string_for_bg_style = `url("${new_sprites[c].src}")`;		// Since the src path won't contain " this should be safe.
		}
	},
};

module.exports = sprites;

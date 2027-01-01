"use strict";

function new_pgn_record() {
	return {
		tags: Object.create(null),
		movebufs: []
	};
}

function PreParsePGN(buf) {								// buf should be the buffer for a single game, only.

	// Partial parse of the buffer. Generates a tags object and a list of buffers, each of which is a line
	// in the movetext. Not so sure this approach makes sense any more, if it ever did. In particular,
	// there's no really great reason why the movetext needs to be split into lines at all.
	//
	// Never fails. Always returns a valid object (though possibly containing illegal movetext).

	let game = new_pgn_record();
	let lines = split_buffer(buf);

	for (let rawline of lines) {

		if (rawline.every(c => c <= 32)) {				// Fork: or only spaces: it is not movetext, tags may follow.
			continue;
		}

		if (rawline[0] === 37 && game.movebufs.length === 0) {		// Percent % sign is a special comment type.
			continue;									// Fork: among the moves, LoadPGNRecord() sees to it.
		}

		if (rawline[0] === 59 && game.movebufs.length === 0) {		// Fork: a line that starts with a semicolon ; is a comment too.
			continue;
		}

		let tagline;

		if (game.movebufs.length === 0) {				// If we have movetext then this can't be a tag line.
			if (rawline[0] === 91) {
				let s = decode_line(rawline).trim();
				if (s.endsWith(`]`)) {
					tagline = s;
				}
			}
		}

		if (tagline) {

			tagline = tagline.slice(1, -1).trim();		// So now it's like:		Foo "bar etc"

			let first_space_i = tagline.indexOf(` `);

			if (first_space_i === -1) {
				continue;
			}

			let key = tagline.slice(0, first_space_i).trim();
			let value = tagline.slice(first_space_i + 1).trim();

			if (value.startsWith(`"`)) value = value.slice(1);
			if (value.endsWith(`"`)) value = value.slice(0, -1);
			value = value.trim();

			game.tags[key] = SafeStringHTML(UnsafeStringPGN(value));		// Undo PGN escaping then add HTML escaping.

		} else {

			game.movebufs.push(rawline);

		}
	}

	return game;
}

function LoadPGNRecord(o) {				// This can throw!

	// Parse of the objects produced above, to generate a game tree.
	// Tags are placed into the root's own tags object.

	let startpos;

	if (o.tags.FEN) {					// && o.tags.SetUp === "1"  - but some writers don't do this.
		try {
			startpos = LoadFEN(o.tags.FEN);
		} catch (err) {
			throw err;					// Rethrow - the try/catch here is just to be explicit about this case.
		}
	} else {
		startpos = LoadFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
	}

	let root = NewRoot(startpos);
	let node = root;

	let inside_brace = false;			// {} are comments. Braces do not nest.
	let comment = new_byte_pusher();	// Comment text, only collected if config.pgn_eval_command

	let callstack = [];					// When a parenthesis "(" opens, we record the node to "return" to later, on the "callstack".

	let token = new_byte_pusher();

	let finished = false;
	let result = null;					// Fork: the result that ends the moves.
	let to_close = 0;					// Fork: after a null move in a variation, how many ")" to see before the moves are read again.

	for (let rawline of o.movebufs) {

		if (rawline.length === 0) {
			continue;
		}

		if (rawline[0] === 37 && !inside_brace) {		// Percent % sign is a special comment type.
			continue;									// Fork: but not in a comment that began on another line.
		}

		rawline = plain_movetext(rawline);

		for (let i = 0; i < rawline.length; i++) {

			// Note that, when adding characters to our current token, we peek forwards
			// to check if it's the end of the token. Therefore, it's safe for these
			// special characters to fire a continue immediately.

			let c = rawline[i];

			if (c === 123) {									// The opening brace { for a comment
				inside_brace = true;
				continue;
			}

			if (inside_brace) {
				if (c === 125) {								// The closing brace }
					inside_brace = false;
					if (config.pgn_eval_command) {
						let m = comment.string().match(/\[%eval\s+(#?[+-]?\d+(?:\.\d+)?)/);
						if (m) {
							node.table.set_pgn_eval(m[1]);
						}
						comment.reset();
					}
				} else if (config.pgn_eval_command) {
					comment.push(c);
				}
				continue;
			}

			if (c === 59) {										// Fork: a semicolon ; is a comment too, up to the end of the line.
				break;
			}

			if (to_close > 0) {									// Fork: see the null moves below.
				if (c === 40) {
					to_close++;
				} else if (c === 41) {
					to_close--;
				}
				if (to_close > 0) {
					continue;
				}
			}

			if (c === 40) {										// The opening parenthesis (
				if (!node.parent) {
					DestroyTree(root);
					throw `"(" -- variation before the first move`;
				}
				callstack.push(node);
				node = node.parent;								// Unplay the last move.
				continue;
			}

			if (c === 41) {										// The closing parenthesis )
				if (callstack.length === 0) {					// Fork: one too many. The moves go on from here.
					continue;
				}
				node = callstack[callstack.length - 1];
				callstack = callstack.slice(0, -1);
				continue;
			}

			// So...

			token.push(c);

			// Is the current token complete?
			// We'll start a new token when we see any of the following...

			let peek = rawline[i + 1];

			if (
			peek === undefined		||			// end of line
			peek <= 32				||			// whitespace
			peek === 36				||			// $
			peek === 40				||			// (
			peek === 41				||			// )
			peek === 42				||			// *
			peek === 46				||			// .
			peek === 59				||			// ;
			peek === 123) {						// {

				let s = token.string().trim();
				token.reset();					// For the next round.

				// The above conditional means "." can only appear as the first character.
				// Strings like "..." get decomposed to a series of "." tokens since each one terminates the token in front of it.

				if (s[0] === ".") {
					s = s.slice(1);				// s is now guaranteed not to start with "."
				}

				// Fork: a null move, which passes the turn, has no place in the tree. A variation stops at the one it has, and
				// the game goes on after that variation. In the main line, nothing could be read after it.

				if (["--", "Z0", "0000", "@@@@", "<>"].includes(s)) {
					if (callstack.length === 0) {
						DestroyTree(root);
						throw `"${s}" -- null moves are not supported`;
					}
					to_close = 1;
					root.null_move = true;
					continue;
				}

				// Parse s.

				if (s === "" || s === "+" || s.startsWith("$") || StringIsNumeric(s)) {
					// Useless token.
					continue;
				}

				if ("10*½".includes(s[0]) && standard_result(s)) {
					if (callstack.length > 0) {				// Fork: that of a variation does not end the game.
						continue;
					}
					result = standard_result(s);
					finished = true;
					break;
				}

				// Probably an actual move...

				let [move, error] = node.board.parse_pgn(s);

				if (error) {

					// Fork: some files have other things there. A sign about the move before it is passed over: "!?" on its own,
					// "+-", "=", "ep"... So is a number with the ellipsis character: "1… e5", or "1…e5" where the move is read.

					if (/^(?:[-+=\/~!?±–−∓∞⩱⩲]+|ep|\d*…)$/.test(s)) {
						continue;
					}

					[move, error] = node.board.parse_pgn(s.replace(/^\d*…/, "").replace(/ep$/, ""));
				}

				if (error) {

					// If the problem specifically is one of Kd4, Ke4, Kd5, Ke5, it's probably just a DGT board thing
					// due to the kings being moved to indicate the result.

					if (s.includes("Kd4") || s.includes("Ke4") || s.includes("Kd5") || s.includes("Ke5") ||
						s.includes("Kxd4") || s.includes("Kxe4") || s.includes("Kxd5") || s.includes("Kxe5"))
					{
						finished = true;
						break;
					} else {
						DestroyTree(root);
						throw `"${s}" -- ${error}`;
					}
				}

				node = node.make_move(move, true);
			}
		}

		if (finished) {
			break;
		}

		if (inside_brace && config.pgn_eval_command) {
			comment.push(32);								// A comment spanning lines: the line break counts as a space.
		}
	}

	// Save all tags into the root.

	if (!root.tags) {
		root.tags = Object.create(null);
	}
	root.tags.Site = "?";			// Fork: the Site that NewRoot() gives is for a game begun in Nibbler-NG, not for a file without one.
	root.tags.Date = "????.??.??";	// Fork: and so is its Date, that of today.
	for (let key of Object.keys(o.tags)) {
		root.tags[key] = o.tags[key];
	}

	// Fork: the result at the end of the moves counts if the Result tag is missing, or gives none.

	let known = [standard_result(root.tags.Result), result].find(z => z && z !== "*");

	if (known) {
		root.tags.Result = known;
	}

	return root;
}

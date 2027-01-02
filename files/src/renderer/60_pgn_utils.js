"use strict";

function split_buffer(buf) {

	// Split a binary buffer into an array of binary buffers corresponding to lines.

	let lines = [];

	let push = (arr) => {
		if (arr.length > 0 && arr[arr.length - 1] === 13) {		// Discard \r
			lines.push(Buffer.from(arr.slice(0, -1)));
		} else {
			lines.push(Buffer.from(arr));
		}
	};

	let a = 0;
	let b;

	if (buf.length > 3 && buf[0] === 239 && buf[1] === 187 && buf[2] === 191) {
		a = 3;			// 1st slice will skip byte order mark (BOM).
	}

	for (b = 0; b < buf.length; b++) {
		let ch = buf[b];
		if (ch === 10) {					// Split on \n
			let line = buf.slice(a, b);
			push(line);
			a = b + 1;
		}
	}

	if (a !== b) {		// We haven't added the last line before EOF.
		let line = buf.slice(a, b);
		push(line);
	}

	return lines;
}

function readable_buffer(buf) {

	// Fork: the same text in the form that split_buffer() reads. A file in UTF-16, which Windows calls Unicode, says so in its
	// first two bytes. The line ends of the old Macs are a \r alone.

	if (buf.length > 1 && ((buf[0] === 255 && buf[1] === 254) || (buf[0] === 254 && buf[1] === 255))) {
		buf = Buffer.from(new util.TextDecoder(buf[0] === 255 ? "utf-16le" : "utf-16be").decode(buf));
	}

	if (!buf.includes(10) && buf.includes(13)) {
		buf = Buffer.from(buf.toString("latin1").replace(/\r/g, "\n"), "latin1");
	}

	return buf;
}

function no_game_in(buf) {

	// Fork: whether these first lines of a PGN file, those before its first tag, hold no game: they are empty, or comments
	// that say where the file comes from, in braces, or after a semicolon or a percent sign until the end of the line.

	let i = buf[0] === 239 && buf[1] === 187 && buf[2] === 191 ? 3 : 0;		// After the byte order mark (BOM).
	let inside_brace = false;

	for (; i < buf.length; i++) {

		let c = buf[i];

		if (inside_brace) {
			inside_brace = c !== 125;									// The closing brace }
		} else if (c === 123) {											// The opening brace {
			inside_brace = true;
		} else if (c === 59 || c === 37) {								// ; and %: the next line is the next thing to read.
			i = buf.indexOf(10, i);
			if (i === -1) {
				return true;
			}
		} else if (c > 32) {
			return false;
		}
	}

	return true;
}

function decode_line(buf) {

	// Fork: the text of a line of tags. The PGN standard has Latin-1, and many old files are in it, or in its Windows version.
	// What is not valid UTF-8 is read that way: the accents were lost, and then saved so.

	try {
		return strict_decoder.decode(buf);
	} catch (err) {
		return latin1_decoder.decode(buf);
	}
}

function plain_movetext(buf) {

	// Fork: a line of moves without what would split its tokens at the wrong place: the no-break space of a text copied from a
	// web page, and the "e.p." of a capture en passant. The comments of the line may change too, but only [%eval] is read there.

	if (buf.includes(160)) {
		buf = Buffer.from(buf.toString("latin1").replace(/\xc2?\xa0/g, " "), "latin1");
	}

	if (buf.includes("e.p")) {
		buf = Buffer.from(buf.toString("latin1").replace(/ ?e\.p\b\.?/g, " "), "latin1");
	}

	return buf;
}

function standard_result(s) {

	// Fork: which of the four results of the PGN standard this is, however it is written: "1/2", "1:0", "½-½", or with the dash
	// of a web page. Or null.

	if (typeof s !== "string") {
		return null;
	}

	s = s.replace(/[\u2010-\u2015\u2212:]/g, "-").replace(/½/g, "1/2");

	if (s === "1/2") {
		return "1/2-1/2";
	}

	return ["1-0", "0-1", "1/2-1/2", "*"].includes(s) ? s : null;
}

function new_byte_pusher(size) {

	if (!size || size <= 0) {
		size = 16;
	}

	// I bet Node has something like this, but I didn't read the docs.

	return {

		storage: new Uint8Array(size),
		length: 0,							// Both the length and also the next index to write to.

		push: function(c) {
			if (this.length >= this.storage.length) {
				let new_storage = new Uint8Array(this.storage.length * 2);
				for (let n = 0; n < this.storage.length; n++) {
					new_storage[n] = this.storage[n];
				}
				this.storage = new_storage;
			}
			this.storage[this.length] = c;
			this.length++;
		},

		reset: function() {
			this.length = 0;
		},

		bytes: function() {
			return this.storage.slice(0, this.length);
		},

		string: function() {
			return decoder.decode(this.bytes());
		}
	};
}

function new_pgndata(buf, indices) {		// Made by the PGN file loader. Used by the hub.

	let ret = {buf, indices};
	ret.source = "Unknown source";

	ret.count = function() {
		return this.indices.length;
	};

	ret.getrecord = function(n) {
		if (typeof n !== "number" || n < 0 || n >= this.indices.length) {
			return null;
		}
		return PreParsePGN(this.buf.slice(this.indices[n], this.indices[n + 1]));		// if n + 1 is out-of-bounds, still works.
	};

	ret.string = function(n) {
		if (typeof n !== "number" || n < 0 || n >= this.indices.length) {
			return "";
		}
		return this.buf.slice(this.indices[n], this.indices[n + 1]).toString();			// For debugging.
	};

	return ret;
}

// ------------------------------------------------------------------------------------------------------------------------------

function SavePGN(filename, node) {
	let s = make_pgn_string(node);
	try {
		fs.writeFileSync(filename, s);
	} catch (err) {
		alert(err);
	}
}

function PGNToClipboard(node) {
	let s = make_pgn_string(node);
	clipboard_write(s);
}

// ------------------------------------------------------------------------------------------------------------------------------

// Fork: the tags that describe the moves of a game, or that lead to its page on Lichess or Chess.com. Once the moves have changed,
// they are those of another game.

const PGN_TAGS_OF_THE_MOVES = [
	"ECO", "NIC", "Opening", "Variation", "SubVariation", "PlyCount", "Termination",
	"GameId", "GameURL", "ChapterURL", "CurrentPosition", "ECOUrl", "Link",
];

function moves_changed(root) {					// Fork: whether the game is no longer the one that was loaded. Never for one begun here.
	return typeof root.loaded_line === "string" && root.loaded_line !== GameLine(root);
}

function tag_typed(root, name) {				// Fork: whether the user has typed that tag, or emptied it, in the box of File > Game information...
	return Boolean(root.typed_tags && root.typed_tags.includes(name));
}

function tag_outdated(root, name) {				// Fork: whether that tag is one of the above, and that of other moves. One that the user has typed stays.
	return PGN_TAGS_OF_THE_MOVES.includes(name) && moves_changed(root) && !tag_typed(root, name);
}

function pgn_result(root, tag = root.tags.Result) {

	// Let's set the Result tag if possible...
	//
	// Fork: that of the PGN only. The game keeps its own, or the result of a checkmate would stay after the moves have changed.
	// The moves that follow a resignation do not count (see GameNodes()).

	let main_line_end = GameNodes(root).pop();
	let terminal_reason = main_line_end.terminal_reason();
	let result = tag;

	if (terminal_reason === "") {
		// Pass - leave it unchanged since we know nothing
	} else if (terminal_reason === "Checkmate") {
		result = main_line_end.board.active === "w" ? "0-1" : "1-0";
	} else if (!won_before_the_claim(root, terminal_reason, tag)) {
		result = "1/2-1/2";
	}

	return result;
}

function player_unnamed(root, colour) {			// Fork: whether "White" or "Black" is still what NewRoot() says. A name left empty is "?".
	return root.tags[colour] === colour;
}

function pgn_players(root) {

	// Fork: the players of a game against an engine, as tags of a PGN, where the game still has the names that NewRoot() gives:
	// the engine, with the strength chosen for it, and the user, if the name is known (see config.ai_player_name). Nothing for
	// any other game.

	let players = {};
	let record = hub.play_record(root);

	if (!record) {
		return players;
	}

	let [user, engine] = record.colour === "w" ? ["White", "Black"] : ["Black", "White"];

	if (player_unnamed(root, engine)) {
		let fields = LichessImportFields(root, record);
		players[engine] = fields[engine.toLowerCase()];
		players[`${engine}Elo`] = fields[`${engine.toLowerCase()}_elo`];
	}

	if (player_unnamed(root, user) && typeof config.ai_player_name === "string" && config.ai_player_name) {
		players[user] = config.ai_player_name;
	}

	return players;
}

function pgn_tags(root) {

	// Fork: the tags of the PGN, {name: value}, in plain text and in the order in which they are written. Those of the file that
	// was opened all stay, but for the ones of its first position, which make_pgn_string() writes, and for what Nibbler-NG adds
	// to the games that it loads from Lichess (see download_lichess_games()). A variant that Nibbler-NG does not play stays too.

	let tags = Object.create(null);

	for (let name of Object.keys(root.tags)) {
		if (!/^\w+$/.test(name) || ["FEN", "SetUp", "LichessImportOf", "LichessBroadcastOf"].includes(name)) {
			continue;
		}
		if (name === "Variant" && !LichessUnplayableVariant(UnsafeStringHTML(root.tags.Variant))) {
			continue;
		}
		if (tag_outdated(root, name)) {
			continue;
		}
		tags[name] = UnsafeStringHTML(name === "Result" ? pgn_result(root) : root.tags[name]);		// Undo HTML escaping.
	}

	Object.assign(tags, pgn_players(root));

	if (config.pgn_opening || root.pgn_opening) {				// root.pgn_opening: for this game alone, see game_info.apply().
		let opening = openings.find(root);
		for (let name of opening ? ["ECO", "Opening"] : []) {
			if ((!tags[name] || tags[name] === "?") && !tag_typed(root, name)) {		// What the file or the user says comes first.
				tags[name] = opening[name];
			}
		}
	}

	return tags;
}

function make_pgn_string(node) {

	let root = node.get_root();
	let start_fen = root.board.fen(true);

	if (!root.tags) {							// This should be impossible.
		root.tags = Object.create(null);
	}

	let result = pgn_result(root);

	// Convert tag object to PGN formatted strings...

	let tags = [];

	for (let [t, tag] of Object.entries(pgn_tags(root))) {
		if (tag) {
			tags.push(`[${t} "${SafeStringPGN(tag)}"]`);		// Add PGN escaping.
		}
	}

	if (start_fen !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1") {
		if (root.board.normalchess === false) {
			tags.push(`[Variant "Chess960"]`);
		}
		tags.push(`[FEN "${start_fen}"]`);
		tags.push(`[SetUp "1"]`);
	}

	let movetext = make_movetext(root, result);
	let final = tags.join("\n") + "\n\n" + movetext + "\n";
	return final;
}

function won_before_the_claim(root, terminal_reason, tag = root.tags.Result) {

	// Fork: whether the Result tag names a winner although the last position is there for the third time, or after 50 moves
	// without a capture nor a pawn move. A player has to claim these two draws: if none did, the game may have been won on time.
	// Not if the moves have changed since the game was loaded: the tag is that of another game.

	if (moves_changed(root)) {
		return false;
	}

	return ["Triple Repetition", "50 Move Rule"].includes(terminal_reason) && ["1-0", "0-1"].includes(tag);
}

function make_movetext(node, result) {

	let root = node.get_root();
	let ordered_nodes = get_ordered_nodes(root);

	let tokens = [];

	for (let item of ordered_nodes) {

		if (item === root) continue;

		// As it stands, item could be a "(" or ")" string, or an actual node...

		if (typeof item === "string") {
			tokens.push(item);
		} else {
			// PGN export format wants a Black move to have its number if it follows a variation or a comment...
			let prev = tokens.length > 0 ? tokens[tokens.length - 1] : "";
			let force_number_flag = prev === ")" || prev.endsWith("}");
			let item_token = item.token(true, force_number_flag);
			let subtokens = item_token.split(" ").filter(z => z !== "");
			for (let subtoken of subtokens) {
				tokens.push(subtoken);
			}
		}
	}

	tokens.push(standard_result(result) || "*");		// Fork: only what a reader of PGN knows. "unknown" would be read as a move.

	// Now it's all about wrapping to 80 chars...

	let lines = [];
	let line = "";

	for (let token of tokens) {
		if (line.length + token.length > 79) {
			if (line !== "") {
				lines.push(line);
			}
			line = token;
		} else {
			if (line.length > 0 && line.endsWith("(") === false && token !== ")") {
				line += " ";
			}
			line += token;
		}
	}
	if (line !== "") {
		lines.push(line);
	}

	return lines.join("\n");
}

// The following is to order the nodes into the order they would be written
// to screen or PGN. The result does contain root, which shouldn't be drawn.
//
// As a crude hack, the list also contains "(" and ")" elements to indicate
// where brackets should be drawn.

function get_ordered_nodes(node) {
	let list = [];
	__order_nodes(node, list, false);
	return list;
}

function __order_nodes(node, list, skip_self_flag) {

	// Write this node itself...

	if (!skip_self_flag) {
		list.push(node);
	}

	// Write descendents as long as there's no branching,
	// or return if we reach a node with no children.

	while (node.children.length === 1) {
		node = node.children[0];
		list.push(node);
	}

	if (node.children.length === 0) {
		return;
	}

	// So multiple child nodes exist...

	let main_child = node.children[0];
	list.push(main_child);

	for (let child of node.children.slice(1)) {
		list.push("(");
		__order_nodes(child, list, false);
		list.push(")");
	}

	__order_nodes(main_child, list, true);
}

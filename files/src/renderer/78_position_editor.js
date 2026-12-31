"use strict";

// Fork: the box of File > Set up a position...
//
// A board of its own beside a palette of the 12 pieces, and the rest of what makes a position: whose turn it is, the
// castling rights and the en passant square. The game, its tree and the board behind the box stay as they are until the
// user clicks "Use this position", which loads the position as the FEN box does. Closing the box gives it up.
//
// The box shows in #fullbox like the others, but it is built once, when it opens, and draw() then changes what must be: its
// pieces are dragged, and its FEN is typed or pasted. Its clicks come from hub.fullbox_click(), like those of the others.
//
// The first functions know nothing of the box: they say what a position allows, and what is wrong with it.

const SETUP_START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const SETUP_EMPTY_FEN = "8/8/8/8/8/8/8/8 w - - 0 1";

function PositionProblem(board) {

	// Why no game can reach the position, in a sentence that says what to change, or null if nothing does.
	//
	// LoadFEN() only refuses what the program itself cannot play. Engines are stricter: Stockfish 19 quits at once if a side
	// has more than 8 pawns, or more extra pieces (a second queen, a third rook...) than it has lost pawns, since each of
	// them is a pawn promoted. What it refuses is refused here, and nothing else.

	let names = {w: "White", b: "Black"};
	let counts = {w: Object.create(null), b: Object.create(null)};

	for (let colour of ["w", "b"]) {
		for (let c of "KQRBNP") {
			counts[colour][c] = board.find(colour === "w" ? c : c.toLowerCase()).length;
		}
	}

	if (counts.w.K === 0 && counts.b.K === 0) {
		return "Both kings are missing.";
	}

	for (let colour of ["w", "b"]) {
		if (counts[colour].K === 0) {
			return `The ${names[colour].toLowerCase()} king is missing.`;
		}
		if (counts[colour].K > 1) {
			return `${names[colour]} has ${counts[colour].K} kings.`;
		}
	}

	for (let x = 0; x < 8; x++) {
		for (let y of [0, 7]) {
			if (["P", "p"].includes(board.state[x][y])) {
				return `A pawn cannot stand on ${S(x, y)}: move it or remove it.`;
			}
		}
	}

	for (let colour of ["w", "b"]) {

		let n = counts[colour];

		if (n.P > 8) {
			return `${names[colour]} has ${n.P} pawns: remove ${n.P === 9 ? "a pawn" : `${n.P - 8} pawns`}.`;
		}

		let extra = 0;
		let list = [];

		for (let [c, name, usual] of [["Q", "queens", 1], ["R", "rooks", 2], ["B", "bishops", 2], ["N", "knights", 2]]) {
			if (n[c] > usual) {
				extra += n[c] - usual;
				list.push(`${n[c]} ${name}`);
			}
		}

		let excess = extra - (8 - n.P);

		if (excess > 0) {
			let what = n.P >= excess ? "pawn" : "piece";
			return `${names[colour]} has ${list.join(", ")} and ${n.P || "no"} pawn${n.P === 1 ? "" : "s"}. An extra piece can only be a ` +
				`promoted pawn: remove ${excess === 1 ? `a ${what}` : `${excess} ${what}s`}.`;
		}
	}

	let wk = board.find("K")[0];
	let bk = board.find("k")[0];

	if (Math.abs(wk.x - bk.x) <= 1 && Math.abs(wk.y - bk.y) <= 1) {
		return "The two kings cannot stand side by side.";
	}

	let other = board.active === "w" ? "b" : "w";

	if (board.attacked(other === "w" ? wk : bk, other)) {
		return `${names[other]} is in check, so it is ${names[other]}'s turn to move.`;
	}

	if (board.halfmove < 0 || board.halfmove > 32767 || board.fullmove < 0 || board.fullmove > 100000) {
		return "The move counters of this FEN are out of range.";
	}

	return null;
}

function PositionPlayProblem(board) {

	// Why no game against an engine can start from the position, though it can be reached, or null if one can. A game that is
	// over there has nothing left to play (see node.terminal_reason()). And as long as a puzzle is not over, no engine runs on
	// its position (see hub.set_behaviour()).

	let over = board.no_moves() ? (board.king_in_check() ? "Checkmate" : "Stalemate") :
		board.insufficient_material() ? "Insufficient Material" : board.halfmove >= 100 ? "50 Move Rule" : null;

	if (over) {
		return `The game is over in this position: ${over}.`;
	}

	let puzzle = hub.lichess_daily_solution;

	if (puzzle && !puzzle.over && puzzle.key === board.fen(false, true)) {
		return "Solve the puzzle first, or show its solution.";
	}

	return null;
}

function PossibleCastling(board) {

	// The castling rights that the position can have, as in position.castling: the file of each rook, A to H for White, a to
	// h for Black. This is for usual chess: in Chess960, a king and a rook may stand anywhere without any such right.

	let ret = "";

	if (board.state[4][7] === "K") {
		if (board.state[0][7] === "R") ret += "A";
		if (board.state[7][7] === "R") ret += "H";
	}

	if (board.state[4][0] === "k") {
		if (board.state[0][0] === "r") ret += "a";
		if (board.state[7][0] === "r") ret += "h";
	}

	return ret;
}

function PossibleCastling960(board, base) {

	// The same for a Chess960 position made from another one: the rights of that one, as long as the king and the rook stay
	// where they were. A FEN may give more of them than there can be, and Stockfish quits at the fifth: on each side of a
	// king, only the rook farthest from it keeps its own.

	let ret = "";

	for (let [king, y, files] of [["K", 7, "ABCDEFGH"], ["k", 0, "abcdefgh"]]) {

		let point = base.find(king, 1, y, 6, y)[0];		// Never in a corner, since it starts between its rooks.

		if (!point || board.piece(point) !== king) {
			continue;
		}

		let has_right = x => base.castling.includes(files[x]) && board.state[x][y] === base.state[x][y];

		let left = [0, 1, 2, 3, 4, 5].find(x => x < point.x && has_right(x));
		let right = [7, 6, 5, 4, 3, 2].find(x => x > point.x && has_right(x));

		if (left !== undefined) ret += files[left];
		if (right !== undefined) ret += files[right];
	}

	return ret;
}

function PossibleEnPassant(board) {			// The squares where a pawn may be taken en passant, given whose turn it is.

	let ret = [];

	let y = board.active === "w" ? 2 : 5;				// The rank of the square, then the one that the pawn left.
	let from_y = board.active === "w" ? 1 : 6;

	for (let x = 0; x < 8; x++) {
		if (board.state[x][from_y] === "" && EnPassantSquare(board, S(x, y))) {
			ret.push(Point(x, y));
		}
	}

	return ret;
}

// ---------------------------------------------------------------------------------------------------------------------
// The box...

const position_editor = {

	board: null,				// The position in the box, which may be impossible.
	origin: null,				// The one displayed when the box opened, for "As it was".
	base: null,					// The last one set as a whole: that one, the start position, a FEN typed...
	castling: "",				// The rights the user wants. The position has those of them that it can have.
	possible_castling: "",		// And those are taken from these.
	enpassant: null,			// The same for the en passant square.
	possible_enpassant: [],
	flip: false,				// The box has its own orientation, which becomes that of the main board with the position.
	chosen: "",					// The piece of the palette that a click on a square places.
	from: null,					// Without one: the square of the piece that the next click moves.
	press: null,				// What the left button is held on, and the floating piece once this is a drag.
	bad_fen: false,				// The FEN as typed cannot be read.
	background: "",				// The squares: those of the main board.

	showing: function() {
		return fullbox.style.display === "block" && document.getElementById("setup_board") !== null;
	},

	open: function() {

		this.origin = hub.tree.node.board;
		this.flip = config.flip ? true : false;
		this.chosen = "";
		this.bad_fen = false;
		this.cancel_press();

		let palette = "";

		for (let row of ["KQRBNP", "kqrbnp"]) {
			palette += "<tr>";
			for (let c of row) {
				palette += `<td id="setup_piece_${c}"></td>`;
			}
			palette += "</tr>";
		}

		fullbox_content.innerHTML =
			`<div id="setup_box">` +
				`<table id="setup_board">${("<tr>" + "<td></td>".repeat(8) + "</tr>").repeat(8)}</table>` +
				`<div id="setup_column">` +
					`<div class="infoline green">Set up a position</div>` +
					`<table id="setup_palette">${palette}</table>` +
					`<div class="infoline gray">Click a piece, then each square where it goes. The same click again, or a right click, ` +
					`empties a square. Or drag: from here to the board, from square to square, or off the board to remove a piece.</div>` +
					`<div class="infoline">Board: <span id="setup_start" class="nobr blue">Start position</span> | ` +
					`<span id="setup_empty" class="blue">Empty</span> | <span id="setup_origin" class="nobr blue">As it was</span> | ` +
					`<span id="setup_flip" class="blue">Flip</span></div>` +
					`<div id="setup_active" class="infoline"></div>` +
					`<div id="setup_castling" class="infoline"></div>` +
					`<div id="setup_enpassant" class="infoline"></div>` +
					`<div class="infoline"><input id="setup_fen" type="text" spellcheck="false"></div>` +
					`<div id="setup_message" class="infoline"></div>` +
					`<div class="infoline"><span id="setup_use" class="nobr">Use this position</span> | <span id="setup_play" class="nobr">Play it against an engine</span> | ` +
					`<span id="setup_cancel" class="red">Cancel</span></div>` +
				`</div>` +
			`</div>`;

		let input = document.getElementById("setup_fen");

		input.addEventListener("input", () => {
			this.read_fen(input.value);
		});

		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter") {
				this.use();
			}
		});

		hub.show_fullbox();
		this.set_position(this.origin);
	},

	set_position: function(board) {						// The box now shows this position, a copy of it.
		this.base = board;
		this.board = board.copy();
		this.castling = board.castling;
		this.enpassant = board.enpassant;
		this.from = null;
		this.changed();
	},

	// The box changes the position through these...

	put: function(square, piece) {						// piece "" empties the square.

		if (this.board.piece(square) === piece) {
			return;
		}

		if (piece === "K" || piece === "k") {			// A side has one king: the other one of its colour leaves.
			for (let other of this.board.find(piece)) {
				this.board.state[other.x][other.y] = "";
			}
		}

		this.board.state[square.x][square.y] = piece;
		this.changed();
	},

	move: function(from, to) {
		let piece = this.board.piece(from);
		if (from !== to && piece !== "") {
			this.board.state[from.x][from.y] = "";
			this.board.state[to.x][to.y] = "";			// What was there is taken, even the same piece.
			this.put(to, piece);
		}
	},

	changed: function() {

		let board = this.board;
		let base = this.base;

		// Of the castling rights and of the en passant square wanted, keeps what the position can have. The others are not
		// forgotten: they come back if the king, the rook or the pawn does.

		this.possible_castling = base.normalchess ? PossibleCastling(board) : PossibleCastling960(board, base);

		board.castling = this.possible_castling.split("").filter(c => this.castling.includes(c)).join("");
		board.normalchess = base.normalchess || board.castling === "";

		this.possible_enpassant = PossibleEnPassant(board);
		board.enpassant = this.possible_enpassant.includes(this.enpassant) ? this.enpassant : null;

		// The moves counted for the 50-move rule were those of another position, unless nothing has changed.

		board.halfmove = board.fen(true, true) === base.fen(true, true) ? base.halfmove : 0;

		this.draw();
	},

	read_fen: function(s) {								// Typed or pasted: shown as soon as it can be read, even if impossible.
		let board = null;
		try {
			board = ReadFEN(s.trim());
		} catch (err) {
			// See below.
		}
		this.bad_fen = board === null;					// The box then still shows the last position read.
		if (board) {
			this.set_position(board);
		} else {
			this.draw();
		}
	},

	use: function() {

		if (this.bad_fen || PositionProblem(this.board)) {
			return;
		}

		let fen = this.board.fen(true);
		let abnormal = this.board.normalchess === false;
		let flip = this.flip;

		hub.hide_fullbox();

		if (flip !== config.flip) {
			hub.toggle_flip();
			hub.draw();
		}

		if (fen !== hub.tree.node.board.fen(true)) {	// Else the position is the one displayed: the game stays, as with the FEN box.
			hub.load_fen(fen, abnormal);
		}
	},

	// Mouse...

	mousedown: function(event) {						// Called by hub.fullbox_click(). Returns whether the click was for this box.

		if (!this.showing()) {
			return false;
		}

		let input = document.getElementById("setup_fen");

		if (event.target === input) {
			return true;
		}

		event.preventDefault();							// No drag of the browser's own, and no text selection.

		if (this.bad_fen && (EventPathString(event, "setup_use") !== null || EventPathString(event, "setup_play") !== null)) {
			return true;								// The FEN typed is not that of the position shown.
		}

		input.blur();									// A FEN being typed is over: the line shows that of the position again.
		this.bad_fen = false;

		let square = Point(EventPathString(event, "setup_square_") || "");
		let piece = EventPathString(event, "setup_piece_") || "";

		if (event.button === 2 && square) {
			this.from = null;
			this.put(square, "");
			return true;
		}

		if (event.button === 2 && piece) {				// In the palette: no piece is chosen any more.
			this.chosen = "";
			this.draw();
			return true;
		}

		if (event.button !== 0 || this.press) {
			return true;
		}

		if (square || piece) {
			this.press = {square, piece: piece || this.board.piece(square), x: event.clientX, y: event.clientY, floating: null};
			return true;
		}

		this.option_click(event);
		return true;
	},

	mousemove: function(event) {

		if (!this.press) {
			return;
		}

		if (!this.showing() || !(event.buttons & 1)) {
			this.cancel_press();
			return;
		}

		let press = this.press;

		if (!press.floating) {

			if (press.piece === "" || Math.hypot(event.clientX - press.x, event.clientY - press.y) < 5) {
				return;									// Still a click (as in drag_handler).
			}

			let size = this.square_size();

			press.half = size / 2;
			press.floating = document.createElement("div");
			press.floating.id = "setup_floating";
			press.floating.style.width = press.floating.style.height = `${size}px`;
			press.floating.style.backgroundImage = images[press.piece].string_for_bg_style;
			document.body.appendChild(press.floating);

			this.from = null;
			this.draw();
		}

		press.floating.style.left = `${event.clientX - press.half}px`;
		press.floating.style.top = `${event.clientY - press.half}px`;
	},

	mouseup: function(event) {

		if (!this.press || event.button !== 0) {
			return;
		}

		let press = this.press;
		this.cancel_press();

		if (!this.showing()) {
			return;
		}

		let e = document.elementFromPoint(event.clientX, event.clientY);
		let target = (e && e.id.startsWith("setup_square_")) ? Point(e.id.slice(13)) : null;

		if (press.floating) {							// A drag: to a square, or off the board, which removes a piece that was on it.
			if (target && press.square) {
				this.move(press.square, target);
			} else if (target) {
				this.put(target, press.piece);
			} else if (press.square) {
				this.put(press.square, "");
			}
			return;
		}

		if (!press.square) {							// A click in the palette: that piece, even if it was the one already.
			this.chosen = press.piece;
			this.from = null;
			this.draw();
			return;
		}

		this.square_click(press.square);
	},

	square_click: function(square) {

		if (this.chosen) {
			this.put(square, this.board.piece(square) === this.chosen ? "" : this.chosen);
			return;
		}

		let from = this.from;							// Without a chosen piece, two clicks move one, as on the main board.
		this.from = null;

		if (from) {
			this.move(from, square);
		} else if (this.board.piece(square)) {
			this.from = square;
		}

		this.draw();
	},

	cancel_press: function() {
		if (this.press && this.press.floating) {
			this.press.floating.remove();
		}
		this.press = null;
	},

	option_click: function(event) {

		if (EventPathString(event, "setup_use") !== null) {
			this.use();
			return;
		}

		if (EventPathString(event, "setup_play") !== null) {
			if (!PositionProblem(this.board) && !PositionPlayProblem(this.board)) {
				this.use();
				hub.show_play_box(true);
			}
			return;
		}

		if (EventPathString(event, "setup_cancel") !== null) {
			hub.hide_fullbox();
			return;
		}

		if (EventPathString(event, "setup_start") !== null) {
			this.set_position(LoadFEN(SETUP_START_FEN));
			return;
		}

		if (EventPathString(event, "setup_empty") !== null) {
			this.set_position(ReadFEN(SETUP_EMPTY_FEN));
			return;
		}

		if (EventPathString(event, "setup_origin") !== null) {
			this.set_position(this.origin);
			return;
		}

		if (EventPathString(event, "setup_flip") !== null) {
			this.toggle_flip();
			return;
		}

		let s = EventPathString(event, "setup_active_");

		if (s !== null) {
			this.board.active = s;
			this.changed();
			return;
		}

		s = EventPathString(event, "setup_castling_");

		if (s !== null) {
			this.castling = this.castling.includes(s) ? ReplaceAll(this.castling, s, "") : this.castling + s;
			this.changed();
			return;
		}

		s = EventPathString(event, "setup_enpassant_");

		if (s !== null) {
			this.enpassant = Point(s);					// null for "none"
			this.changed();
			return;
		}
	},

	toggle_flip: function() {
		this.flip = !this.flip;
		this.draw();
	},

	// Drawing...

	square_size: function() {

		// That of the main board, unless the window is too small for it: the board is then as high as the window allows, and
		// leaves nearly half of its width to the column beside it.

		let em = config.info_font_size;

		return Math.max(16, Math.floor(Math.min(config.square_size, (window.innerHeight - 2 * em) / 8, (window.innerWidth * 0.55 - em) / 8)));
	},

	draw: function() {

		// Called after each change, and by hub.draw(), many times a minute, for what changes behind the box: the size of the
		// window, the pieces, the background... Only touches what must be.

		if (!this.showing()) {
			this.cancel_press();
			return;
		}

		let table = document.getElementById("setup_board");
		let palette = document.getElementById("setup_palette");
		let input = document.getElementById("setup_fen");

		let set = (element, key, value) => {
			if (element.style[key] !== value) {
				element.style[key] = value;
			}
		};

		let size = this.square_size();
		let column = window.innerWidth - 8 * size - 3.5 * config.info_font_size;
		let small = Math.max(16, Math.min(size, Math.floor(column / 6) - 2));

		table.classList.toggle("coordinates", config.coordinates ? true : false);
		set(table, "width", `${8 * size}px`);
		set(table, "height", `${8 * size}px`);

		if (this.background !== boardsquares.style.backgroundImage || !table.style.backgroundImage) {
			this.background = boardsquares.style.backgroundImage;
			table.style.backgroundImage = this.background;
		}

		let hidden = (this.press && this.press.floating) ? this.press.square : null;

		for (let n = 0; n < 64; n++) {

			let td = table.rows[Math.floor(n / 8)].cells[n % 8];
			let point = this.flip ? Point(7 - n % 8, 7 - Math.floor(n / 8)) : Point(n % 8, Math.floor(n / 8));
			let id = `setup_square_${point.s}`;
			let piece = this.board.piece(point);

			if (td.id !== id) {
				td.id = id;
				td.dataset.file = point.s[0];
				td.dataset.rank = point.s[1];
			}

			set(td, "width", `${size}px`);
			set(td, "height", `${size}px`);
			set(td, "opacity", point === hidden ? "0.35" : "");
			set(td, "backgroundColor", point === this.from ? config.active_square : "");
			this.set_piece(td, piece);
		}

		for (let row of palette.rows) {
			for (let td of row.cells) {
				let piece = td.id.slice(12);
				set(td, "width", `${small}px`);
				set(td, "height", `${small}px`);
				set(td, "backgroundColor", piece === this.chosen ? config.active_square : "");
				this.set_piece(td, piece);
			}
		}

		this.set_html("setup_active", this.active_html());
		this.set_html("setup_castling", this.castling_html());
		this.set_html("setup_enpassant", this.enpassant_html());

		if (document.activeElement !== input && input.value !== this.board.fen(true)) {
			input.value = this.board.fen(true);
		}

		let problem = this.bad_fen ? "This FEN cannot be read." : PositionProblem(this.board);

		let play_problem = problem ? null : PositionPlayProblem(this.board);

		this.set_html("setup_message", problem ? `<span class="red">${problem}</span>` : play_problem ? `<span class="yellow">${play_problem}</span>` :
			`<span class="green">This position can be played.</span>`);
		document.getElementById("setup_use").className = problem ? "nobr gray" : "nobr blue";
		document.getElementById("setup_play").className = problem || play_problem ? "nobr gray" : "nobr blue";
	},

	set_piece: function(td, piece) {
		let url = piece ? images[piece].string_for_bg_style : "none";
		if (td.dataset.image !== url) {
			td.dataset.image = url;
			td.style.backgroundImage = url;
		}
	},

	set_html: function(id, html) {
		let element = document.getElementById(id);
		if (element.dataset.html !== html) {
			element.dataset.html = html;
			element.innerHTML = html;
		}
	},

	choice: function(id, label, chosen) {				// As in the other boxes: the choice taken is between brackets.
		return `<span id="${id}" class="nobr ${chosen ? "green" : "blue"}">${chosen ? `[${label}]` : label}</span>`;
	},

	active_html: function() {
		return `To move: ${this.choice("setup_active_w", "White", this.board.active === "w")} | ` +
			   `${this.choice("setup_active_b", "Black", this.board.active === "b")}`;
	},

	castling_html: function() {

		let sides = [];

		for (let colour of ["w", "b"]) {
			let king = this.board.find(colour === "w" ? "K" : "k")[0];
			let choices = [];
			for (let c of this.possible_castling) {
				if ((c === c.toUpperCase()) === (colour === "w")) {
					let label = "abcdefgh".indexOf(c.toLowerCase()) > king.x ? "O-O" : "O-O-O";
					choices.unshift(this.choice(`setup_castling_${c}`, label, this.board.castling.includes(c)));
				}
			}
			if (choices.length > 0) {
				sides.push(`${colour === "w" ? "White" : "Black"} ${choices.join(" | ")}`);
			}
		}

		return `Castling: ${sides.length > 0 ? sides.join("   ") : `<span class="gray">none is possible with these kings and rooks</span>`}`;
	},

	enpassant_html: function() {

		if (this.possible_enpassant.length === 0) {
			return `En passant: <span class="gray">none is possible with these pawns</span>`;
		}

		let choices = [this.choice("setup_enpassant_-", "none", this.board.enpassant === null)];

		for (let point of this.possible_enpassant) {
			choices.push(this.choice(`setup_enpassant_${point.s}`, point.s, this.board.enpassant === point));
		}

		return `En passant: ${choices.join(" | ")}`;
	},
};

window.addEventListener("mousemove", (event) => {
	position_editor.mousemove(event);
});

window.addEventListener("mouseup", (event) => {
	position_editor.mouseup(event);
});

window.addEventListener("blur", () => {
	position_editor.cancel_press();
});

"use strict";

// Fork: the name and the ECO code of the opening of a game, for the saved PGN (File > PGN saved statistics > Opening and ECO code)
// and for the box of File > Game information...
//
// The names are those of Lichess, in src/openings (see its README.md): each one comes with the moves that lead to it. What has a
// name is the position, whatever the order of these moves. So the opening of a game is the name of the last of its positions that
// has one, as on Lichess.

const openings = {

	names: null,				// The positions that have a name, {ECO, Opening} by key. Read from the files when they are first needed.

	key: function(board) {		// Two positions are the same even if only one comes after a pawn that no pawn can take en passant.
		let fields = board.fen(false, true).split(" ");
		if (!board.has_legal_ep_capture()) {
			fields[3] = "-";
		}
		return fields.join(" ");
	},

	load: function() {

		this.names = new Map();

		let boards = new Map();			// By the moves that lead there: most lines begin as others do.
		boards.set("", LoadFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"));

		for (let letter of ["a", "b", "c", "d", "e"]) {

			let lines = fs.readFileSync(path.join(__dirname, "openings", `${letter}.tsv`), "utf8").split("\n").slice(1);

			for (let line of lines) {

				let [eco, name, pgn] = line.trim().split("\t");

				if (!pgn) {
					continue;			// The end of the file.
				}

				let moves = "";

				for (let s of pgn.split(" ").filter(s => !s.endsWith("."))) {			// Without the numbers.
					let board = boards.get(moves);
					moves += s + " ";
					if (!boards.has(moves)) {
						boards.set(moves, board.move(board.parse_pgn(s)[0]));
					}
				}

				this.names.set(this.key(boards.get(moves)), {ECO: eco, Opening: name});
			}
		}
	},

	find: function(root) {				// {ECO, Opening}, or null if the game has no opening that has a name.

		if (GameHasSetup(root)) {
			return null;
		}

		if (!this.names) {
			try {
				this.load();
			} catch (err) {
				console.log(err);		// The game must be saved all the same.
			}
		}

		for (let node of GameNodes(root).reverse()) {
			let found = this.names.get(this.key(node.board));
			if (found) {
				return found;
			}
		}

		return null;
	},
};

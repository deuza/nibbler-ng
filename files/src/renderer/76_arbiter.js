"use strict";

// Fork: Play > Show evaluation during the game.
//
// A game against an engine hides the evaluations: those of the engine that plays would help its opponent and, at a limited
// strength, are often wrong. Once this option is ticked, another engine evaluates the game beside it: Stockfish, at full strength,
// 0.3 seconds for each position. It is the arbiter, and never plays a move.
//
// Its evaluations go into the tree as those of any analysis do, in place of what the engine that plays finds (see
// handle_info_line() in 90_engine.js). So the bar and the graph show them during the game, and the saved PGN and Play > AI game
// analysis... have them after it. The infobox, where the lines of the engine stay hidden, says which moves were weak, and when
// the game left the opening book.

const ARBITER_MOVETIME = 300;			// In ms.

const arbiter = {

	exe: null,							// Its process, which only runs during a game.
	gone: null,							// The game (its root) during which Stockfish was not found, or has quit: it is not tried again in that one.
	node: null,							// The position that it evaluates now.
	line: [],							// The positions of the game, up to the one on the board. Kept after the game, until something else starts.
	drawn: "",							// What the infobox shows was made from this, which is used to skip redraws.

	active: function() {				// Whether the game on the board is one that it evaluates.
		return config.play_evaluation && this.gone !== hub.tree.root && hub.play_game_running();
	},

	filepath: function() {				// The Stockfish that comes with Nibbler-NG or from Homebrew, else one that the user has chosen once.
		let filepaths = bundled_engines.list().map(o => o.filepath).concat(Object.keys(engineconfig));
		return filepaths.find(s => path.basename(s).toLowerCase().startsWith("stockfish") && fs.existsSync(s));
	},

	spin: function() {					// Called by hub.spin(), and when a position is done.

		if (!config.play_evaluation) {
			this.gone = null;
		}

		// Once the game is over, or halted, what is left of it is done too, unless an analysis starts. A game that ends on the
		// board may keep its behaviour there, as no search can start in such a position.

		if (this.active()) {
			this.line = hub.tree.node.node_history();
		} else if (!config.play_evaluation || (config.behaviour !== "halt" && !hub.tree.node.terminal_reason())) {
			this.forget();
		}

		if (this.node) {
			return;
		}

		// The position on the board comes first, then the one before it, and so on.

		let waits = node => !node.destroyed && node.table.arbitrated === null && !node.terminal_reason();

		this.node = Array.from(this.line).reverse().find(waits) || null;

		if (this.node) {
			this.go();
		} else if (!this.active()) {
			this.quit();
		}
	},

	go: function() {

		if (!this.exe) {
			this.start();
		}

		if (!this.exe) {
			this.stopped();
			return;
		}

		let moves = this.node.history();

		this.send(`position fen ${this.node.get_root().board.fen(false)}${moves.length > 0 ? " moves " + moves.join(" ") : ""}`);
		this.send(`go movetime ${ARBITER_MOVETIME}`);

		hub.info_handler.engine_cycle++;				// As for any search: what comes later counts more.
		hub.info_handler.engine_subcycle++;
	},

	start: function() {

		let filepath = this.filepath();

		if (!filepath) {
			return;
		}

		let exe;

		try {
			exe = child_process.spawn(filepath, [], {cwd: path.dirname(filepath)});
		} catch (err) {
			console.log(err);
			return;
		}

		let stopped = () => {
			if (this.exe === exe) {						// Else it was told to quit.
				this.stopped();
			}
		};

		exe.once("error", stopped);
		exe.once("exit", stopped);
		exe.stdin.on("error", stopped);
		exe.stderr.resume();							// Not read, so that it never fills up.

		readline.createInterface({input: exe.stdout}).on("line", (line) => {
			if (this.exe === exe) {
				this.receive(line);
			}
		});

		this.exe = exe;
		this.send("uci");
		this.send("setoption name UCI_Chess960 value true");		// The format of the tree, whatever the game.
		this.send("setoption name UCI_ShowWDL value true");
	},

	stopped: function() {				// There is no Stockfish, or it has quit by itself.
		this.exe = null;
		this.forget();
		this.gone = hub.tree.root;
	},

	forget: function() {
		this.line = [];
		this.quit();
	},

	quit: function() {
		if (this.exe) {
			let exe = this.exe;
			this.send("quit");
			setTimeout(() => exe.kill(), 2000);		// As in engine.shutdown().
		}
		this.exe = null;
		this.node = null;
	},

	send: function(s) {
		Log("(arbiter) --> " + s);
		this.exe.stdin.write(s + "\n");
	},

	receive: function(line) {

		if (!this.node) {
			return;
		}

		if (line.startsWith("info") && line.includes(" pv ")) {

			let ih = hub.info_handler;
			let engine_sent_q = ih.engine_sent_q;		// About the engine that plays: Lc0 sends one, Stockfish does not.

			ih.engine_sent_q = false;
			ih.receive({leelaish: false}, {node: this.node, limit: null}, line);
			ih.engine_sent_q = engine_sent_q;
		}

		if (line.startsWith("bestmove")) {
			if (!this.node.destroyed) {					// Else the game was replaced meanwhile, or the move deleted.
				this.node.table.arbitrated = AiAnalysisEval(this.node) || false;
			}
			this.node = null;
			this.spin();
		}
	},

	draw: function() {

		// Called by hub.draw_infobox(). Returns whether the infobox is for the evaluation of the game: it is while the game is
		// played, then on the position where it ended, until something else starts.

		let root = hub.tree.root;
		let node = hub.tree.node;
		let playing = config.play_evaluation && hub.play_game_running();
		let ended = this.line[0] === root && (node.terminal_reason() || node === root.resigned_node);

		if ((!playing && !ended) || hub.info_handler.displaying_error_log()) {
			return false;
		}

		let nodes = node.node_history();
		let key = [node.id, node.table.version, nodes.filter(z => z.table.arbitrated).length, hub.book ? 1 : 0, this.gone ? 1 : 0].join(" ");

		if (document.getElementById("arbiter")) {
			if (key === this.drawn || (this.active() && !AiAnalysisEval(node))) {		// What it says stays until there is something new to say.
				return true;
			}
		}

		infobox.innerHTML = `<div id="arbiter">${this.text(nodes)}</div>`;
		this.drawn = key;
		hub.info_handler.must_draw_infobox();			// Once its turn comes again.
		hub.info_handler.info_clickers = [];			// Nor does Tree > Play engine choice play one of the lines that it showed.

		return true;
	},

	text: function(nodes) {

		if (this.gone === nodes[0]) {
			return `<div class="infoline yellow">No evaluation: Stockfish was not found, or has quit.</div>`;
		}

		let node = nodes[nodes.length - 1];
		let evaluation = z => z.terminal_reason() ? AiAnalysisEval(z) : z.table.arbitrated;
		let divs = [];

		if (!node.terminal_reason()) {
			divs.push(`<div class="infoline">Evaluation for White: <span class="blue">${AiAnalysisFigure(evaluation(node) || AiAnalysisEval(node))}</span></div>`);
		}

		if (hub.book && nodes.length > 1 && !GameHasSetup(nodes[0])) {
			divs.push(`<div class="infoline">${this.book_text(nodes)}</div>`);
		}

		// The weak moves, the last one first, by the scale of the AI analysis.

		for (let i = nodes.length - 1; i > 0; i--) {

			let before = evaluation(nodes[i - 1]);
			let after = evaluation(nodes[i]);
			let board = nodes[i - 1].board;
			let move = nodes[i].move;

			if (!before || !after || before.over || before.pv[0] === move) {
				continue;
			}

			let loss = AiAnalysisScore(before, board.active) - AiAnalysisScore(after, board.active);
			let weak = AI_ANALYSIS_THRESHOLDS.find(([threshold]) => loss >= threshold);

			if (weak) {
				let colour = {blunder: "red", mistake: "yellow"}[weak[1]] || "";
				divs.push(`<div class="infoline">${AiAnalysisMoveLabel(board, move)}: <span class="${colour}">${weak[1]}</span>` +
					` <span class="gray">(${AiAnalysisFigure(before)} to ${AiAnalysisFigure(after)})</span></div>`);
			}
		}

		return divs.join("");
	},

	book_text: function(nodes) {

		for (let i = 1; i < nodes.length; i++) {
			let board = nodes[i - 1].board;
			let moves = BookProbe(KeyFromBoard(board), hub.book);
			if (!Array.isArray(moves) || !moves.some(o => o.move === nodes[i].move)) {
				return `Out of the opening book: ${AiAnalysisMoveLabel(board, nodes[i].move)}`;
			}
		}

		return "In the opening book";
	},
};

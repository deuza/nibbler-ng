"use strict";

// Fork: the prompt of Play > AI game analysis... (see the box and the run in 95_hub.js).
//
// A finished game, the evaluations that the engine left in the tree for each position of its main line, and what the
// user said in the box, become a prompt ready to paste into any AI chat: the instructions of prompts/ai_analysis.txt,
// then the game in PGN, then a table of the engine's figures and of facts computed from them (weak moves, whether the
// reply punished them, the opening book, castlings, the decisive moment). An AI tends to invent what it is not given, so
// that the more facts are computed here, the fewer it makes up.
//
// Nothing here talks to the engine, to Lichess or to the screen: the functions read the tree and return text.

const AI_ANALYSIS_TEMPLATE = path.join(__dirname, "prompts", "ai_analysis.txt");

const AI_ANALYSIS_THRESHOLDS = [			// Points of expected score (0 to 100) lost by a move, against the engine's choice.
	[25, "blunder"],						// About 2 pawns near equality.
	[14, "mistake"],						// About 1 pawn.
	[7, "inaccuracy"],						// About half a pawn.
];

const AI_ANALYSIS_TAGS = ["Event", "Site", "Date", "Round", "White", "Black", "Result", "WhiteElo", "BlackElo", "TimeControl", "Termination", "ECO", "Opening"];

function AiAnalysisMainLine(root) {			// The nodes of the main line, root first. If the user resigned there, it stops there.
	let nodes = [root];
	let node = root;
	while (node.children.length > 0 && node !== root.resigned_node) {
		node = node.children[0];
		nodes.push(node);
	}
	return nodes;
}

function AiAnalysisResult(root) {

	// The result of the main line: a checkmate or a draw on the board, else the Result tag of the root (a resignation,
	// a loss on time, a game loaded from a PGN). "*" if the game is not over.

	let end = AiAnalysisMainLine(root).pop();
	let reason = end.terminal_reason();

	if (reason === "Checkmate") {
		return end.board.active === "w" ? "0-1" : "1-0";
	}

	if (reason && !won_before_the_claim(root, reason)) {
		return "1/2-1/2";
	}

	let tag = root.tags ? root.tags.Result : undefined;

	if (tag === "1-0" || tag === "0-1" || tag === "1/2-1/2") {
		return tag;
	}

	return "*";
}

function AiAnalysisRefusal(root) {			// Why the game cannot be analysed, or null if it can.

	if (root.board.fen(true) !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1") {
		return "The AI analysis needs a game from the usual starting position. This one starts from a position set up (FEN), " +
			   "as a puzzle or a Chess960 game does.";
	}

	if (root.children.length === 0) {
		return "There is no game to analyse: the main line has no move.";
	}

	if (AiAnalysisResult(root) === "*") {
		return "The game is not over. The AI analysis needs a finished game: a checkmate, a draw, a resignation, " +
			   "or a result written in its PGN.";
	}

	return null;
}

function AiAnalysisEval(node) {

	// What the tree knows about a position of the main line, or null if it was not evaluated:
	//
	//		{over: "checkmate", winner: "w" or "b"}				the game ended there by checkmate
	//		{over: "Stalemate" or another draw, cp: 0, mate: 0}	the game ended there by a draw
	//		{cp, mate, pv, nodes}								an evaluation, from White's point of view: cp in centipawns,
	//															mate in moves (0 if none), pv the engine's line (UCI moves,
	//															empty if the evaluation was read from a PGN, [%eval])
	//
	// The evaluation is the one that File > Save this game... would write as [%eval], and that the graph shows (see get_pgn_eval()).

	let reason = node.terminal_reason();

	if (reason === "Checkmate") {
		return {over: "checkmate", winner: node.board.active === "w" ? "b" : "w"};
	}

	// The two draws that a player has to claim did not end a game that went on, or that has a winner. The engine never evaluates
	// such a position (see node.terminal_reason()), but its PGN may do so.

	let unclaimed = ["Triple Repetition", "50 Move Rule"].includes(reason) &&
					(node.children.length > 0 || won_before_the_claim(node.get_root(), reason));

	if (reason && !unclaimed) {
		return {over: reason, cp: 0, mate: 0};
	}

	let table = node.table;
	let s = table.get_pgn_eval();

	if (typeof s !== "string") {
		return null;
	}

	let ret = {cp: 0, mate: 0, pv: [], nodes: table.nodes};

	if (s.startsWith("#")) {
		ret.mate = parseInt(s.slice(1), 10);
		if (!Number.isFinite(ret.mate) || ret.mate === 0) {
			return null;
		}
	} else {
		ret.cp = Math.round(parseFloat(s) * 100);
		if (!Number.isFinite(ret.cp)) {
			return null;
		}
	}

	let from_pgn = table.pgn_eval !== null && table.pgn_eval_version === table.version;

	if (!from_pgn) {
		let info = SortedMoveInfoFromTable(table)[0];
		if (info && Array.isArray(info.pv)) {
			ret.pv = Array.from(info.pv);
		}
	}

	return ret;
}

function AiAnalysisScore(e, colour) {		// Expected score of that colour, 0 to 100, as QfromPawns() has it.

	if (e.over === "checkmate") {
		return e.winner === colour ? 100 : 0;
	}

	if (e.mate) {
		return (e.mate > 0) === (colour === "w") ? 100 : 0;
	}

	let cp = colour === "w" ? e.cp : -e.cp;
	return 100 / (1 + Math.pow(10, -cp / 400));
}

function AiAnalysisFigure(e) {				// The evaluation as the table writes it.

	if (!e) {
		return "-";
	}

	if (e.over === "checkmate") {
		return "mate";
	}

	if (e.over) {
		return "draw";
	}

	if (e.mate) {
		return e.mate > 0 ? `#+${e.mate}` : `#${e.mate}`;
	}

	return (e.cp >= 0 ? "+" : "") + (e.cp / 100).toFixed(2);
}

function AiAnalysisMoveLabel(board, move) {	// "17. Qf4" or "17... Ng6"
	return `${board.next_number_string()} ${board.nice_string(move)}`;
}

function AiAnalysisVariation(board, pv) {

	// The engine's line as PGN moves, from the position before the weak move: 5 plies, or 6 if the 5th is a capture,
	// so that a line never stops in the middle of an exchange. It stops at the first move that is not legal.

	let moves = pv.slice(0, 6);
	let tokens = [];
	let b = board;

	for (let i = 0; i < moves.length; i++) {

		if (b.illegal(moves[i])) {
			break;
		}

		let nice = b.nice_string(moves[i]);

		if (i === 5 && !tokens[tokens.length - 1].includes("x")) {
			break;
		}

		if (b.active === "w") {
			tokens.push(`${b.fullmove}.`);
		} else if (i === 0) {
			tokens.push(`${b.fullmove}...`);
		}

		tokens.push(nice);
		b = b.move(moves[i]);
	}

	return tokens.join(" ");
}

function AiAnalysisMaterial(board) {		// Pieces other than kings and pawns, counted 3, 3, 5, 9, for both sides.

	let values = {N: 3, B: 3, R: 5, Q: 9, n: 3, b: 3, r: 5, q: 9};
	let total = 0;
	let queens = 0;

	for (let x = 0; x < 8; x++) {
		for (let y = 0; y < 8; y++) {
			let c = board.state[x][y];
			if (values[c]) {
				total += values[c];
			}
			if (c === "Q" || c === "q") {
				queens++;
			}
		}
	}

	return {total, queens};
}

function AiAnalysisData(root, side, book) {

	// Everything computed from the main line. side is the colour of the player ("w" or "b"), or "" if unknown. book is
	// hub.book (a Polyglot buffer or the moves of a PGN book) or null.

	let nodes = AiAnalysisMainLine(root);
	let evals = nodes.map(node => AiAnalysisEval(node));
	let result = AiAnalysisResult(root);

	let who = (colour) => {
		if (!side) {
			return colour === "w" ? "White" : "Black";
		}
		return colour === side ? "the player" : "the opponent";
	};

	let lines = [];
	let in_book = book ? true : false;
	let book_used = false;
	let castled = {};
	let queens_off = null;
	let endgame = null;

	for (let i = 0; i < nodes.length - 1; i++) {

		let before = nodes[i];
		let after = nodes[i + 1];
		let move = after.move;
		let mover = before.board.active;
		let nice = before.board.nice_string(move);

		let line = {
			label: AiAnalysisMoveLabel(before.board, move),
			mover: mover,
			figure: AiAnalysisFigure(evals[i + 1]),
			flags: [],
			extra: [],
			weak: null,
			judged: false,
		};

		// The opening book...

		if (in_book) {
			let objects = BookProbe(KeyFromBoard(before.board), book);
			objects = Array.isArray(objects) ? objects.filter(o => !before.board.illegal(o.move)) : [];
			let book_moves = objects.sort((a, b) => b.weight - a.weight).map(o => before.board.nice_string(o.move));
			if (book_moves.includes(nice)) {
				line.flags.push("book");
				book_used = true;
			} else {
				if (book_moves.length > 0) {
					line.flags.push(`out of book; the book had ${book_moves.slice(0, 3).join(", ")}`);
				} else {
					line.flags.push("out of book; the book has no move here");
				}
				in_book = false;
			}
		}

		// A weak move: the expected score that it lost, against the best move of the engine. The engine judges a move only
		// if the position before it and the position after it are both evaluated: any other move is marked "not judged",
		// since nothing says whether it is weak. So it is for every move of a game played against the engine and evaluated
		// neither meanwhile (see 76_arbiter.js) nor since, in which the engine only searched at its own turn, one position
		// out of two.

		let eb = evals[i];
		let ea = evals[i + 1];

		if (eb && ea && !eb.over) {

			line.judged = true;

			let best = eb.pv.length > 0 ? eb.pv[0] : null;
			let best_nice = best && !before.board.illegal(best) ? before.board.nice_string(best) : null;

			if (best_nice !== nice) {

				let loss = AiAnalysisScore(eb, mover) - AiAnalysisScore(ea, mover);
				let category = null;

				for (let [threshold, name] of AI_ANALYSIS_THRESHOLDS) {
					if (loss >= threshold) {
						category = name;
						break;
					}
				}

				if (category) {

					let cost;
					let sign = mover === "w" ? 1 : -1;

					if (eb.mate && (eb.mate > 0) === (mover === "w") && !(ea.over === "checkmate")) {
						cost = `missed a mate in ${Math.abs(eb.mate)}`;
					} else if (ea.mate && (ea.mate > 0) !== (mover === "w")) {
						cost = `allowed a mate in ${Math.abs(ea.mate)}`;
					} else {
						cost = `lost ${(sign * (eb.cp - ea.cp) / 100).toFixed(2)}`;
					}

					line.weak = category;
					line.flags.push(`${category} by ${who(mover)}, ${cost}`);

					if (best_nice) {
						line.extra.push(`better ( ${AiAnalysisVariation(before.board, eb.pv)} ) ${AiAnalysisFigure(eb)}`);
					}
					line.extra.push(`FEN ${before.board.fen(true)}`);
				}
			}

		} else {
			line.flags.push("not judged");
		}

		// Facts...

		if (nice.startsWith("O-O") && !castled[mover]) {
			castled[mover] = line.label;
		}

		let material = AiAnalysisMaterial(after.board);

		if (queens_off === null && material.queens === 0) {
			queens_off = line.label;
		}

		if (endgame === null && material.total <= 26) {
			endgame = line.label;
		}

		lines.push(line);
	}

	// Whether the reply punished each weak move: it did not if the reply was weak itself.

	for (let i = 0; i < lines.length; i++) {
		let line = lines[i];
		let reply = lines[i + 1];
		if (!line.weak || !reply || !evals[i + 1] || !evals[i + 2]) {
			continue;
		}
		if (reply.weak) {
			line.extra.unshift(`not punished: the reply ${reply.label} was ${reply.weak === "inaccuracy" ? "an" : "a"} ${reply.weak} too`);
		} else {
			line.extra.unshift(`punished: the reply ${reply.label} kept what this move gave away`);
		}
	}

	// From which move the winner kept a decisive advantage (2 pawns or more, or a mate) until the end. Only if the position
	// before that move is evaluated too, and was not decisive yet. In a game just played against an engine, which evaluates
	// the positions where it is to move and no other, nothing says when the advantage began.

	let decisive = null;
	let turn_unknown = false;
	let winner = result === "1-0" ? "w" : (result === "0-1" ? "b" : null);
	let last = evals[evals.length - 1];

	let last_evaluated = null;
	for (let i = evals.length - 1; i > 0; i--) {			// The first position says nothing of the game.
		if (evals[i]) {
			last_evaluated = evals[i];
			break;
		}
	}

	if (winner) {
		let k = evals.length;
		while (k > 1 && evals[k - 1] && AiAnalysisScore(evals[k - 1], winner) >= 100 / (1 + Math.pow(10, -200 / 400))) {
			k--;
		}
		if (k > 1 && !evals[k - 1]) {
			turn_unknown = true;
		} else if (k < evals.length && k >= 1) {
			decisive = lines[k - 1].label;
		}
	}

	// A result that the board does not explain: a resignation or a loss on time in a position that was not lost, a draw
	// agreed in a position that was won.

	let warning = "";

	if (last_evaluated && !(last && last.over)) {
		let fig = AiAnalysisFigure(last_evaluated);
		if (winner && AiAnalysisScore(last_evaluated, winner) < 100 / (1 + Math.pow(10, -100 / 400))) {
			warning = `the result ${result} was not reached on the board: the engine gives ${fig} in the last position it evaluated ` +
					`(resignation, time or forfeit).`;
		} else if (result === "1/2-1/2" && Math.abs(AiAnalysisScore(last_evaluated, "w") - 50) >= 100 / (1 + Math.pow(10, -300 / 400)) - 50) {
			warning = `the game was drawn off the board (agreement or time) while the engine gives ${fig} in the last position ` +
					`it evaluated.`;
		}
	}

	let facts = [];

	for (let colour of ["w", "b"]) {
		let name = colour === "w" ? "White" : "Black";
		facts.push(castled[colour] ? `${name} castled ${castled[colour]}.` : `${name} did not castle.`);
	}

	facts.push(queens_off ? `The queens left the board after ${queens_off}.` : "The queens stayed on the board.");
	facts.push(endgame ? `Endgame by the count of material from ${endgame}.` : "No endgame by the count of material.");

	if (decisive) {
		facts.push(`From ${decisive} on, the winner kept an advantage of 2 pawns or more until the end.`);
	}

	let weak_of_player = side ? lines.filter(line => line.weak && line.mover === side).map(line => `${line.label} (${line.weak})`) : [];
	let of_player = side ? lines.filter(line => line.mover === side) : [];

	return {
		nodes, evals, lines, result, facts, warning, book_used, turn_unknown,
		plies: lines.length,
		plies_evaluated: evals.slice(1).filter(e => e !== null).length,
		any_eval: evals.slice(1).some(e => e && !e.over),				// The table has no figure for the first position.
		weak_of_player,
		judged: lines.filter(line => line.judged).length,				// The moves that the engine judged, weak or not...
		player_moves: of_player.length,									// ...and those of the player, of all their moves.
		player_judged: of_player.filter(line => line.judged).length,
	};
}

function AiAnalysisTable(data, engine_line) {

	let out = [];

	out.push(engine_line);
	out.push("Evaluation after each move, in pawns, from White's point of view.");
	out.push("");
	out.push(...AiAnalysisWrap("FACTS: " + data.facts.join(" "), 79));
	out.push("");

	for (let line of data.lines) {
		let s = `${line.label.padEnd(16)} ${line.figure.padStart(6)}  ${line.flags.join("; ")}`;
		out.push(s.trimEnd());
		for (let x of line.extra) {
			out.push("    " + x);
		}
	}

	return out.join("\n");
}

function AiAnalysisPGN(root, data, names) {

	// The main line alone, without comments, evaluations or variations, as the AI is asked to copy it. names gives the
	// White and Black of the prompt, and their Elo if it is known, for a game whose tags do not name them.

	let tags = [];

	for (let t of AI_ANALYSIS_TAGS) {

		if (tag_outdated(root, t)) {
			continue;									// That of another game, as in the saved PGN.
		}

		let val = root.tags ? UnsafeStringHTML(root.tags[t]) : undefined;

		if (names[t] && (!val || val === "?" || val === t)) {
			val = names[t];
		}

		if (t === "Result") {
			val = data.result;
		}

		if (val) {
			tags.push(`[${t} "${SafeStringPGN(val)}"]`);
		}
	}

	tags.push(`[PlyCount "${data.plies}"]`);

	let tokens = [];

	for (let i = 0; i < data.nodes.length - 1; i++) {
		let board = data.nodes[i].board;
		if (board.active === "w") {
			tokens.push(`${board.fullmove}.`);
		}
		tokens.push(board.nice_string(data.nodes[i + 1].move));
	}

	tokens.push(data.result);

	return tags.join("\n") + "\n\n" + AiAnalysisWrap(tokens.join(" "), 79).join("\n");
}

function AiAnalysisWrap(s, width) {

	// Wraps one line at the spaces. A line that starts with a bullet ("- ", "1. ") or with spaces goes on under its text.

	if (s.length <= width) {
		return [s];
	}

	let m = /^(\s*)(- |\d+\. )?/.exec(s);
	let prefix = m[0];
	let indent = " ".repeat(prefix.length);
	let words = s.slice(prefix.length).split(" ").filter(w => w !== "");

	let out = [];
	let line = prefix;
	let empty = true;						// Whether the line has no word yet, its prefix aside.

	for (let w of words) {
		if (!empty && line.length + 1 + w.length > width) {
			out.push(line);
			line = indent + w;
		} else {
			line += (empty ? "" : " ") + w;
		}
		empty = false;
	}

	out.push(line);
	return out;
}

function AiAnalysisFill(template, values, conds) {

	// The markers of the template (see its first lines): {{NAME}} and the directives "#! if", "#! if not", "#! else",
	// "#! end" and "#! note". A value may hold several lines. Lines longer than 79 characters are wrapped, except
	// inside a block of code (```).

	let out = [];
	let stack = [];							// Each item: [the passage around it is kept, the condition is true]
	let active = true;

	for (let raw of template.split(/\r?\n/)) {

		if (raw.startsWith("#!")) {

			let words = raw.slice(2).trim().split(/\s+/);

			if (words[0] === "note") {
				continue;
			} else if (words[0] === "if") {
				let negate = words[1] === "not";
				let name = negate ? words[2] : words[1];
				let cond = conds[name] ? true : false;
				if (negate) {
					cond = !cond;
				}
				stack.push([active, cond]);
				active = active && cond;
			} else if (words[0] === "else") {
				if (stack.length > 0) {
					let top = stack[stack.length - 1];
					top[1] = !top[1];
					active = top[0] && top[1];
				}
			} else if (words[0] === "end") {
				if (stack.length > 0) {
					active = stack.pop()[0];
				}
			}
			continue;
		}

		if (!active) {
			continue;
		}

		let line = raw.replace(/\{\{([A-Z_]+)\}\}/g, (match, name) => {
			return values[name] !== undefined ? String(values[name]) : "";
		});

		out.push(...line.split("\n"));
	}

	let wrapped = [];
	let in_code = false;

	for (let line of out) {
		if (line.startsWith("```")) {
			in_code = !in_code;
		}
		if (in_code || line.startsWith("```")) {
			wrapped.push(line);
		} else {
			wrapped.push(...AiAnalysisWrap(line, 79));
		}
	}

	return wrapped.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function AiAnalysisQuote(s) {					// What a tag of a PGN says, for the instructions: in quotes, so that it reads as a name.
	return `"${s.replace(/[\s\0]+/g, " ").replace(/"/g, "'").trim().slice(0, 100)}"`;
}

function AiAnalysisPrompt(o) {

	// o: {root, side, name, elo, language, formal, question, opponent, opponent_engine, opponent_limited, opponent_elo, played_here,
	//     engine_line, engine_name, opening, book, template}
	// Returns {text, data}.

	let data = AiAnalysisData(o.root, o.side, o.book);
	let root = o.root;
	let tags = root.tags || {};

	let side_name = o.side === "w" ? "White" : "Black";
	let other = o.side === "w" ? "Black" : "White";

	// Who the opponent is, and the level of the player... What the tags of a PGN say comes from anyone: a rating or a time
	// control that does not look like one is left out, and a name stands in quotes.

	let is_elo = s => typeof s === "string" && /^\d{1,5}\??$/.test(s);
	let opponent = o.opponent;

	if (!opponent) {
		if (o.side) {
			let tag = UnsafeStringHTML(tags[other]);
			let elo = UnsafeStringHTML(tags[other + "Elo"]);
			opponent = tag && tag !== "?" && tag !== other ? AiAnalysisQuote(tag) : "not named";
			if (is_elo(elo)) {
				opponent += `, rated ${elo}`;
			}
		} else {
			opponent = "both sides are described in the GAME block";
		}
	}

	let level;
	let tag_elo = o.side ? UnsafeStringHTML(tags[side_name + "Elo"]) : undefined;

	if (o.elo) {
		level = `about ${o.elo} Elo, as the player says`;
	} else if (is_elo(tag_elo)) {
		level = `rated ${tag_elo} in the game's tags`;
	} else if (o.opponent_elo) {
		level = `not given; the player chose an opponent of about ${o.opponent_elo} Elo, so aim at a club player of that strength`;
	} else {
		level = "not given; judge it from the moves";
	}

	let source;
	let clock;

	if (o.played_here) {
		source = "played in Nibbler-NG against an engine, without a clock.";
		clock = "The game was played without a clock: say nothing about time.";
	} else {
		// The Site of a game begun in Nibbler-NG names it, even once saved and opened again (see NewRoot() in 51_node.js): a
		// game of Play > Play this colour, a self-play, or moves entered by hand.
		let begun_here = typeof tags.Site === "string" && tags.Site.startsWith(`${package_json.productName} `);
		source = begun_here ? "begun in Nibbler-NG, its moves played or entered on its board." :
							  "loaded into Nibbler-NG (from a PGN file, the clipboard or Lichess).";
		let tc = UnsafeStringHTML(tags.TimeControl);
		if (tc && /^[0-9*+/:]{1,40}$/.test(tc)) {
			clock = `The time control was ${tc}, but the clock times of the moves are not given: do not guess them.`;
		} else {
			clock = "The clock times are not given: do not guess them, and say nothing about time trouble.";
		}
	}

	// The opening: the name that Lichess gave, else the Opening tag of the game (Lichess writes it in its PGN).

	let opening = "";

	if (o.opening && o.opening.name) {
		opening = `${o.opening.eco ? o.opening.eco + " " : ""}${o.opening.name}, as named by the opening explorer of Lichess` +
				  (o.opening.after ? ` (reached after ${o.opening.after})` : "");
	} else if (tags.Opening && tags.Opening !== "?" && !tag_outdated(root, "Opening")) {
		let eco = tags.ECO && tags.ECO !== "?" && !tag_outdated(root, "ECO") ? UnsafeStringHTML(tags.ECO) + " " : "";
		opening = `${AiAnalysisQuote(eco + UnsafeStringHTML(tags.Opening))}, as named in the game's tags`;
	}

	// The players of a game against an engine are those of the saved PGN, unless it is analysed for the side of the engine.

	let names = o.side && !o.opponent_engine ? {} : pgn_players(root);
	if (o.side) {
		names[side_name] = o.name || "Player";
		if (o.opponent_engine) {
			names[other] = o.opponent_engine;
		}
	}

	let engine_line = o.engine_line || "Engine: the evaluations already in Nibbler-NG.";

	let values = {
		NAME: o.name || "not given",
		SIDE: side_name,
		OPPONENT: opponent,
		LEVEL: level,
		SOURCE: source,
		QUESTION: (o.question || "").replace(/"/g, "'"),
		ENGINE: o.engine_name || "the evaluations already in Nibbler-NG",
		PLIES: data.plies,
		PLIES_EVALUATED: data.plies_evaluated,
		PLAYER_WEAK_COUNT: data.weak_of_player.length === 1 ? "this one" : `these ${data.weak_of_player.length}`,
		PLAYER_WEAK_MOVES: data.weak_of_player.join(", "),
		PLAYER_MOVES: data.player_moves,
		PLAYER_JUDGED: data.player_judged,
		OPENING: opening,
		CLOCK: clock,
		RESULT_ALERT: data.warning ? data.warning.charAt(0).toUpperCase() + data.warning.slice(1) : "",
		LANGUAGE: o.language || "English",
		ADDRESS: o.formal ?
			"with the formal form of address if the language has one (vous in French, Sie in German, usted in Spanish)." :
			"with the informal form of address if the language has one (tu in French, du in German, tú in Spanish).",
		FENCE: "```",
		GAME_PGN: AiAnalysisPGN(root, data, names),
		ENGINE_TABLE: AiAnalysisTable(data, engine_line),
	};

	let conds = {
		SIDE_KNOWN: o.side ? true : false,
		ENGINE: data.any_eval,
		PARTIAL: data.plies_evaluated < data.plies,
		BOOK: data.book_used || data.lines.some(line => line.flags.some(f => f.startsWith("out of book"))),
		NO_WEAK_MOVE: data.weak_of_player.length === 0,
		UNJUDGED: data.judged < data.plies,								// Some moves are marked "not judged"...
		PLAYER_UNJUDGED: data.player_judged < data.player_moves,		// ...some of the player's among them...
		PLAYER_JUDGED: data.player_judged > 0,							// ...but not all of the player's.
		TURN_UNKNOWN: data.any_eval && data.turn_unknown,				// FACTS cannot tell the decisive moment.
		OPPONENT_LIMITED: o.opponent_limited ? true : false,			// An engine that Nibbler-NG had set to a level.
		OPENING_KNOWN: opening !== "",
		QUESTION: o.question ? true : false,
		RESULT_ALERT: data.warning !== "",
	};

	return {text: AiAnalysisFill(o.template, values, conds), data};
}

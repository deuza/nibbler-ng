"use strict";

function NewHub() {

	let hub = Object.create(null);

	hub.engine = NewEngine(hub);						// Just a dummy object with no exe. Fixed by start.js later.
	hub.tree = NewTreeHandler();
	hub.grapher = NewGrapher();
	hub.looker = NewLooker();
	hub.info_handler = NewInfoHandler();
	hub.status_handler = NewStatusHandler();

	// Various state we have to keep track of...

	hub.loaders = [];									// The loaders can have shutdown() called on them to stop ASAP.
	hub.book = null;									// Either a Polyglot buffer, or an array of {key, move, weight}.
	hub.pgndata = null;									// Object representing the loaded PGN file.
	hub.engine_choices = [];							// Made by show_fast_engine_chooser() when needed.
	hub.engine_chooser_drawn = "";						// Fork: what that box shows, for maybe_redraw_engine_chooser().
	hub.node_limit_chooser_path = null;					// Engine that show_node_limit_chooser() was last shown for.
	hub.node_limit_chooser_menu = null;					// Fork: "normal" or "special" if the menu showed it, for that limit. Else null.
	hub.node_limit_chooser_resume = null;				// Fork: and the behaviour that the box stopped, if it goes on once it is answered.
	hub.node_limit_queue = [];							// Fork: engines whose node limit box shows next, on the first start.
	hub.bundled_book_question = false;					// Fork: whether the box of the bundled book shows after those, on the first start.
	hub.shortcuts_question = null;						// Fork: [other, exe] for the box of the shortcuts (Windows), until it shows.
	hub.extra_engines = null;							// Fork: what the box of Engine > Install the extra engines... knows: {state, stage, ...}.
	hub.mate_puzzles = null;							// Fork: the same for the box of Play > Mate puzzles > Install the puzzle database...
	hub.fullbox_config_item = null;						// Name of config item currently being edited in fullbox.
	hub.fullbox_web_link = null;						// Web link which can be clicked on in the config editor.
	hub.pgn_choices_start = 0;							// Where we are in the PGN Chooser screen.
	hub.friendly_draws = New2DArray(8, 8, null);		// What pieces are drawn in boardfriends. Used to skip redraws.
	hub.enemy_draws = New2DArray(8, 8, null);			// What pieces are drawn in boardsquares. Used to skip redraws.
	hub.dirty_squares = New2DArray(8, 8, null);			// What squares have some coloured background.
	hub.active_square = null;							// Clicked square, shown in blue.
	hub.hoverdraw_div = -1;								// Which div is hovered; used by draw_infobox().
	hub.hoverdraw_depth = 0;							// How deep in the hover PV we are.
	hub.tick = 0;										// How many draw loops we've been through. Used to animate hoverdraw.
	hub.position_change_time = performance.now();		// Time of the last position change. Used for cooldown on hoverdraw.
	hub.node_to_clean = hub.tree.node;					// The next node to be cleaned up (done when exiting it).
	hub.leela_lock_node = null;							// Non-null only when in "analysis_locked" mode.
	hub.eval_bar_key = null;							// What the eval bar shows. Used to skip redraws.
	hub.lichess_busy = false;							// True while a Lichess command waits for Lichess.
	hub.lichess_waiting = "";							// Fork: what the status line says meanwhile, see lichess_start().
	hub.lichess_ban_time = null;						// When Lichess last answered 429, to a Lichess command or to an explorer. See lichess_pause().
	hub.lichess_games_type = null;						// Type of games for which the Lichess count box is shown.
	hub.lichess_daily_solution = null;					// Fork: solution of the last puzzle of the day loaded, kept apart. Or of the last mate puzzle.
	hub.looker_hold = false;							// Fork: whether without_looker() is running.
	hub.play_box_return = false;						// Fork: whether the box of Play > Play against an engine... comes back after the node limit box that shows.
	hub.play_from_board = false;						// Fork: whether the game of that box starts from the position on the board. See show_play_box().
	hub.play_box_maia = false;							// Fork: whether that box is for Maia, which an engine of the Lc0 family plays, and not for the engine itself.
	hub.play_engine_choices = [];						// Fork: the other engines listed in that box, made by draw_play_box().
	hub.engine_files = Object.create(null);				// Fork: filepath --> whether the file of a known engine exists. See check_engine_files().
	hub.engine_files_checking = false;
	hub.play_strength = null;							// Fork: strength of the engine in the game that box started: {filepath, kind, value}.
	hub.play_strength_sent = null;						// Fork: what the engine was last sent of it: {engine, kind, value}.
	hub.play_game = false;								// Fork: whether the game on the board was started by that box (see play_game_running()).
	hub.play_game_answer_time = 0;						// Fork: when its question was last answered (performance.now()), see the wheel in 99_start.js.
	hub.play_game_acked = null;							// Fork: what the main process was last told of play_game_running(). See maybe_send_ack_play_game().
	hub.take_back_acked = null;							// Fork: the same for take_back_node(), for Play > Take back move.
	hub.ai_play_record = null;							// Fork: the last game of that box, for Play > AI game analysis...: {root, colour, opponent, strength}.
	hub.ai_box = null;									// Fork: the choices of the box of Play > AI game analysis..., while it shows.
	hub.ai_answers = null;								// Fork: what that box was last answered, for the prompt.
	hub.ai_run = null;									// Fork: the evaluation of the whole game that the box started: {engine, root, limit, by_time, multipv, done}.
	hub.ai_opening = null;								// Fork: the name of the opening asked of Lichess for that prompt: {root, line, asking, promise}.
	hub.ai_last_prompt = "";							// Fork: the last prompt copied, for Copy again.

	hub.looker.add_to_queue(hub.tree.node);				// Maybe make initial call to the online API...
	Object.assign(hub, hub_props);

	// Fork: no online API while solving a puzzle, nor during a game against an engine, which hides its answers.

	hub.looker.held = () => hub.looker_hold || hub.play_game_running() || hub.lichess_daily_solving();
	hub.looker.paused = () => hub.lichess_pause() !== null;
	return hub;
}

let hub_props = {

	// ---------------------------------------------------------------------------------------------------------------------
	// Core methods wrt our main state...

	behave: function(reason) {							// reason should be "position" or "behaviour"

		// Called when position changes.
		// Called when behaviour changes.
		//
		// Each branch should do one of the following:
		//
		//		Call __go() to start a new search
		//		Call __halt() to ensure the engine isn't running
		//		Nothing, iff the correct search is already running

		if (reason !== "position" && reason !== "behaviour") {
			throw "behave(): bad call";
		}

		// Fork: a search made on the other side of Play > Play against an engine... (a move of the game at its strength, or
		// anything else at the full strength of the engine) is not the correct search, even for the same node and the same
		// limit. Forgetting it makes the branches below start another, which gives the engine the right strength (see __go()).

		if (this.engine.search_desired.node && !this.play_strength_synced()) {
			this.__halt();
		}

		switch (config.behaviour) {

		case "halt":

			this.__halt();
			break;

		case "analysis_free":

			// Note that the 2nd part of the condition is needed because changing behaviour can change what node_limit()
			// returns, therefore we might already be running a search for the right node but with the wrong limit.
			// THIS IS TRUE THROUGHOUT THIS FUNCTION.

			if (this.engine.search_desired.node !== this.tree.node || this.engine.search_desired.limit !== this.node_limit()) {
				this.__go(this.tree.node);
			}
			break;

		case "auto_analysis":
		case "back_analysis":

			if (this.tree.node.terminal_reason()) {
				this.continue_auto_analysis();				// This can get a bit recursive, do we care?
			} else if (this.engine.search_desired.node !== this.tree.node || this.engine.search_desired.limit !== this.node_limit()) {
				this.__go(this.tree.node);
			}
			break;

		case "analysis_locked":

			// Moving shouldn't trigger anything, except that re-entering the correct node changes behaviour to halt
			// iff the search is completed.

			if (reason === "position") {

				if (this.tree.node === this.leela_lock_node) {
					if (!this.engine.search_desired.node) {
						this.set_behaviour_direct("halt");
					}
				}

			} else {

				if (this.engine.search_desired.node !== this.leela_lock_node || this.engine.search_desired.limit !== this.node_limit()) {
					this.__go(this.leela_lock_node);
				}

			}
			break;

		case "self_play":
		case "play_white":
		case "play_black":

			if ((config.behaviour === "self_play") ||
				(config.behaviour === "play_white" && this.tree.node.board.active === "w") ||
				(config.behaviour === "play_black" && this.tree.node.board.active === "b")) {

				if (this.maybe_setup_book_move()) {
					this.__halt();
					break;
				}

				if (this.engine.search_desired.node !== this.tree.node || this.engine.search_desired.limit !== this.node_limit()) {
					this.__go(this.tree.node);
				}

			} else {			// Play single colour mode, wrong colour.

				this.__halt();

			}

			break;
		}
	},

	position_changed: function(new_game_flag, avoid_confusion) {

		// Called right after this.tree.node is changed, meaning we are now drawing a different position.

		// Fork: a change made by hand (avoid_confusion), such as Tree > Backward or a click in the moves, ends a game started
		// by Play > Play against an engine... The user is asked first, and if the answer is no, the game goes on from the
		// node it was at, which this.node_to_clean still is (see play_game_leave_ok()).

		if (avoid_confusion && !new_game_flag) {
			let left = this.node_to_clean;
			if (left && !this.play_game_leave_ok(left)) {
				this.tree.set_node(left);				// Nothing else has changed yet.
				return;
			}
		}

		this.escape();
		drag_handler.cancel_drag();

		this.hoverdraw_div = -1;
		this.position_change_time = performance.now();
		fenbox.value = this.tree.node.board.fen(true);

		if (new_game_flag) {
			this.node_to_clean = null;
			this.leela_lock_node = null;
			this.play_strength = null;					// Fork: the strength chosen in the box was for the game that ends here.
			this.play_game = false;						// Fork: so is the game itself.
			this.set_behaviour("halt");					// Will cause "stop" to be sent.
			if (!config.suppress_ucinewgame) {
				this.engine.send_ucinewgame();			// Must happen after "stop" is sent.
			}
			this.send_title();
			if (this.engine.ever_received_uciok && !this.engine.in_960_mode() && this.tree.node.board.normalchess === false) {
				alert(messages.c960_warning);
			}
		}

		if (this.tree.node.table.already_autopopulated === false) {
			this.tree.node.table.autopopulate(this.tree.node);
		}

		// When entering a position, clear its searchmoves, unless it's the analysis_locked node.

		if (this.leela_lock_node !== this.tree.node) {
			this.tree.node.searchmoves = [];
		}

		// Caller can tell us the change would cause user confusion for some modes...

		if (avoid_confusion) {
			if (["play_white", "play_black", "self_play", "auto_analysis", "back_analysis"].includes(config.behaviour)) {
				this.set_behaviour("halt");
			}
		}

		this.maybe_infer_info();						// Before node_exit_cleanup() so that previous ghost info is available when moving forwards.
		this.behave("position");
		this.draw();

		this.node_exit_cleanup();						// This feels like the right time to do this.
		this.node_to_clean = this.tree.node;

		this.looker.add_to_queue(this.tree.node);
		arbiter.spin();									// Fork: at once, rather than at the next turn of spin().
	},

	set_behaviour: function(s) {

		if (s !== "halt" && this.lichess_daily_solving()) {		// Fork: no engine while solving the puzzle of the day, as on Lichess.
			this.set_special_message("Solve the puzzle first, or show its solution.", "yellow", 5000);
			s = "halt";
		}

		if (!this.engine.ever_received_uciok || !this.engine.ever_received_readyok) {
			s = "halt";
		}

		if (s !== "halt" && this.engine.gone) {					// Fork
			this.set_special_message("The engine has quit. Start it again with Engine > Restart engine.", "yellow", 5000);
			s = "halt";
		}

		// Don't do anything if behaviour is already correct. But
		// "halt" always triggers a behave() call for safety reasons.

		if (s === config.behaviour) {
			switch (s) {
			case "halt":
				break;					// i.e. do NOT immediately return
			case "analysis_locked":
				if (this.leela_lock_node !== this.tree.node) {
					break;				// i.e. do NOT immediately return
				}
				return;
			case "analysis_free":
				if (!this.engine.search_desired.node) {
					break;				// i.e. do NOT immediately return
				}
				return;
			default:
				return;
			}
		}

		this.set_behaviour_direct(s);
		this.behave("behaviour");
	},

	set_behaviour_direct: function(s) {
		this.leela_lock_node = (s === "analysis_locked") ? this.tree.node : null;
		config.behaviour = s;
		if (this.ai_run && s !== "auto_analysis") {	// Fork: the evaluation for the AI analysis ends, at the end of the game or not.
			this.ai_run_end();
		}
		arbiter.spin();								// Fork: an analysis may be over before the next turn of spin().
	},

	toggle_go: function() {
		if (["analysis_free", "analysis_locked", "self_play", "auto_analysis", "back_analysis"].includes(config.behaviour)) {
			this.set_behaviour("halt");
		} else if (config.behaviour === "halt") {
			this.set_behaviour("analysis_free");
		}
	},

	play_this_colour: function() {

		if (this.tree.node.board.active === "w") {
			this.set_behaviour("play_white");
		} else {
			this.set_behaviour("play_black");
		}

		// Fork: in a game started by Play > Play against an engine... that goes on, the engine has the colour to move, at the
		// strength of the game, and the user the other one: at the user's turn, they have changed sides. The colour of the
		// user is kept up to date, for the result in the status bar (see play_game_result()) and for the colour that Play >
		// AI game analysis... offers. On a position that ends the game, whose result must stay what it was, only if it keeps
		// its own players (see play_game_moved()): a move may still be played after a draw.

		let record = this.ai_play_record;

		if (config.behaviour === "halt") {				// Refused: the engine has quit, or is not ready.
			return;
		}

		if (record && record.root === this.tree.root && this.play_game && (this.play_game_running() || this.tree.node.players)) {
			record.colour = config.behaviour === "play_white" ? "b" : "w";
		}
	},

	handle_search_params_change: function() {

		// If there's already a search desired, we can just let __go() figure out what the new parameters should be.
		// If they match what is already desired then set_search_desired() will ignore the call.

		if (this.engine.search_desired.node) {
			this.__go(this.engine.search_desired.node);
		}

		// If there's no search desired, changing params probably shouldn't start one. As of 1.8.3, when a search
		// completes due to hitting the (normal) node limit, behaviour gets changed back to "halt" in one way or
		// another (unless config.allow_stopped_analysis is set).
	},

	continue_auto_analysis: function() {

		let ok;

		if (config.behaviour === "auto_analysis") {
			ok = this.tree.next();
		} else if (config.behaviour === "back_analysis") {
			ok = this.tree.prev();
		}

		if (ok) {
			this.position_changed(false, false);
		} else {
			// Fork: the whole game is evaluated, the prompt can be made (see ai_run_end()). Only at the last position of the
			// game: the end of another line is not the end of the evaluation.
			if (this.ai_run && config.behaviour === "auto_analysis" && this.tree.node === this.ai_run.root.get_end()) {
				this.ai_run.done = true;
			}
			this.set_behaviour("halt");
		}
	},

	maybe_setup_book_move: function() {

		if (!this.book || this.tree.node.terminal_reason()) {
			return false;
		}

		if (typeof config.book_depth === "number" && this.tree.node.depth >= config.book_depth * 2) {
			return false;
		}

		let move;

		let objects = BookProbe(KeyFromBoard(this.tree.node.board), this.book);
		let total_weight = 0;

		if (Array.isArray(objects)) {
			for (let o of objects) {
				total_weight += o.weight;
			}
		}

		if (total_weight <= 0) {
			return false;
		}

		let rng = RandInt(0, total_weight);
		let weight_seen = 0;
		for (let o of objects) {			// The order doesn't matter at all when you think about it. No need to sort.
			weight_seen += o.weight;
			if (rng < weight_seen) {
				move = o.move;
				break;
			}
		}

		if (!move) {
			return false;
		}

		if (this.tree.node.board.illegal(move)) {
			return false;
		}

		let correct_node = this.tree.node;
		let correct_behaviour = config.behaviour;

		// Use a setTimeout to prevent recursion (since move() will cause a call to behave())
		// Fork: in a game started by Play > Play against an engine..., the move of the book waits as that of the engine does.

		setTimeout(() => {
			if (this.tree.node === correct_node && config.behaviour === correct_behaviour) {
				this.move(move);
			}
		}, this.play_move_wait());

		return true;
	},

	maybe_infer_info: function() {

		// This function creates "ghost" info in the info table when possible and necessary;
		// such info is inferred from ancestral info. It is also deleted upon leaving the node.
		//
		// The whole thing is a bit sketchy, maybe.

		if (config.behaviour === "play_white" || config.behaviour === "play_black") {
			return;
		}

		let node = this.tree.node;

		if (node.terminal_reason()) {
			return;
		}
		if (!node.parent) {
			return;
		}

		for (let info of Object.values(node.table.moveinfo)) {
			if (info.__touched) {
				return;
			}
		}

		// So the current node has no real info.

		let moves = [node.move];
		let ancestor = null;

		let foo = node.parent;

		while (foo) {

			for (let info of Object.values(foo.table.moveinfo)) {
				if (info.__touched) {
					ancestor = foo;
					break;
				}
			}

			if (!ancestor) {
				moves.push(foo.move);
				foo = foo.parent;
			} else {
				break;
			}
		}

		if (!ancestor) {
			return;
		}

		// So we found the closest ancestor with info.

		moves.reverse();

		let oldinfo = ancestor.table.moveinfo[moves[0]];

		if (!oldinfo) {
			return;
		}

		if (Array.isArray(oldinfo.pv) === false || oldinfo.pv.length <= moves.length) {
			return;
		}

		let pv = Array.from(oldinfo.pv);

		for (let n = 0; n < moves.length; n++) {
			if (pv[n] !== moves[n]) {
				return;
			}
		}

		// So, everything matches and we can use the PV...

		let nextmove = pv[moves.length];
		pv = pv.slice(moves.length);

		let new_info = NewInfo(node.board, nextmove);
		new_info.set_pv(pv);
		new_info.__ghost = true;
		new_info.__touched = true;
		new_info.subcycle = 1;		// Crude hack, makes draw_infobox() make other moves gray.
		new_info.q = oldinfo.q;
		new_info.cp = oldinfo.cp;
		new_info.multipv = 1;

		// Flip our evals if the colour changes...

		if (oldinfo.board.active !== node.board.active) {
			if (typeof new_info.q === "number") {
				new_info.q *= -1;
			}
			if (typeof new_info.cp === "number") {
				new_info.cp *= -1;
			}
		}

		node.table.moveinfo[nextmove] = new_info;
	},

	node_exit_cleanup: function() {

		if (!this.node_to_clean || this.node_to_clean.destroyed) {
			return;
		}

		// Remove ghost info; which is only allowed in the node we're currently looking at...
		// By remove, I mean, replace it with a neutral info object.

		for (let key of Object.keys(this.node_to_clean.table.moveinfo)) {
			if (this.node_to_clean.table.moveinfo[key].__ghost) {
				this.node_to_clean.table.moveinfo[key] = NewInfo(this.node_to_clean.board, key);
			}
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Spin, our main loop...

	spin: function() {
		this.tick++;
		this.draw();
		this.purge_finished_loaders();
		this.maybe_save_window_size();
		this.maybe_send_ack_play_game();				// Fork
		this.maybe_drop_lock();							// Fork
		this.maybe_redraw_engine_chooser();				// Fork
		setTimeout(this.spin.bind(this), config.update_delay);
		arbiter.spin();									// Fork: after the line above, so that nothing that goes wrong there stops this loop.
	},

	maybe_drop_lock: function() {

		// The position that the engine is locked to (Analysis > Go and lock engine) was deleted: nothing can show what it finds.

		if (config.behaviour === "analysis_locked" && this.leela_lock_node && this.leela_lock_node.destroyed) {
			this.set_behaviour("halt");
		}
	},

	purge_finished_loaders: function() {
		this.loaders = this.loaders.filter(o => o.callback);
	},

	maybe_save_window_size: function() {
		if (this.window_resize_time && performance.now() - this.window_resize_time > 1000) {
			this.window_resize_time = null;
			this.save_window_size();
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Drawing properties...

	draw: function() {

		// Until the first piece set has finished loading, there are no sprites to draw with. The main
		// loop doesn't start before then, but other things can call us, e.g. a menu click at startup.

		if (!images.fully_loaded()) {
			return;
		}

		// We do the :hover reaction first. This way, we are detecting hover based on the previous cycle's state.
		// This should prevent the sort of flicker that can occur if we try to detect hover based on changes we
		// just made (i.e. if we drew then detected hover instantly).

		let did_hoverdraw = this.hoverdraw();

		if (did_hoverdraw) {
			canvas.style.outline = "2px dashed #b4b4b4";
		} else {
			this.hoverdraw_div = -1;
			boardfriends.style.display = "block";
			canvas.style.outline = "none";
			this.draw_move_and_active_squares(this.tree.node.move, this.active_square);
			this.draw_enemies_in_table(this.tree.node.board);
			this.draw_canvas_arrows();
			this.draw_friendlies_in_table(this.tree.node.board);
		}

		this.draw_statusbox();
		this.draw_infobox();

		this.grapher.draw(this.tree.node, this.play_game_running() && !arbiter.active());		// Fork: an empty graph during a game against an engine.
		this.draw_eval_bar();
		position_editor.draw();												// Fork: the box of File > Set up a position..., if it shows.
	},

	draw_friendlies_in_table: function(board) {

		for (let x = 0; x < 8; x++) {
			for (let y = 0; y < 8; y++) {

				let piece_to_draw = "";

				if (board.colour(Point(x, y)) === board.active) {
					piece_to_draw = board.state[x][y];
				}

				if (piece_to_draw === this.friendly_draws[x][y]) {
					continue;
				}

				// So if we get to here, we need to draw...

				this.friendly_draws[x][y] = piece_to_draw;

				let s = S(x, y);
				let td = document.getElementById("overlay_" + s);

				if (piece_to_draw === "") {
					td.style["background-image"] = "none";
				} else {
					td.style["background-image"] = images[piece_to_draw].string_for_bg_style;
				}
			}
		}
	},

	draw_enemies_in_table: function(board) {

		for (let x = 0; x < 8; x++) {
			for (let y = 0; y < 8; y++) {

				let piece_to_draw = "";

				if (board.colour(Point(x, y)) === OppositeColour(board.active)) {
					piece_to_draw = board.state[x][y];
				}

				if (piece_to_draw === this.enemy_draws[x][y]) {
					continue;
				}

				// So if we get to here, we need to draw...

				this.enemy_draws[x][y] = piece_to_draw;

				let s = S(x, y);
				let td = document.getElementById("underlay_" + s);

				if (piece_to_draw === "") {
					td.style["background-image"] = "none";
				} else {
					td.style["background-image"] = images[piece_to_draw].string_for_bg_style;
				}
			}
		}
	},

	draw_move_and_active_squares: function(move, active_square) {

		// These constants are stupidly used in set_active_square() also.

		const EMPTY = 0;
		const HIGHLIGHT = 1;
		const ACTIVE = 2;

		if (!this.dmaas_scratch) {
			this.dmaas_scratch = New2DArray(8, 8, null);
		}

		// First, set each element of the array to indicate what state we want
		// its background-color to be in.

		for (let x = 0; x < 8; x++) {
			for (let y = 0; y < 8; y++) {
				this.dmaas_scratch[x][y] = EMPTY;
			}
		}

		let move_points = [];

		if (typeof move === "string") {
			let source = Point(move.slice(0, 2));
			let dest = Point(move.slice(2, 4));
			if (source && dest) {
				move_points = PointsBetween(source, dest);
			}
		}

		for (let p of move_points) {
			this.dmaas_scratch[p.x][p.y] = HIGHLIGHT;
		}

		if (active_square) {
			this.dmaas_scratch[active_square.x][active_square.y] = ACTIVE;
		}

		// Now the dmaas_scratch array has what we actually want.
		// We check whether each square is already so, and change it otherwise.

		for (let x = 0; x < 8; x++) {

			for (let y = 0; y < 8; y++) {

				switch (this.dmaas_scratch[x][y]) {

				case EMPTY:

					if (this.dirty_squares[x][y] !== EMPTY) {
						let s = S(x, y);
						let td = document.getElementById("underlay_" + s);
						td.style["background-color"] = "transparent";
						this.dirty_squares[x][y] = EMPTY;
					}

					break;

				case HIGHLIGHT:

					if (this.dirty_squares[x][y] !== HIGHLIGHT) {
						let s = S(x, y);
						let td = document.getElementById("underlay_" + s);
						td.style["background-color"] = config.move_squares_with_alpha;
						this.dirty_squares[x][y] = HIGHLIGHT;
					}

					break;

				case ACTIVE:

					if (this.dirty_squares[x][y] !== ACTIVE) {
						let s = S(x, y);
						let td = document.getElementById("underlay_" + s);
						td.style["background-color"] = config.active_square;
						this.dirty_squares[x][y] = ACTIVE;
					}

					break;
				}
			}
		}
	},

	hoverdraw: function() {

		if (!config.hover_draw || this.info_handler.clickers_are_valid_for_node(this.tree.node) === false) {
			return false;
		}

		if (performance.now() - this.position_change_time < 1000) {
			return false;
		}

		let overlist = document.querySelectorAll(":hover");

		// Find what div we are over by looking for infoline_n

		let div = null;
		let div_index = null;

		for (let item of overlist) {
			if (typeof item.id === "string" && item.id.startsWith("infoline_")) {
				div = item;
				div_index = parseInt(item.id.slice("infoline_".length), 10);
				break;
			}
		}

		if (!div || typeof div_index !== "number" || Number.isNaN(div_index)) {
			return false;
		}

		// Find what infobox clicker we are over by looking for infobox_n

		let click_n = null;

		for (let item of overlist) {
			if (typeof item.id === "string" && item.id.startsWith("infobox_")) {
				click_n = parseInt(item.id.slice("infobox_".length), 10);
				break;
			}
		}

		if (typeof click_n !== "number" || Number.isNaN(click_n)) {

			// We failed to get a click_n value. But if we are in Animate or Final Position mode,
			// it should still work even if the user isn't hovering over a move exactly; we can
			// just pass any valid click_n from the line... this is a pretty dumb hack.

			if (config.hover_method !== 0 && config.hover_method !== 2) {
				return false;
			}

			for (let item of div.childNodes) {
				if (typeof item.id === "string" && item.id.startsWith("infobox_")) {
					click_n = parseInt(item.id.slice("infobox_".length), 10);
					break;
				}
			}

			if (typeof click_n !== "number" || Number.isNaN(click_n)) {
				return false;
			}
		}

		//

		if (config.hover_method === 0) {
			return this.hoverdraw_animate(div_index, click_n);		// Sets this.hoverdraw_div
		} else if (config.hover_method === 1) {
			return this.hoverdraw_single(div_index, click_n);		// Sets this.hoverdraw_div
		} else if (config.hover_method === 2) {
			return this.hoverdraw_final(div_index, click_n);		// Sets this.hoverdraw_div
		} else {
			return false;											// Caller must set this.hoverdraw_div to -1
		}
	},

	hoverdraw_animate: function(div_index, click_n) {

		// If the user is hovering over an unexpected div index in the infobox, reset depth...

		if (div_index !== this.hoverdraw_div) {
			this.hoverdraw_div = div_index;
			this.hoverdraw_depth = 0;
		}

		// Sometimes increase depth...

		if (this.tick % config.animate_delay_multiplier === 0) {
			this.hoverdraw_depth++;
		}

		let moves = this.info_handler.moves_from_click_n(click_n, this.hoverdraw_depth);

		if (Array.isArray(moves) === false || moves.length === 0) {
			return false;
		}

		return this.draw_fantasy_from_moves(moves);
	},

	hoverdraw_single: function(div_index, click_n) {

		this.hoverdraw_div = div_index;

		let moves = this.info_handler.moves_from_click_n(click_n);

		if (Array.isArray(moves) === false || moves.length === 0) {
			return false;
		}

		return this.draw_fantasy_from_moves(moves);
	},

	hoverdraw_final: function(div_index, click_n) {

		this.hoverdraw_div = div_index;

		let moves = this.info_handler.moves_from_click_n(click_n, 999);

		if (Array.isArray(moves) === false || moves.length === 0) {
			return false;
		}

		return this.draw_fantasy_from_moves(moves);
	},

	draw_fantasy_from_moves: function(moves) {

		// We don't assume moves is an array of legal moves, or even an array.
		// This is probably paranoid at this point but meh.

		if (Array.isArray(moves) === false) {
			return false;
		}

		let board = this.tree.node.board;

		for (let move of moves) {
			let illegal_reason = board.illegal(move);
			if (illegal_reason) {
				return false;
			}
			board = board.move(move);
		}

		let move = moves[moves.length - 1];		// Possibly undefined...

		this.draw_fantasy(board, move);
		return true;
	},

	draw_fantasy: function(board, move) {
		this.draw_move_and_active_squares(move, null);
		this.draw_enemies_in_table(board);
		boardctx.clearRect(0, 0, canvas.width, canvas.height);		// Clearing the canvas arrows.
		this.draw_friendlies_in_table(board);
	},

	draw_canvas_arrows: function() {
		boardctx.clearRect(0, 0, canvas.width, canvas.height);
		if (this.play_game_running()) {
			// Fork: during a game against an engine, only the moves of the piece clicked (Display > Piece-click spotlight), all
			// drawn alike, as for a position that the engine has not looked at: nothing tells what it thinks. Without a piece
			// clicked, this only empties the one-click moves.
			let arrow_spotlight_square = config.click_spotlight ? this.active_square : null;
			this.info_handler.draw_arrows(arrow_spotlight_square ? this.tree.node : null, arrow_spotlight_square, null, true);
		} else if (config.book_explorer) {
			this.draw_explorer_arrows();
		} else if (config.lichess_explorer) {
			this.draw_lichess_arrows();
		} else {
			let arrow_spotlight_square = config.click_spotlight ? this.active_square : null;
			let next_move = (config.next_move_arrow && this.tree.node.children.length > 0) ? this.tree.node.children[0].move : null;
			this.info_handler.draw_arrows(this.tree.node, arrow_spotlight_square, next_move);
		}
	},

	draw_explorer_arrows: function() {

		// This is all pretty isolated from everything else. Keep it that way.

		if (!this.book) {
			this.explorer_objects_cache = null;
			this.explorer_cache_node_id = null;
			this.info_handler.draw_explorer_arrows(this.tree.node, [], null);		// Needs to happen, to update the one_click_moves.
			return;
		}

		if (!this.explorer_objects_cache || this.explorer_cache_node_id !== this.tree.node.id) {
			let objects = BookProbe(KeyFromBoard(this.tree.node.board), this.book);
			let total_weight = 0;
			if (Array.isArray(objects)) {
				for (let o of objects) {
					total_weight += o.weight;
				}
			}
			if (total_weight <= 0) {
				total_weight = 1;		// Avoid div by zero.
			}
			let tmp = {};
			for (let o of objects) {
				if (!this.tree.node.board.illegal(o.move)) {
					if (tmp[o.move] === undefined) {
						tmp[o.move] = {move: o.move, weight: o.weight / total_weight};
					}
				}
			}
			this.explorer_cache_node_id = this.tree.node.id;
			this.explorer_objects_cache = Object.values(tmp);
			this.explorer_objects_cache.sort((a, b) => b.weight - a.weight);
		}

		let arrow_spotlight_square = config.click_spotlight ? this.active_square : null;
		this.info_handler.draw_explorer_arrows(this.tree.node, this.explorer_objects_cache, arrow_spotlight_square);
	},

	draw_lichess_arrows: function() {

		// Modified version of the above.

		let ok = true;

		if (config.looker_api !== "lichess_masters" && config.looker_api !== "lichess_plebs") {
			ok = false;
		}

		let entry = this.looker.lookup(config.looker_api, this.tree.node.board);

		if (!entry) {
			ok = false;
		}

		if (!ok) {
			this.explorer_objects_cache = null;
			this.explorer_cache_node_id = null;
			this.info_handler.draw_explorer_arrows(this.tree.node, [], null);		// Needs to happen, to update the one_click_moves.
			return;
		}

		if (!this.explorer_objects_cache || this.explorer_cache_node_id !== this.tree.node.id) {
			let total_weight = 0;
			for (let o of Object.values(entry.moves)) {
				total_weight += o.total;
			}
			if (total_weight <= 0) {
				total_weight = 1;		// Avoid div by zero.
			}
			let tmp = {};
			for (let move of Object.keys(entry.moves)) {
				if (!this.tree.node.board.illegal(move)) {
					if (tmp[move] === undefined) {
						tmp[move] = {move: move, weight: entry.moves[move].total / total_weight};
					}
				}
			}
			this.explorer_cache_node_id = this.tree.node.id;
			this.explorer_objects_cache = Object.values(tmp);
			this.explorer_objects_cache.sort((a, b) => b.weight - a.weight);
		}

		let arrow_spotlight_square = config.click_spotlight ? this.active_square : null;
		this.info_handler.draw_explorer_arrows(this.tree.node, this.explorer_objects_cache, arrow_spotlight_square);
	},

	draw_statusbox: function() {

		let analysing_other = null;

		if (config.behaviour === "analysis_locked" && this.leela_lock_node && this.leela_lock_node !== this.tree.node) {
			if (!this.leela_lock_node.parent) {
				analysing_other = "root";
			} else {
				analysing_other = "position after " + this.leela_lock_node.token(false, true);
			}
		}

		let loading_message = null;

		for (let loader of this.loaders) {
			if (loader.callback) {				// By our rules, can only exist if the load is still pending...
				if (performance.now() - loader.starttime > 100) {
					loading_message = loader.msg;
					break;
				}
			}
		}

		this.status_handler.draw_statusbox(
			this.tree.node,
			this.engine,
			analysing_other,
			loading_message,
			this.book ? true : false
		);
	},

	draw_infobox: function() {

		if (arbiter.draw()) {							// Fork
			return;
		}

		this.info_handler.draw_infobox(
			this.tree.node,
			this.mouse_point(),
			this.active_square,
			this.tree.node.board.active,
			this.hoverdraw_div,
			config.behaviour === "halt" || config.never_suppress_searchmoves,
			config.looker_api ? this.looker.lookup(config.looker_api, this.tree.node.board) : null,
			this.play_game_running() ||					// Fork: no line of the engine during a game against it, nor any move while solving
			this.lichess_daily_solving());				// a puzzle: they are the legal moves, where a "#" would give the mate away.
	},

	draw_eval_bar: function() {

		// The bar shows the graph's value for the current node (White's POV, between 0 and 1).
		// White's share is drawn from the bottom, or from the top if the board is flipped.
		// With no value (e.g. the node hasn't been analysed) it shows the stylesheet's greyed-out stripes.
		// Fork: so it does during a game against an engine, which would otherwise show what the engine thinks of it, unless the
		// arbiter evaluates this game (see 76_arbiter.js).

		if (!config.eval_bar) {
			return;
		}

		let y = this.play_game_running() && !arbiter.active() ? null : this.tree.node.table.get_graph_y();
		let percent = Number.isFinite(y) ? (y * 100).toFixed(1) : null;
		let key = `${percent} ${config.flip}`;

		if (key === this.eval_bar_key) {
			return;
		}

		if (percent === null && arbiter.active()) {				// Fork: it is about to come.
			return;
		}

		this.eval_bar_key = key;

		if (percent === null) {
			evalbar.style["background-image"] = "";				// Back to the stylesheet's stripes.
		} else {
			let direction = config.flip ? "bottom" : "top";
			evalbar.style["background-image"] = `linear-gradient(to ${direction}, #eeeeee ${percent}%, #333333 ${percent}%)`;
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Fundamental engine methods... not to be called directly, except by behave() and handle_search_params_change()...

	__halt: function() {
		this.engine.set_search_desired(null);
	},

	__go: function(node) {
		this.hide_fullbox();
		if (!node || node.destroyed || node.terminal_reason()) {
			this.engine.set_search_desired(null);
			return;
		}
		this.sync_play_strength();					// Fork: gives the engine the strength chosen in the box, or takes it back
		this.engine.set_search_desired(node, this.node_limit(), this.limit_is_time(), node.searchmoves);
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Info receivers...

	receive_bestmove: function(s, relevant_node, waited) {		// Fork: waited, see below.

		let ok;		// Could be used by 2 different parts of the switch (but not at time of writing...)

		if (!waited && this.play_strength_sent && ["elo", "skill"].includes(this.play_strength_sent.kind) && !arbiter.active()) {
			this.info_handler.drop_weakened_line(relevant_node, s.split(" ").filter(z => z !== "")[1]);		// Fork
		}

		switch (config.behaviour) {

		case "self_play":
		case "play_white":
		case "play_black":

			if (relevant_node !== this.tree.node) {
				LogBoth(`(ignored bestmove, relevant_node !== hub.tree.node, config.behaviour was "${config.behaviour}")`);
				this.set_behaviour("halt");
				break;
			}

			let tokens = s.split(" ").filter(z => z !== "");

			// Fork: in a game started by Play > Play against an engine..., the move may first wait (see play_move_wait()). This
			// function then plays it, once waited, unless the position or the behaviour has changed meanwhile: the user has
			// resigned, or left the game, which halts the engine.

			let wait = waited ? 0 : this.play_move_wait();

			if (wait > 0) {
				let behaviour = config.behaviour;
				setTimeout(() => {
					if (this.tree.node === relevant_node && config.behaviour === behaviour && !relevant_node.destroyed) {
						this.receive_bestmove(s, relevant_node, true);
					}
				}, wait);
				break;
			}

			ok = this.move(tokens[1]);

			if (!ok) {
				LogBoth(`BAD BESTMOVE (${tokens[1]}) IN POSITION ${this.tree.node.board.fen(true)}`);
				this.set_special_message(`WARNING! Bad bestmove (${tokens[1]}) received!`, "yellow", 10000);
			} else {
				if (this.tree.node.terminal_reason()) {
					this.set_behaviour("halt");
				}
			}

			break;

		case "auto_analysis":
		case "back_analysis":

			if (relevant_node !== this.tree.node) {
				LogBoth(`(ignored bestmove, relevant_node !== hub.tree.node, config.behaviour was "${config.behaviour}")`);
				this.set_behaviour("halt");
			} else {
				this.continue_auto_analysis();
			}

			break;

		case "analysis_free":			// We hit the node limit.

			if (!config.allow_stopped_analysis) {
				this.set_behaviour("halt");
			}
			break;

		case "analysis_locked":

			// We hit the node limit. If the node we're looking at isn't the locked node, don't
			// change behaviour. (It will get changed when we enter the locked node.)

			if (this.tree.node === this.leela_lock_node) {
				this.set_behaviour("halt");
			}
			break;

		}
	},

	receive_misc: function(s) {

		if (s.startsWith("id name")) {

			this.engine.id_name = UnsafeStringHTML(s.slice("id name".length)).trim();		// Fork: named in the prompt of the AI analysis.

			// Note that we do need to set the leelaish flag on the engine here (rather than relying on the
			// autodetection in info.js) so that correct options can be sent.

			this.engine.leelaish = false;

			for (let name of config.leelaish_names) {
				if (s.includes(name)) {
					this.engine.leelaish = true;
					break;
				}
			}

			// Our defaults in engineconfig_io.newentry() are appropriate for Leelaish engines.
			// But if this is the first time we see an A/B engine, we must adjust them...

			if (!this.engine.leelaish && !engineconfig[this.engine.filepath].options["MultiPV"]) {
				// This likely indicates the engine is new to the config.
				engineconfig[this.engine.filepath].options["MultiPV"] = 3;				// Will get ack'd when engine_send_all_options() happens
				engineconfig[this.engine.filepath].search_nodes_special = 10000000;
				this.send_ack_node_limit(true);
			}

			// Pass unknown engines to the error handler to be displayed...

			if (!s.includes("Lc0") && !s.includes("Ceres") && !s.includes("Stockfish")) {
				this.info_handler.err_receive(s.slice("id name".length).trim());
			}

			return;
		}

		if (s.startsWith("uciok")) {

			// Until we receive uciok and readyok, set_behaviour() does nothing and set_search_desired() ignores calls, so "go" cannot have been sent.

			this.engine_send_all_options();
			this.engine.send("isready");
			return;
		}

		if (s.startsWith("readyok")) {

			// Until we receive uciok and readyok, set_behaviour() does nothing and set_search_desired() ignores calls, so "go" cannot have been sent.

			this.set_behaviour("halt");					// Likely redundant (should be "halt" anyway), but ensures the hub is in a sane state.
			this.engine.send_ucinewgame();				// Relies on the engine not running.
			this.remember_engine_elo();					// Fork
			if (this.play_box_showing()) {
				this.draw_play_box();					// Fork: what this engine offers is known now (Play > Play against an engine...)
			}
			return;
		}

		// Misc messages. Treat ones that aren't valid UCI as errors to be passed along...

		if (!s.startsWith("id") &&
			!s.startsWith("option") &&
			!s.startsWith("bestmove") &&				// These messages shouldn't reach this function
			!s.startsWith("info")						// These messages shouldn't reach this function
		) {
			this.info_handler.err_receive(s);
		}
	},

	err_receive: function(s) {

		// Some highlights... this is obviously super-fragile based on the precise strings Leela sends.

		if (s.startsWith("Found configuration file: ")) {
			this.info_handler.err_receive(HighlightString(s, "Found configuration file: ", "blue"));
			return;
		}

		if (s.startsWith("Loading Syzygy tablebases from ")) {
			this.info_handler.err_receive(HighlightString(s, "Loading Syzygy tablebases from ", "blue"));
			return;
		}

		if (s.startsWith("Loading weights file from: ")) {
			this.info_handler.err_receive(HighlightString(s, "Loading weights file from: ", "blue"));
			return;
		}

		if (s.startsWith("Found pb network file: ")) {
			this.info_handler.err_receive(HighlightString(s, "Found pb network file: ", "blue"));
			return;
		}

		this.info_handler.err_receive(s);
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Node limits...

	node_limit: function() {

		// Given the current state of the config, what is the node limit?
		// Note that this value is used as a time limit instead, if engineconfig[this.engine.filepath].limit_by_time is set.
		// Fork: limit_is_time() says which of the two it is, as a game at a chosen strength has its own limit.

		if (this.ai_run_active()) {
			return this.ai_run.limit;					// Fork: the limit chosen in the box of the AI analysis, in nodes or ms.
		}

		if (this.play_strength_active()) {
			if (this.play_strength.kind === "maia") {
				return 1;								// A Maia network gives its move without any search.
			}
			if (this.play_strength.kind === "maia3") {
				return 1;								// So does Maia-3, which ignores any limit of "go" but infinite.
			}
			if (typeof config.play_movetime === "number" && config.play_movetime >= 1) {
				return Math.floor(config.play_movetime);
			}
			return config_io.defaults.play_movetime;
		}

		let cfg_value;

		switch (config.behaviour) {

		case "play_white":
		case "play_black":
		case "self_play":
		case "auto_analysis":
		case "back_analysis":

			cfg_value = engineconfig[this.engine.filepath].search_nodes_special;
			break;

		default:

			cfg_value = engineconfig[this.engine.filepath].search_nodes;
			break;

		}

		// Should match the system in engine.js.

		if (typeof cfg_value === "number" && cfg_value >= 1) {
			return cfg_value;
		} else {
			return null;
		}
	},

	adjust_node_limit: function(direction, special_flag) {

		let cfg_value = special_flag ? engineconfig[this.engine.filepath].search_nodes_special : engineconfig[this.engine.filepath].search_nodes;

		if (direction > 0) {

			if (typeof cfg_value !== "number" || cfg_value <= 0) {				// Already unlimited
				this.set_node_limit_generic(null, special_flag);
				return;
			}

			for (let i = 0; i < limit_options.length; i++) {
				if (limit_options[i] > cfg_value) {
					this.set_node_limit_generic(limit_options[i], special_flag);
					return;
				}
			}

			this.set_node_limit_generic(null, special_flag);

		} else {

			if (typeof cfg_value !== "number" || cfg_value <= 0) {				// Unlimited; reduce to highest finite option
				this.set_node_limit_generic(limit_options[limit_options.length - 1], special_flag);
				return;
			}

			for (let i = limit_options.length - 1; i >= 0; i--) {
				if (limit_options[i] < cfg_value) {
					this.set_node_limit_generic(limit_options[i], special_flag);
					return;
				}
			}

			this.set_node_limit_generic(1, special_flag);
		}
	},

	set_node_limit: function(val) {
		this.set_node_limit_generic(val, false);
	},

	set_node_limit_special: function(val) {
		this.set_node_limit_generic(val, true);
	},

	set_node_limit_generic: function(val, special_flag) {

		if (typeof val !== "number" || val <= 0) {
			val = null;
		}

		let msg_start;
		let by_time = engineconfig[this.engine.filepath].limit_by_time;

		if (by_time) {
			msg_start = special_flag ? "Special time limit" : "Time limit";
		} else {
			msg_start = special_flag ? "Special node limit" : "Node limit";
		}

		if (val) {
			this.set_special_message(`${msg_start} now ${CommaNum(val)} ${by_time ? "ms" : ""}`, "blue");
		} else {
			this.set_special_message(`${msg_start} removed!`, "blue");
		}

		if (special_flag) {
			engineconfig[this.engine.filepath].search_nodes_special = val;
		} else {
			engineconfig[this.engine.filepath].search_nodes = val;
		}

		this.send_ack_node_limit(special_flag);

		this.handle_search_params_change();
	},

	send_ack_node_limit: function(special_flag) {

		let ack_type = special_flag ? "ack_special_node_limit" : "ack_node_limit";
		let val;

		if (special_flag) {
			val = engineconfig[this.engine.filepath].search_nodes_special;
		} else {
			val = engineconfig[this.engine.filepath].search_nodes;
		}

		if (val) {
			ipcRenderer.send(ack_type, CommaNum(val));
		} else {
			ipcRenderer.send(ack_type, "Unlimited");
		}
	},

	toggle_limit_by_time: function() {
		engineconfig[this.engine.filepath].limit_by_time = !engineconfig[this.engine.filepath].limit_by_time;
		this.send_ack_limit_by_time();
		this.handle_search_params_change();
	},

	send_ack_limit_by_time: function() {
		ipcRenderer.send("ack_limit_by_time", engineconfig[this.engine.filepath].limit_by_time);
	},

	limit_is_time: function() {

		// Fork: whether node_limit() is a time in ms rather than a number of nodes. A game at a chosen Elo is always played
		// by time, whatever Engine > Limit by time instead of nodes says: at any Elo, Stockfish searches all the nodes of its
		// play limit (10,000,000 for a new engine, 12 seconds a move when tried), and Arasan ignores a limit in nodes.
		// A Maia network needs a limit of one node, and so does Maia-3. A game at a chosen Skill Level is played by time,
		// as one at a chosen Elo.

		if (this.ai_run_active()) {
			return this.ai_run.by_time;
		}

		if (this.play_strength_active()) {
			return this.play_strength.kind === "elo" || this.play_strength.kind === "skill";
		}

		return engineconfig[this.engine.filepath].limit_by_time;
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Fork: Play > Play against an engine...
	//
	// A box asks which engine, how strong, and the colour of the user, then starts a new game. The strength is either an
	// Elo, for an engine that announces UCI_LimitStrength and UCI_Elo, or for Maia: the Maia networks that come with
	// Nibbler-NG are listed in the box as one more engine, which an engine of the Lc0 family plays (see maia_engine_filepath()).
	// Two other settings come after UCI_Elo, in this order: the Elo of Maia-3, and Skill Level (see play_box_offer()).
	// Any other engine, Lc0 itself included, plays at full strength, as in Play > Play this colour.
	//
	// The strength belongs to the game, never to the engine: it is kept in this.play_strength, not in engines.json, and it is
	// sent to the engine only for the searches of the game, when the engine plays its colour (see sync_play_strength()). Any
	// other search (analysis, self-play) first takes it back, so that an analysis never comes from a weakened engine. The
	// game ends when another one is opened (see position_changed()), or when the user resigns it (see resign_play_game()).
	//
	// While the game is played, nothing on screen tells what the engine thinks, and what would end the game asks the user
	// first (see play_game_running()).

	play_box_offer: function(for_maia = this.play_box_maia) {

		// What the engine that runs can be asked for a game against it:
		//
		//		{kind: "noengine"}						there is no engine
		//		{kind: "gone"}							it has quit by itself
		//		{kind: "wait"}							it has not answered yet (uciok, readyok)
		//		{kind: "elo", min, max}					it announces UCI_LimitStrength and UCI_Elo
		//		{kind: "maia3", min, max}				it announces Elo, SelfElo and OppoElo, as Maia-3 does, and not the above
		//		{kind: "skill", min, max}				it announces Skill Level, and none of the above
		//		{kind: "maia", min, max, levels}		the box is for Maia, and this engine can play its networks
		//		{kind: "nomaia"}						the box is for Maia, and this engine cannot play its networks
		//		{kind: "none"}							nothing: it plays at full strength

		if (!this.engine.filepath) {
			return {kind: "noengine"};
		}

		if (this.engine.gone) {
			return {kind: "gone"};
		}

		if (!this.engine.ever_received_uciok || !this.engine.ever_received_readyok) {
			return {kind: "wait"};
		}

		// A Maia network is given to the engine as its WeightsFile, which must then go back to what it was. Lc0 keeps its
		// search tree when its network changes, so that each change needs ClearTree (see send_play_network()), which
		// Lc0 has from 0.31 and only announces with --show-hidden (see engine.setup()).

		if (for_maia) {

			let levels = this.maia_levels();

			if (levels.length > 0 && this.engine.leelaish && this.engine_option_baseline("WeightsFile") !== undefined && this.engine.known("ClearTree")) {
				return {kind: "maia", min: levels[0], max: levels[levels.length - 1], levels: levels};
			}

			return {kind: "nomaia"};
		}

		if (this.engine.known("UCI_LimitStrength") && this.engine.known("UCI_Elo")) {

			let info = this.engine.known_options["uci_elo"];				// Such as "type spin default 1320 min 1320 max 3190"
			let min = / min (-?\d+)/.exec(info);
			let max = / max (-?\d+)/.exec(info);

			if (min && max && parseInt(min[1], 10) < parseInt(max[1], 10)) {
				return {kind: "elo", min: parseInt(min[1], 10), max: parseInt(max[1], 10)};
			}
		}

		// Maia-3 has three settings, SelfElo for the side to move, OppoElo for the other side, and Elo, which sets both: the
		// box sends Elo, so that the engine plays as a player of that Elo against a player of that Elo.

		if (this.engine.known("Elo") && this.engine.known("SelfElo") && this.engine.known("OppoElo")) {

			let info = this.engine.known_options["elo"];					// Such as "type spin default 1500 min 0 max 5000"
			let min = / min (-?\d+)/.exec(info);
			let max = / max (-?\d+)/.exec(info);

			if (min && max && parseInt(min[1], 10) < parseInt(max[1], 10)) {
				return {kind: "maia3", min: parseInt(min[1], 10), max: parseInt(max[1], 10)};
			}
		}

		// Skill Level is a level of the engine's own, on a scale that changes from one engine to the next, and not an Elo:
		// it is only offered when the engine has no Elo setting.

		if (this.engine.known("Skill Level")) {

			let info = this.engine.known_options["skill level"];			// Such as "type spin default 20 min 0 max 20"
			let min = / min (-?\d+)/.exec(info);
			let max = / max (-?\d+)/.exec(info);

			if (min && max && parseInt(min[1], 10) < parseInt(max[1], 10)) {
				return {kind: "skill", min: parseInt(min[1], 10), max: parseInt(max[1], 10)};
			}
		}

		return {kind: "none"};
	},

	maia_levels: function() {

		// The levels of the Maia networks that come with Nibbler-NG, read from their names (maia-1100.pb.gz), in order.

		let levels = [];

		try {
			for (let filename of fs.readdirSync(bundled_maia_path)) {
				let m = /^maia-(\d+)\.pb\.gz$/.exec(filename);
				if (m) {
					levels.push(parseInt(m[1], 10));
				}
			}
		} catch (err) {
			// No such folder, so no levels.
		}

		levels.sort((a, b) => a - b);
		return levels;
	},

	nearest_maia_level: function(levels, elo) {

		// The network that plays for an Elo typed in the box: the nearest level, and the higher one of two as near.
		// The levels are in order.

		let best = levels[0];

		for (let n of levels) {
			if (Math.abs(n - elo) <= Math.abs(best - elo)) {
				best = n;
			}
		}

		return best;
	},

	known_engine_filepaths: function() {

		// The list of Engine > Choose known engine... and of the box of Play > Play against an engine...: the engines of
		// engines.json, then those that come with Nibbler-NG and are not in it yet, even before their first use, except those
		// that a right-click removed (see below). An engine whose file does not exist is not listed, as far as is known (see
		// check_engine_files()). Its entry stays in engines.json, so that the engine is back, with its settings, as soon as
		// its file is.

		let filepaths = Object.keys(engineconfig).filter(filepath => filepath !== "" && this.engine_files[filepath] !== false);
		let removed = this.removed_engines().map(o => o.filepath);

		for (let o of bundled_engines.list()) {
			if (filepaths.includes(o.filepath) === false && removed.includes(o.filepath) === false) {
				filepaths.push(o.filepath);
			}
		}

		return filepaths;
	},

	check_engine_files: async function() {

		// Whether the file of each engine of engines.json exists, for the list above: called at startup, then when a list of
		// engines opens, and about once a second while the one of Engine > Choose known engine... shows. A network drive that
		// no longer answers can take many seconds to say so. So the window does not wait for it, and the files are asked
		// about one at a time: until its answer comes, an engine stays in the list, or out of it, as it was. One that was
		// never asked about is in it.

		if (this.engine_files_checking) {
			return;
		}

		this.engine_files_checking = true;

		for (let filepath of Object.keys(engineconfig)) {
			if (filepath !== "") {
				this.engine_files[filepath] = await fs.promises.access(filepath).then(() => true, () => false);
			}
		}

		this.engine_files_checking = false;
		this.redraw_engine_chooser();
	},

	removed_engines: function() {

		// The engines that come with Nibbler-NG, exist, and were removed from the list above by a right-click. An engine that
		// has an entry in engines.json is in the list all the same: it was started since, from its file.

		return bundled_engines.list().filter(o => config.removed_engines.includes(o.filepath) && !engineconfig[o.filepath]);
	},

	maia_engine_filepath: function() {

		// The engine that plays the Maia networks, or null: there must be networks, and an engine with lc0 in the name of its
		// file, which is how engine.setup() knows an engine of the Lc0 family before it has said anything. The one that runs
		// if it is such an engine, else one that comes with Nibbler-NG, else the first one known. Whether it is recent
		// enough is only known once it runs (see play_box_offer()).

		if (this.maia_levels().length === 0) {
			return null;
		}

		let is_lc0 = filepath => path.basename(filepath).toLowerCase().includes("lc0");

		if (this.engine.filepath && is_lc0(this.engine.filepath)) {
			return this.engine.filepath;
		}

		let candidates = this.known_engine_filepaths().filter(is_lc0);

		for (let filepath of candidates) {
			if (bundled_engines.name(filepath)) {
				return filepath;
			}
		}

		return candidates.length > 0 ? candidates[0] : null;
	},

	show_play_box: function(from_board) {				// Called by the menu, or with true by the box of File > Set up a position...

		this.check_engine_files();						// For the next time: what is typed in this box would be lost if it was drawn again.

		// The box comes back for Maia if it was left so, as long as the engine that runs is still the one that plays Maia.

		if (this.play_box_maia && this.maia_engine_filepath() !== this.engine.filepath) {
			this.play_box_maia = false;
		}

		// The position on the board stays the same as long as the box is open: moving in the tree closes it.

		this.play_from_board = from_board === true;
		this.draw_play_box();
	},

	draw_play_box: function() {

		// The engine that runs, its strength, the colour of the user, then the other engines that Nibbler knows. A click on a
		// colour starts the game (see apply_play_box()). A click on another engine starts that engine, and the box is drawn
		// again when it has answered, since only then is its strength known (see receive_misc()).
		// Maia is one of the engines of the box: the box is then for Maia (this.play_box_maia), and the engine that plays
		// its networks runs. That engine is in the list as well, to play against it at full strength.
		// Short lines: the box does not wrap text (white-space: pre) and hides what overflows.

		let offer = this.play_box_offer();
		let levels = this.maia_levels();
		let maia_filepath = this.maia_engine_filepath();
		let for_maia = this.play_box_maia && offer.kind !== "noengine";

		// The other engines, as in show_fast_engine_chooser()...

		this.play_engine_choices = [];

		let others = [];

		if (maia_filepath && !for_maia) {
			others.push(`<div class="enginechooser" id="play_maia_chooser"><span class="gray">${SafeStringHTML(path.dirname(maia_filepath))}</span>` +
						`<br>    Maia<span class="gray">, Elo ${levels[0]} to ${levels[levels.length - 1]}, played by ${SafeStringHTML(path.basename(maia_filepath))}</span></div>`);
		}

		for (let filepath of this.known_engine_filepaths()) {

			if (filepath === this.engine.filepath && !for_maia) {
				continue;
			}

			let dirname = SafeStringHTML(path.dirname(filepath));
			let basename = SafeStringHTML(path.basename(filepath));

			let name = bundled_engines.name(filepath);
			let nm = name ? `<span class="gray">, ${SafeStringHTML(name)}</span>` : "";

			let elo = this.engine_elo_string(filepath);
			let el = elo ? `<span class="gray">, ${elo}</span>` : "";

			others.push(`<div class="enginechooser" id="play_engine_chooser_${this.play_engine_choices.length}"><span class="gray">${dirname}</span>` +
						`<br>    ${basename}${nm}${el}</div>`);

			this.play_engine_choices.push(filepath);				// After the above calc using length
		}

		// The box itself...

		let divs = [];

		divs.push(`<div class="infoline green">Play against an engine</div>`);

		if (this.play_from_board) {
			divs.push(`<div class="infoline">The game starts from the position that you have set up.</div>`);
		}

		if (offer.kind === "noengine") {

			divs.push(`<div class="infoline">No engine is running. ${others.length > 0 ? "Click one below, or use" : "Choose one with"} Engine > Choose engine...</div>`);

		} else {

			let dirname = SafeStringHTML(path.dirname(this.engine.filepath));
			let basename = SafeStringHTML(path.basename(this.engine.filepath));

			let name = bundled_engines.name(this.engine.filepath);
			let nm = name ? `<span class="gray">, ${SafeStringHTML(name)}</span>` : "";

			if (for_maia) {
				divs.push(`<div class="infoline">Engine:<br><span class="gray">${dirname}</span><br>    Maia<span class="gray">, played by ${basename}</span>${nm}</div>`);
			} else {
				divs.push(`<div class="infoline">Engine:<br><span class="gray">${dirname}</span><br>    ${basename}${nm}</div>`);
			}
		}

		if (offer.kind === "wait") {

			divs.push(`<div class="infoline yellow">Waiting for the engine...</div>`);

		} else if (offer.kind === "gone") {

			divs.push(`<div class="infoline yellow">This engine has quit. Start it again with Engine > Restart engine${others.length > 0 ? ",<br>or click another one below" : ""}.</div>`);

		} else if (offer.kind === "elo" || offer.kind === "maia3") {

			divs.push(`<div class="infoline">Its Elo, from ${offer.min} to ${offer.max}.<br>` +
					  `A rough guide, not a rating: each engine has its own scale.</div>`);
			divs.push(`<div class="infoline"><input id="play_elo_input" type="text" value=""></div>`);

		} else if (offer.kind === "skill") {

			divs.push(`<div class="infoline">Its Skill Level, from ${offer.min} to ${offer.max}: it has no Elo setting.<br>` +
					  `A level of its own, not an Elo: each engine has its own scale.</div>`);
			divs.push(`<div class="infoline"><input id="play_elo_input" type="text" value=""></div>`);

		} else if (offer.kind === "maia") {

			divs.push(`<div class="infoline">Its Elo, from ${offer.min} to ${offer.max}.<br>` +
					  `A Maia network plays like Lichess players of about that rating, without searching.<br>` +
					  `There are ${offer.levels.length} networks: the nearest to the Elo typed plays. A label, not a rating.</div>`);
			divs.push(`<div class="infoline"><input id="play_elo_input" type="text" value=""></div>`);

		} else if (offer.kind === "nomaia") {

			divs.push(`<div class="infoline">This engine cannot play the Maia networks: they need Lc0 0.31 or later.<br>` +
					  `Click another engine below.</div>`);

		} else if (offer.kind === "none") {

			divs.push(`<div class="infoline">This engine has no strength setting that Nibbler-NG knows: it plays at full strength.<br>` +
					  `Known: UCI_LimitStrength with UCI_Elo, the Elo of Maia-3, Skill Level.</div>`);

		}

		if (["wait", "gone", "noengine", "nomaia"].includes(offer.kind)) {
			divs.push(`<div class="infoline"><span id="play_cancel" class="red">Cancel</span></div>`);
		} else {
			divs.push(`<div class="infoline">You play: <span id="play_colour_w" class="blue">White</span> | ` +
					  `<span id="play_colour_b" class="blue">Black</span> | <span id="play_colour_r" class="blue">Random</span> | ` +
					  `<span id="play_cancel" class="red">Cancel</span></div>`);
		}

		divs.push(`<div id="play_box_message" class="infoline">&nbsp;</div>`);

		if (others.length > 0) {
			divs.push(`<div class="infoline green">${offer.kind === "noengine" ? "Click an engine to play against it:" : "Or click another engine to play against it:"}</div>`);
			divs = divs.concat(others);
		}

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();

		let input = document.getElementById("play_elo_input");

		if (input) {
			let elo = typeof config.play_elo === "number" ? Math.round(config.play_elo) : config_io.defaults.play_elo;
			if (offer.kind === "skill") {				// The Skill Level typed last, else the middle of the scale of the engine.
				elo = typeof config.play_skill === "number" ? Math.round(config.play_skill) : Math.round((offer.min + offer.max) / 2);
			}
			input.value = Math.min(offer.max, Math.max(offer.min, elo)).toString();
			input.addEventListener("keydown", (event) => {
				if (event.key === "Enter" && this.play_box_elo(offer) !== null) {		// The colour is still to choose.
					this.play_box_message("Now click White, Black or Random.", "yellow");
				}
			});
			input.focus();
			input.select();
		}
	},

	play_box_showing: function() {						// Whether the box on screen is this one: it alone has this Cancel.
		return fullbox.style.display === "block" && document.getElementById("play_cancel") !== null;
	},

	remember_engine_elo: function() {

		// Called once the engine is ready: the lowest and the highest Elo that it has announced go in its entry of engines.json,
		// so that the lists of engines show them when it does not run. They are updated each time, as it may be another version.

		let offer = this.play_box_offer(false);

		if (offer.kind === "elo" || offer.kind === "maia3") {
			engineconfig[this.engine.filepath].elo = [offer.min, offer.max];
		} else {
			delete engineconfig[this.engine.filepath].elo;
		}
	},

	engine_elo_string: function(filepath) {

		// For the lists of engines: "Elo 1320 to 3190", or "" for an engine that has no such setting, or that has never run and
		// did not come with Nibbler-NG.

		let elo = engineconfig[filepath] && engineconfig[filepath].elo || bundled_engines.elo(filepath);

		if (!Array.isArray(elo) || typeof elo[0] !== "number" || typeof elo[1] !== "number") {
			return "";
		}

		return `Elo ${elo[0]} to ${elo[1]}`;
	},

	play_box_message: function(s, colour) {				// The colour is a class of nibbler.css: "red", "yellow"...
		let div = document.getElementById("play_box_message");
		if (div) {
			div.innerHTML = `<span class="${colour}">${SafeStringHTML(s)}</span>`;
		}
	},

	play_box_elo: function(offer) {

		// The Elo typed in the box, or the Skill Level, or null, with the reason shown in the box, if it is not a whole
		// number that the engine accepts.

		let input = document.getElementById("play_elo_input");
		let s = input ? input.value.trim() : "";
		let n = /^-?[0-9]+$/.test(s) ? parseInt(s, 10) : NaN;

		if (!Number.isSafeInteger(n) || n < offer.min || n > offer.max) {
			this.play_box_message(`Please enter a whole number from ${offer.min} to ${offer.max}.`, "red");
			return null;
		}

		return n;
	},

	play_box_switch_engine: function(filepath, for_maia) {

		// A click on another engine in the box does what the engine chooser does, then the box comes back. An engine that
		// Nibbler has never started gets its node limit box first (see engine_start()): the box comes back after the answer
		// (see fullbox_click()).
		// A click on Maia is a click on the engine that plays its networks, and the reverse: if that engine runs already,
		// the box alone changes.

		this.play_box_maia = for_maia ? true : false;

		if (filepath === this.engine.filepath) {
			this.draw_play_box();
			return;
		}

		this.hide_fullbox();
		this.switch_engine(filepath);

		if (fullbox.style.display === "block") {
			this.play_box_return = true;
		} else {
			this.draw_play_box();
		}
	},

	apply_play_box: function(colour) {					// The colour of the user: "w", "b", or anything else for a random one.

		let offer = this.play_box_offer();
		let strength = null;

		let typed = null;

		if (offer.kind === "noengine" || offer.kind === "gone" || offer.kind === "wait") {
			this.play_box_message("The engine is not ready.", "red");
			return;
		}

		if (offer.kind === "nomaia") {
			return;										// The box has no colour to click then, but be safe.
		}

		if (offer.kind === "elo" || offer.kind === "maia" || offer.kind === "maia3" || offer.kind === "skill") {

			typed = this.play_box_elo(offer);

			if (typed === null) {
				return;
			}

			if (offer.kind === "elo") {
				strength = {filepath: this.engine.filepath, kind: "elo", value: typed};
			} else if (offer.kind === "maia3" || offer.kind === "skill") {
				strength = {filepath: this.engine.filepath, kind: offer.kind, value: typed};
			} else {
				strength = {filepath: this.engine.filepath, kind: "maia", value: this.nearest_maia_level(offer.levels, typed)};
			}
		}

		if (colour !== "w" && colour !== "b") {
			colour = Math.random() < 0.5 ? "w" : "b";
		}

		// Once nobody can castle any more, a Chess960 position is an ordinary one, which any engine can play.

		let board = this.play_from_board ? this.tree.node.board : null;
		let abnormal = board !== null && board.normalchess === false && board.castling !== "";

		if (abnormal && !this.engine.in_960_mode()) {
			this.play_box_message("This engine does not play Chess960.", "red");
			return;
		}

		this.hide_fullbox();

		// Both forget the strength of the game before (see position_changed()).

		this.without_looker(() => board ? this.load_fen(board.fen(true), abnormal) : this.new_game());

		if (config.flip !== (colour === "b")) {
			this.toggle_flip();							// The user sits behind the pieces of the colour chosen.
		}

		if (typed !== null && offer.kind === "skill") {
			config.play_skill = typed;					// Offered again next time, as the Elo below.
		} else if (typed !== null) {
			config.play_elo = typed;					// Offered again next time.
		}

		this.play_strength = strength;
		this.play_game = true;

		this.ai_play_record = {						// For Play > AI game analysis..., once the game is over.
			root: this.tree.root,
			colour: colour,
			opponent: this.engine.id_name || path.basename(this.engine.filepath),
			strength: strength,
			filepath: this.engine.filepath,
			then: "",									// Another engine that went on with the game: see note_players().
		};

		this.set_behaviour(colour === "w" ? "play_black" : "play_white");
	},

	play_strength_active: function() {

		// Whether the search to come is a move of the game that the box started, at the strength chosen there: the engine of
		// that game, playing its colour. Not so for an analysis or a self-play, even in the middle of that game.

		return this.play_strength !== null &&
			   this.play_strength.filepath === this.engine.filepath &&
			   (config.behaviour === "play_white" || config.behaviour === "play_black");
	},

	play_strength_label: function() {					// For the status line: "Elo 1500", "Maia 1100", "Skill Level 5", or "".

		if (!this.play_strength_active()) {
			return "";
		}

		if (this.play_strength.kind === "skill") {
			return `Skill Level ${this.play_strength.value}`;
		}

		return `${this.play_strength.kind === "maia" ? "Maia" : "Elo"} ${this.play_strength.value}`;
	},

	play_game_result: function(node) {

		// For the status line, after the reason why a position ends the game (see node.terminal_reason()): the result seen
		// from the user, ": you win, 1-0", ": you lose, 0-1", ": draw, 1/2-1/2"... if the position is one of the game that
		// the box started, a variation played afterwards included. Else "": a game played with Play > Play this colour
		// alone, an opened PGN, a game resigned (see resign_play_game()), which is no longer that of the box.

		let reason = node.terminal_reason();
		let record = this.ai_play_record;

		if (!reason || !this.play_game || !record || record.root !== this.tree.root) {
			return "";
		}

		if (reason !== "Checkmate") {
			return ": draw, 1/2-1/2";					// Stalemate, Insufficient Material, 50 Move Rule, Triple Repetition.
		}

		let loser = node.board.active;					// The side to move is the side mated.
		let last = node.node_history().reverse().find(z => z.players);		// As play_record(): the mate may have been played by hand.
		let user = (last ? last.players : record).colour;

		return `: ${loser === user ? "you lose" : "you win"}, ${loser === "w" ? "0-1" : "1-0"}`;
	},

	play_record: function(root) {

		// The record of the game that the box started, if the tree of that root is its own, else null: who the players were, for
		// the PGN, the boxes of File > Game information... and of the menu Lichess, and the AI analysis. They are those of the
		// main line, hence of its last move that was played in the game (see note_players()). Since then, Play > Play this
		// colour may have gone on from an earlier one, with other colours or another engine (see play_this_colour()).

		let record = this.ai_play_record;

		if (!record || record.root !== root) {
			return null;
		}

		let last = GameNodes(root).reverse().find(node => node.players);

		return last ? Object.assign({}, record, last.players) : record;
	},

	play_game_running: function(node = this.tree.node) {

		// Whether a game that the box started is being played at that node: the engine plays one colour (Play > Play this
		// colour resumes the game after a halt, as it does its strength), and the game is not over there. Meanwhile nothing on
		// screen tells what the engine thinks: no arrow, no line in the infobox, no evaluation in the bar or the graph (see
		// draw()). Nor is the online API asked about the positions of the game (see NewHub()). A setting of the engine does
		// not end the game (see set_uci_option()), and what does asks first (see play_game_leave_ok()).
		//
		// Once the game is over, on the board (see play_game_moved()) or resigned, the moves that were played become the main
		// line, if the game was taken up again from an earlier position: the PGN saved, the AI analysis and the import to Lichess
		// take that line for the game. What was played after that position stays as a variation.

		return this.play_game &&
			   (config.behaviour === "play_white" || config.behaviour === "play_black") &&
			   !node.destroyed &&
			   !node.terminal_reason();
	},

	play_engine_turn: function() {

		// Whether the engine is to move in a game that the box started (see play_game_running()), whether it searches or the
		// book gives its move. Meanwhile the board refuses any click and any drag (see boardfriends_click() and 97_drag.js):
		// otherwise the user could move a piece of the engine in its place, and the move that the engine was searching, for
		// a position no longer on the board, would be dropped. A game of Play > Play this colour alone still lets the user
		// move the pieces of the engine, as it always has.

		if (!this.play_game_running()) {
			return false;
		}

		let active = this.tree.node.board.active;

		return (config.behaviour === "play_white" && active === "w") || (config.behaviour === "play_black" && active === "b");
	},

	play_move_wait: function() {

		// How long the move of the engine, or of the book for it, waits before it is played, in ms, in a game that the box
		// started (see play_game_running()). A human takes some time to answer, where an engine at a chosen strength
		// often answers at once, and Maia and the book always do. Each move waits for a time drawn at random between
		// play_delay_min and play_delay_max (config.json, no menu), counted from the last move on the board: nothing is
		// added to an engine that took longer. Any number from 0 to 60000 for each, the first not above the second, else
		// both defaults. Nothing for a game of Play > Play this colour alone, nor for a self-play.

		if (!this.play_game_running()) {
			return 0;
		}

		let min = config.play_delay_min;
		let max = config.play_delay_max;

		if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || min > max || max > 60000) {
			min = config_io.defaults.play_delay_min;
			max = config_io.defaults.play_delay_max;
		}

		let delay = min + Math.random() * (max - min);

		return Math.max(0, Math.round(this.position_change_time + delay - performance.now()));
	},

	play_game_leave_ok: function(node = this.tree.node) {

		// Called before what would end a game being played at that node. Asks the user, and ends the game if the answer is
		// yes, which shows the analysis again. Returns whether the action may go on. Nothing is asked if no game is played.

		if (!this.play_game_running(node)) {
			return true;
		}

		let ok = confirm(translate.t("Leave the game against the engine?"));
		this.play_game_answer_time = performance.now();		// The renderer waited for the answer: input made meanwhile waited too.

		if (!ok) {
			return false;
		}

		this.set_behaviour("halt");
		return true;
	},

	play_game_guard: function(fn, msg) {

		// Called by start.js for each call from the main process (a menu item or its shortcut), with the function that makes
		// it. Returns that function, or one that first asks if the call ends a game being played. A move to another node of
		// the tree asks in position_changed() instead, where it can still be undone. A new game, a deletion, another engine
		// or a box cannot, so they ask before anything is done. set_behaviour is Go, Halt, Auto-evaluate line, self-play...:
		// none of them is the behaviour of a game.

		let name = typeof msg === "string" ? msg : msg.fn;

		let enders = [
			"new_game", "new_960", "open", "load_fen_or_pgn_from_string", "load_lichess_game_from_string", "load_lichess_games",
			"load_lichess_daily_puzzle", "show_pgn_chooser", "show_play_box", "show_fast_engine_chooser", "show_extra_engines_box",
			"show_lichess_token_box", "show_sent_options", "show_error_log", "switch_engine", "restart_engine",
			"reload_engineconfig", "auto_weights", "disable_syzygy", "soft_engine_reset", "forget_analysis", "run_script",
			"delete_node", "set_behaviour",
			"new_mate_puzzle", "show_mate_puzzles_box",			// Play > Mate puzzles: a new game, and a box (see show_fullbox())
			"show_position_editor", "show_lichess_import_box", "show_lichess_study_box",
			"show_node_limit_box", "show_game_info_box",
		];

		if (!enders.includes(name)) {
			return fn;
		}

		return () => {
			if (name === "delete_node" && !this.tree.node.parent) {
				fn();									// At the root, it only deletes the moves after it (see tree.delete_node()).
				return;
			}
			if (!this.play_game_leave_ok()) {
				if (name === "switch_engine") {
					this.send_ack_engine();				// Puts back the check mark of Engine > Choose engine...
				}
				return;
			}
			fn();
		};
	},

	resign_play_game: function() {						// Called by the menu: Play > Resign.

		// The user loses the game being played (see play_game_running()), once a question is answered yes. As the PGN
		// standard has it, the result alone says so: the Result tag of the root, which make_pgn_string() keeps when the main
		// line does not end in checkmate or a draw, and which ends the moves of the PGN. The game then ends for good, as when
		// another one is opened (see position_changed()): the engine stops, its analysis shows again, and the strength of the
		// game is forgotten, so that Play > Play this colour plays at full strength. The moves that were played become the main
		// line, as after a checkmate (see play_game_running()), and the position on the board stays as it is.

		if (!this.play_game_running()) {				// The menu item is disabled then (see maybe_send_ack_play_game()), but be safe.
			return;
		}

		let ok = confirm(translate.t("Resign the game?"));
		this.play_game_answer_time = performance.now();		// As for the other question: see the wheel in 99_start.js.

		if (!ok || !this.play_game_running()) {
			return;
		}

		let result = config.behaviour === "play_black" ? "0-1" : "1-0";		// The engine plays Black: the user, White, loses.

		this.tree.promote_to_main_line();
		this.tree.root.tags.Result = result;
		this.tree.root.resigned_node = this.tree.node;						// The game stops there: see AiAnalysisMainLine().
		this.note_players();												// The user may have just changed sides, without a move.
		this.play_strength = null;
		this.play_game = false;
		this.set_behaviour("halt");
		this.set_special_message(`You resigned: ${result}`, "yellow", 5000);
	},

	take_back_node: function() {

		// Where Play > Take back move goes: to the position before the last move of the user, in a game that the box started.
		// Null if there is no such move. The position where such a game has ended on the board counts too (see play_game_moved()),
		// if the engine that runs is the one that played there.

		let record = this.ai_play_record;

		if (!this.play_game || !record || record.root !== this.tree.root) {
			return null;
		}

		let node = this.tree.node;
		let colour = record.colour;

		if (!this.play_game_running()) {
			let end = node.terminal_reason() ? node.players : null;
			if (!end || end.filepath !== this.engine.filepath || !this.engine.ever_received_readyok || this.engine.gone) {
				return null;
			}
			colour = end.colour;
		}

		while (node.parent && node.parent.board.active !== colour) {		// Over the reply of the engine, if it has come.
			node = node.parent;
		}

		return node.parent;
	},

	take_back_move: function() {						// Called by the menu: Play > Take back move.

		// The user has the move again, and the game goes on with the same colours, at the same strength, its analysis still
		// hidden. The moves taken back leave the tree: nothing in a PGN would say that they were. But one that others still follow
		// stays, as these were not taken back: a line tried by hand, or the end of a game taken up again from an earlier position.
		// What is played instead comes before it (see play_game_moved()). If the engine was searching its reply, it stops. A reply
		// that waits is dropped as well (see receive_bestmove() and maybe_setup_book_move()).

		let node = this.take_back_node();
		let record = this.ai_play_record;

		if (!node) {									// The menu item is disabled then (see below), but be safe.
			return;
		}

		if (!this.play_game_running()) {				// The game was over: it goes on as it was played there.
			record.colour = this.tree.node.players.colour;
			record.then = this.tree.node.players.then;
		}

		while (this.tree.node !== node) {
			if (this.tree.node.children.length > 0) {
				this.tree.prev();
			} else {
				this.tree.delete_node();				// Goes back as well.
			}
			this.tree.node.taken_back = true;			// A move was taken back there.
		}

		this.set_behaviour(record.colour === "w" ? "play_black" : "play_white");		// It is halted once the game is over.
		this.note_players();							// They may have changed since that move was played.
		this.position_changed();
	},

	play_game_moved: function() {

		// Called by move() once a move of that game, of the user or of the engine, is in the tree. Where a move was taken back, it
		// comes first: the game is what is played now.

		let node = this.tree.node;

		while (node.parent.taken_back && node.parent.children[0] !== node) {
			this.tree.promote();
		}

		node.parent.taken_back = false;

		if (node.terminal_reason()) {
			this.tree.promote_to_main_line();			// The end of the game. See play_game_running().
		}

		this.note_players();
	},

	note_players: function() {

		// The position on the board keeps the colour of the user and the engine that plays there: from an earlier move of the
		// game, Play > Play this colour may change them afterwards (see play_this_colour()).

		let record = this.ai_play_record;

		if (this.engine.filepath !== record.filepath) {			// Another engine, chosen since: it plays at full strength.
			record.then = this.engine.id_name || path.basename(this.engine.filepath);
		}

		this.tree.node.players = {colour: record.colour, then: record.then, filepath: this.engine.filepath};
	},

	maybe_send_ack_play_game: function() {

		// Called by spin(): tells the main process whether a game of the box is being played, when that changes, which
		// enables Play > Resign or not, and makes closing the window ask first or not. A game is played as long as
		// play_game_running() says so, which depends on the behaviour, the position and the game, so it is checked here
		// rather than at each of their changes. Play > Take back move is enabled in the same way.

		let running = this.play_game_running();

		if (running !== this.play_game_acked) {
			ipcRenderer.send("ack_play_game", running);
			if (this.play_game_acked) {
				this.looker.add_to_queue(this.tree.node);		// The game has just ended: held back until now.
			}
			this.play_game_acked = running;
		}

		let can_take_back = this.take_back_node() !== null;

		if (can_take_back !== this.take_back_acked) {
			ipcRenderer.send("ack_take_back", can_take_back);
			this.take_back_acked = can_take_back;
		}
	},

	sync_play_strength: function() {

		// Called by __go() before every search: sends the engine the strength chosen in the box if the search is a move of
		// that game, and takes it back if it is anything else. this.play_strength_sent says what the engine was last sent, and
		// which engine it was, as one that has been restarted or replaced has its own settings again.
		// A setoption sent during a search waits in the queue of the engine, which sends it before the next "go".

		let want = this.play_strength_active() ? this.play_strength : null;
		let sent = this.play_strength_sent;

		if (sent && sent.engine !== this.engine) {
			sent = null;
		}

		if (want && sent && want.kind === sent.kind && this.play_strength_intact(sent)) {

			if (want.value !== sent.value) {				// Another game against the same engine: only the value changes.
				if (want.kind === "elo") {
					this.engine.setoption("UCI_Elo", want.value);
				} else if (want.kind === "maia3") {
					this.engine.setoption("Elo", want.value);
				} else if (want.kind === "skill") {
					this.engine.setoption("Skill Level", want.value);
				} else {
					this.send_play_network(this.maia_filepath(want.value));
				}
			}

		} else {

			if (sent && (!want || want.kind !== sent.kind)) {
				if (sent.kind === "elo") {
					this.restore_engine_option("UCI_LimitStrength", false);
					this.restore_engine_option("UCI_Elo");
				} else if (sent.kind === "maia3") {
					this.restore_maia3_elo();
				} else if (sent.kind === "skill") {
					this.restore_engine_option("Skill Level");
				} else {
					this.send_play_network(this.engine_option_baseline("WeightsFile"));
				}
			}

			if (want) {
				if (want.kind === "elo") {
					this.engine.setoption("UCI_LimitStrength", true);
					this.engine.setoption("UCI_Elo", want.value);
				} else if (want.kind === "maia3") {
					this.engine.setoption("Elo", want.value);			// SelfElo and OppoElo with it.
				} else if (want.kind === "skill") {
					this.engine.setoption("Skill Level", want.value);
				} else {
					this.send_play_network(this.maia_filepath(want.value));
				}
			}
		}

		this.play_strength_sent = want ? {engine: this.engine, kind: want.kind, value: want.value} : null;
	},

	play_strength_synced: function() {

		// Whether the engine was last sent what the search to come needs: the strength of the game for one of its moves,
		// nothing for anything else (see behave()).

		let want = this.play_strength_active() ? this.play_strength : null;
		let sent = this.play_strength_sent;

		if (sent && sent.engine !== this.engine) {
			sent = null;
		}

		if (!want || !sent) {
			return want === sent;							// True if both are null.
		}

		return want.kind === sent.kind && want.value === sent.value;
	},

	play_strength_intact: function(sent) {

		// Whether the engine still has what the box gave it. Something else may have changed it since, such as Engine >
		// Weights > Lc0 WeightsFile... or a custom script: the strength of the game is then sent again as a whole.
		// Nothing can be told while options wait in the queue of the engine, which is taken as intact.

		if (this.engine.setoption_queue.length > 0) {
			return true;
		}

		let o = this.engine.sent_options;					// Keys in lowercase, values as strings.

		if (sent.kind === "elo") {
			return o["uci_limitstrength"] === "true" && o["uci_elo"] === sent.value.toString();
		}

		if (sent.kind === "maia3") {
			return o["elo"] === sent.value.toString();
		}

		if (sent.kind === "skill") {
			return o["skill level"] === sent.value.toString();
		}

		return o["weightsfile"] === this.maia_filepath(sent.value);
	},

	maia_filepath: function(level) {
		return path.join(bundled_maia_path, `maia-${level}.pb.gz`);
	},

	send_play_network: function(filepath) {

		// Gives Lc0 a network, then has it forget its search tree. Lc0 starts a new cache when its network changes, but it
		// keeps its tree, and a search of a position that is already in the tree answers from it: a Maia network asked for
		// one node would play the best move of the analysis made before, and an analysis would start from the choice of
		// the Maia network. ClearTree empties the tree at the next search.

		if (filepath === undefined) {
			return;
		}

		this.engine.setoption("WeightsFile", filepath);

		if (this.engine.known("ClearTree")) {
			this.engine.setoption("ClearTree", true);
		}
	},

	engine_option_baseline: function(name) {

		// The value that an option of the engine has when the box leaves it alone: the one that the user has set in
		// engines.json, else the default that the engine announced. Undefined if there is neither.

		let lower = name.toLowerCase();

		for (let [key, value] of Object.entries(engineconfig[this.engine.filepath].options)) {
			if (key.toLowerCase() === lower && value !== null && value !== undefined) {
				return value;
			}
		}

		let info = this.engine.known_options[lower];				// Such as "type string default <autodiscover>"

		if (typeof info !== "string") {
			return undefined;
		}

		let i = info.indexOf(" default ");

		if (i === -1) {
			return undefined;
		}

		let s = info.slice(i + " default ".length).trim();

		if (info.startsWith("type string") === false) {				// A string runs to the end of the line, any other value is one word.
			s = s.split(" ")[0];
		}

		return s;
	},

	restore_engine_option: function(name, fallback) {

		// Gives an option of the engine the value it had before the box changed it (see engine_option_baseline()).

		let value = this.engine_option_baseline(name);

		if (value === undefined) {
			value = fallback;
		}

		if (value !== undefined) {
			this.engine.setoption(name, value);
		}
	},

	restore_maia3_elo: function() {

		// The same for Maia-3, whose Elo sets SelfElo and OppoElo as well: Elo gets its value back, then SelfElo and OppoElo
		// get theirs if engines.json sets them, in its order, as when the engine started (see engine_send_all_options()).

		this.restore_engine_option("Elo");

		for (let [key, value] of Object.entries(engineconfig[this.engine.filepath].options)) {
			let lower = key.toLowerCase();
			if ((lower === "selfelo" || lower === "oppoelo") && value !== null && value !== undefined) {
				this.engine.setoption(key, value);
			}
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Fork: Play > AI game analysis...
	//
	// A finished game becomes a prompt for any AI chat, copied into the clipboard (see 77_ai_analysis.js). A box asks
	// who the player is, in which language and how the AI should answer, and whether the engine evaluates the whole game
	// first. If it does, the engine goes through the main line as Analysis > Auto-evaluate line does, from the start of
	// the game, with the limit chosen in the box and, for an engine that is not of the Lc0 family, one line (MultiPV 1),
	// which is faster; the MultiPV of the engine comes back afterwards. The box proposes seconds if the engine is limited by
	// time, as Arasan is: it ignores a limit in nodes, and would judge the game at a low depth. The prompt is made when the last
	// position is reached. Meanwhile, if a Lichess API token is set, the opening explorer of Lichess names the opening.
	//
	// The name and the Elo of the player are saved in config.json only if the user says so. Nothing is ever sent to an
	// AI by Nibbler-NG: the user pastes the prompt where they want.

	show_ai_box: function() {							// Called by the menu.

		if (this.ai_box && this.ai_box_showing()) {		// What was typed there would be lost.
			return;
		}

		let root = this.tree.root;
		let refusal = AiAnalysisRefusal(root);

		if (refusal) {
			alert(refusal);
			return;
		}

		if (!this.play_game_leave_ok()) {					// A game started again from a move of one that is over.
			return;
		}

		let record = this.play_record(root);
		let colour = record ? record.colour : "";

		if (!colour && typeof config.ai_player_name === "string" && config.ai_player_name) {	// The name saved is a player of a game loaded.
			let name = config.ai_player_name.toLowerCase();
			for (let c of ["White", "Black"]) {
				let tag = UnsafeStringHTML(root.tags[c]);
				if (typeof tag === "string" && tag.toLowerCase() === name) {
					colour = c === "White" ? "w" : "b";
				}
			}
		}

		let text = (v) => typeof v === "string" ? v : "";

		this.ai_box = {
			colour: colour,
			name: text(config.ai_player_name),
			elo: text(config.ai_player_elo),
			language: text(config.ai_language) || this.ai_language_name(),
			formal: config.ai_formal !== false,
			question: "",
			remember: config.ai_remember !== false,
			analyse: config.ai_analyse !== false,
			unit: config.ai_limit_unit === "seconds" || engineconfig[this.engine.filepath].limit_by_time ? "seconds" : "nodes",
		};

		this.ai_box.limit = this.ai_limit_text(this.ai_box.unit);

		this.draw_ai_box();
		this.ai_fetch_lichess_name();
	},

	ai_limit_text: function(unit) {						// The limit last used in that unit, for the field of the box.

		let n = unit === "seconds" ? config.ai_limit_seconds : config.ai_limit_nodes;

		if (!Number.isSafeInteger(n) || n < 1) {
			n = unit === "seconds" ? config_io.defaults.ai_limit_seconds : config_io.defaults.ai_limit_nodes;
		}

		return n.toString();
	},

	ai_language_name: function() {						// The language of the menus, in English, as the AI is told.

		let names = {
			"Français": "French", "Español": "Spanish", "Português": "Portuguese", "Deutsch": "German", "Norsk": "Norwegian",
			"Polski": "Polish", "Türkçe": "Turkish", "Русский": "Russian", "Українська": "Ukrainian", "Беларуская": "Belarusian",
			"繁體中文": "Traditional Chinese", "简体中文": "Simplified Chinese", "हिंदी": "Hindi", "বাংলা": "Bengali",
			"فارسی": "Persian", "עברית": "Hebrew", "العربية": "Arabic",
		};

		return names[config.language] || "English";
	},

	ai_fetch_lichess_name: function() {

		// With a Lichess API token and no name saved, the name field gets the name of the Lichess account, which is the
		// name advised: the player is then the same here and on Lichess.

		if (this.ai_box.name || !config.lichess_token || this.lichess_refusal() !== null) {
			return;
		}

		this.lichess_busy = true;

		this.lichess_fetch("https://lichess.org/api/account", "application/json", true).then(text => {
			let account = JSON.parse(text);
			let input = document.getElementById("ai_name");
			if (input && input.value.trim() === "" && account && typeof account.username === "string") {
				input.value = account.username;
			}
		}).catch(err => {
			console.log(err);								// The name is typed instead.
		}).finally(() => {
			this.lichess_busy = false;
		});
	},

	ai_box_showing: function() {
		return fullbox.style.display === "block" && document.getElementById("ai_cancel") !== null;
	},

	ai_box_read: function() {							// The fields of the box, into this.ai_box, before it is drawn again.

		if (!this.ai_box || !this.ai_box_showing()) {
			return;
		}

		for (let key of ["name", "elo", "language", "question", "limit"]) {
			let input = document.getElementById(`ai_${key}`);
			if (input) {
				this.ai_box[key] = input.value;
			}
		}
	},

	draw_ai_box: function(message = "", colour = "yellow") {

		// Short lines: the box does not wrap text (white-space: pre) and hides what overflows. A choice shows the one taken
		// between brackets, the others in blue, to click.

		let b = this.ai_box;

		let choice = (id, label, chosen) => chosen ? `<span class="green">[${label}]</span>` : `<span id="${id}" class="blue">${label}</span>`;
		let field = (key, cls) => `<input id="ai_${key}" class="ai_input${cls ? " " + cls : ""}" type="text" value="${SafeStringHTML(b[key])}">`;

		let engine;

		if (this.engine.filepath && this.engine.ever_received_readyok) {
			let name = this.engine.id_name || path.basename(this.engine.filepath);
			engine = `the engine that runs, ${SafeStringHTML(name)}`;
		} else {
			engine = "no engine is running (Engine > Choose engine...)";
		}

		let divs = [];

		divs.push(`<div class="infoline green">AI analysis of your game</div>`);
		divs.push(`<div class="infoline">Nibbler-NG writes a prompt for any AI chat, with the game and the figures of the engine.<br>` +
				  `It goes into the clipboard: paste it into the AI of your choice.</div>`);

		divs.push(`<div class="infoline">Your name:<br>${field("name")}<br><span class="gray">Your Lichess name is the one advised.</span></div>`);
		divs.push(`<div class="infoline">Your Elo, roughly (optional):<br>${field("elo")}</div>`);
		divs.push(`<div class="infoline">Your colour: ${choice("ai_colour_w", "White", b.colour === "w")} | ` +
				  `${choice("ai_colour_b", "Black", b.colour === "b")} | ${choice("ai_colour_n", "Neither, comment both sides", b.colour === "")}</div>`);
		divs.push(`<div class="infoline">Remember my name and Elo on this computer: ${choice("ai_remember_y", "Yes", b.remember)} | ` +
				  `${choice("ai_remember_n", "No", !b.remember)}</div>`);

		divs.push(`<div class="infoline">Language of the answer:<br>${field("language")}</div>`);
		divs.push(`<div class="infoline">The AI speaks to you: ${choice("ai_address_i", "informally (tu, du)", !b.formal)} | ` +
				  `${choice("ai_address_f", "formally (vous, Sie)", b.formal)}</div>`);
		divs.push(`<div class="infoline">What do you want to understand? (optional)<br>${field("question", "ai_wide")}</div>`);

		divs.push(`<div class="infoline">Evaluate the whole game first, with ${engine}:<br>` +
				  `${choice("ai_analyse_y", "Yes", b.analyse)} | ${choice("ai_analyse_n", "No, use the evaluations already there", !b.analyse)}</div>`);

		if (b.analyse) {
			divs.push(`<div class="infoline">Limit for each position:<br>${field("limit")} ` +
					  `${choice("ai_unit_nodes", "nodes", b.unit === "nodes")} | ${choice("ai_unit_seconds", "seconds", b.unit === "seconds")}</div>`);
		}

		divs.push(`<div class="infoline"><span id="ai_go" class="blue">${b.analyse ? "Evaluate, then copy the prompt" : "Copy the prompt"}</span> | ` +
				  `<span id="ai_cancel" class="red">Cancel</span></div>`);
		divs.push(`<div id="ai_message" class="infoline">${message ? `<span class="${colour}">${SafeStringHTML(message)}</span>` : "&nbsp;"}</div>`);

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();

		for (let input of document.querySelectorAll(".ai_input")) {
			input.addEventListener("keydown", (event) => {
				if (event.key === "Enter") {
					this.apply_ai_box();
				}
			});
		}
	},

	ai_box_choose: function(what, value) {				// A click on a choice of the box.

		if (!this.ai_box) {
			return;
		}

		this.ai_box_read();

		let b = this.ai_box;

		switch (what) {
		case "colour":
			b.colour = value === "w" || value === "b" ? value : "";
			break;
		case "remember":
			b.remember = value === "y";
			break;
		case "address":
			b.formal = value === "f";
			break;
		case "analyse":
			b.analyse = value === "y";
			break;
		case "unit":
			if (b.unit !== value) {								// The limit of the other unit, as last used.
				b.unit = value === "seconds" ? "seconds" : "nodes";
				b.limit = this.ai_limit_text(b.unit);
			}
			break;
		}

		this.draw_ai_box();
	},

	apply_ai_box: function() {

		if (!this.ai_box) {
			return;
		}

		this.ai_box_read();

		let b = this.ai_box;
		let root = this.tree.root;

		let refusal = AiAnalysisRefusal(root);				// The game may have changed since the box opened, but be safe.
		if (refusal) {
			this.draw_ai_box(refusal, "red");
			return;
		}

		let limit = null;

		if (b.analyse) {

			let s = b.limit.trim().replace(/[ ,_]/g, "");
			let n = /^[0-9]+$/.test(s) ? parseInt(s, 10) : NaN;

			if (!Number.isSafeInteger(n) || n < 1 || (b.unit === "seconds" && n > 3600)) {
				this.draw_ai_box(b.unit === "seconds" ? "Please enter a whole number of seconds, from 1 to 3600." :
														"Please enter a whole number of nodes, 1 or more.", "red");
				return;
			}

			if (!this.engine.filepath || this.engine.gone || !this.engine.ever_received_uciok || !this.engine.ever_received_readyok) {
				this.draw_ai_box("No engine is ready. Choose one with Engine > Choose engine..., or answer No.", "red");
				return;
			}

			// An engine of the Lc0 family keeps its many lines and, without a GPU, takes minutes a position at the
			// default limit: the evaluation is for Stockfish and the like.

			if (this.engine.leelaish) {
				this.draw_ai_box("Lc0 is too slow for this. Load Stockfish (Engine > Choose known engine...), or answer No.", "red");
				return;
			}

			limit = n;
		}

		// What the box remembers. The name and the Elo only if the user says so, and they are forgotten otherwise.

		config.ai_language = b.language.trim();
		config.ai_formal = b.formal;
		config.ai_analyse = b.analyse;
		config.ai_remember = b.remember;

		if (b.analyse) {
			if (!engineconfig[this.engine.filepath].limit_by_time) {		// Else the seconds are for this engine, not for the others.
				config.ai_limit_unit = b.unit;
			}
			if (b.unit === "seconds") {
				config.ai_limit_seconds = limit;
			} else {
				config.ai_limit_nodes = limit;
			}
		}

		config.ai_player_name = b.remember ? b.name.trim() : "";
		config.ai_player_elo = b.remember ? b.elo.trim() : "";
		this.save_config();

		let record = this.play_record(root);

		this.ai_answers = {
			root: root,
			side: b.colour,
			name: b.name.trim(),
			elo: b.elo.trim(),
			language: b.language.trim() || "English",
			formal: b.formal,
			question: b.question.trim(),
			record: record,
		};

		this.ai_box = null;
		this.hide_fullbox();

		this.ai_start_opening(root);

		if (!b.analyse) {
			this.ai_finish(null);
			return;
		}

		// The run: from the start of the game, as Analysis > Auto-evaluate line does from the position on screen.

		if (this.tree.goto_root()) {
			this.position_changed(false, true);
		}

		let multipv = !this.engine.leelaish && this.engine.known("MultiPV");

		this.ai_run = {
			engine: this.engine,
			root: root,
			limit: b.unit === "seconds" ? limit * 1000 : limit,
			by_time: b.unit === "seconds",
			text: b.unit === "seconds" ? `${limit} second${limit === 1 ? "" : "s"}` : `${limit} node${limit === 1 ? "" : "s"}`,
			name: this.engine.id_name || path.basename(this.engine.filepath),
			multipv: multipv,
			done: false,
		};

		if (multipv) {
			this.engine.setoption("MultiPV", 1);
		}

		this.set_special_message("Evaluating the game for the AI analysis...", "blue", 5000);
		this.set_behaviour("auto_analysis");
	},

	ai_run_active: function() {						// Whether the search to come is one of the run.
		return this.ai_run !== null && this.ai_run.engine === this.engine && config.behaviour === "auto_analysis";
	},

	ai_run_end: function() {

		// Called by set_behaviour_direct() when the run leaves Auto-evaluate line: at the end of the game (done), or because
		// the user stopped it or did something else. The MultiPV of the engine comes back, if it is still the same engine.

		let run = this.ai_run;
		this.ai_run = null;

		if (run.multipv && run.engine === this.engine) {
			this.restore_engine_option("MultiPV", 1);
		}

		if (run.done && this.tree.root === run.root) {
			this.ai_finish(run);
		} else {
			this.ai_opening = null;						// Lichess is asked nothing more: see ai_start_opening().
			this.set_special_message("AI analysis stopped: no prompt was copied.", "yellow", 5000);
		}
	},

	ai_start_opening: function(root) {

		// The name of the opening, asked of the masters database of the Lichess opening explorer. Without an API token, nothing
		// is asked, as for the explorers themselves (see toggle_looker_api()). Lichess plays the moves that it gets, and answers
		// with the last name that it knows on the way: a single request gives the name. No opening that it names is longer than
		// 36 half-moves, so it gets 40 at most. The move that led to this opening is then found by halves, with 6 more requests at
		// most, one after the other. Not asked for a game whose tags name its opening already (Lichess writes it in the PGN of
		// its games), unless its moves have changed and the user has not typed this name (see tag_outdated()). The prompt may wait
		// for all this, which has 10 seconds. If the first request fails, or if nothing could be asked at all, as after a 429 (see
		// lichess_refusal()), the final box tells why. If another one fails, the name is there, and the prompt does without the
		// move.

		if (this.ai_opening && this.ai_opening.asking && this.ai_opening.root === root) {
			return;										// The box was opened again meanwhile: the answer will do.
		}

		this.ai_opening = null;

		if (!config.lichess_token || (root.tags.Opening && root.tags.Opening !== "?" && !tag_outdated(root, "Opening"))) {
			return;
		}

		let line = GameLine(root, 40);
		let refusal = this.lichess_refusal();

		if (refusal) {
			this.ai_opening = {root, line, promise: Promise.resolve({error: refusal})};
			return;
		}

		let nodes = AiAnalysisMainLine(root).slice(0, 41);
		let moves = nodes.slice(1).map(node => node.move);
		let signal = AbortSignal.timeout(10000);

		this.lichess_busy = true;

		let found = null;
		let asked = {root, line, asking: true, promise: null};

		this.ai_opening = asked;

		let opening_after = async (plies) => {			// The name that the first half-moves of the game lead to, or null.

			let play = moves.slice(0, plies).join(",");
			let text = await this.lichess_fetch(`https://explorer.lichess.org/masters?topGames=0&moves=0&play=${play}`, "application/json", true, {signal});
			let o = this.lichess_parse(text, false, () => true)[0];

			if (!o.opening || typeof o.opening.name !== "string") {
				return null;
			}

			return {eco: typeof o.opening.eco === "string" ? o.opening.eco : "", name: o.opening.name};
		};

		asked.promise = (async () => {

			let too_few = 0;							// The name is not reached after so many half-moves...
			let enough = moves.length;					// ...and it is after so many.

			found = await opening_after(enough);

			while (found && enough - too_few > 1) {

				if (this.tree.root !== root || this.ai_opening !== asked || !config.lichess_token) {
					return found;							// The evaluation was stopped (see ai_run_end()), or the token removed.
				}

				let plies = Math.floor((too_few + enough) / 2);
				let o = await opening_after(plies);

				if (o && o.eco === found.eco && o.name === found.name) {
					enough = plies;
				} else {
					too_few = plies;
				}
			}

			if (found) {
				found.after = AiAnalysisMoveLabel(nodes[enough - 1].board, nodes[enough].move);
			}

			return found;

		})().catch(err => {
			console.log(err);
			return found || {error: err.message};
		}).finally(() => {
			this.lichess_busy = false;
			asked.asking = false;
		});
	},

	ai_finish: function(run) {

		// Makes the prompt and copies it into the clipboard, once Lichess has named the opening, if it was asked.

		let answers = this.ai_answers;

		if (!answers || answers.root !== this.tree.root) {
			return;
		}

		let asked = this.ai_opening && this.ai_opening.root === answers.root ? this.ai_opening : null;
		let waiting = asked ? asked.promise : Promise.resolve(null);

		let guard = this.box_guard("the box of the AI analysis, whose prompt is in the clipboard");		// Fork

		if (asked) {
			this.set_special_message("Asking Lichess for the name of the opening...", "blue", Infinity);
		}

		waiting.then(opening => {

			if (answers !== this.ai_answers) {				// The box was opened again meanwhile: another prompt is on its way.
				return;
			}

			this.set_special_message("");

			if (answers.root !== this.tree.root || AiAnalysisRefusal(answers.root)) {			// Another game, or moves taken back.
				this.set_special_message("AI analysis stopped: no prompt was copied.", "yellow", 5000);
				return;
			}

			if (asked && asked.line !== GameLine(answers.root, 40)) {
				opening = {error: "the moves of the game have changed."};
			}

			let template;

			try {
				template = fs.readFileSync(AI_ANALYSIS_TEMPLATE, "utf8");
			} catch (err) {
				alert(`Could not read ${AI_ANALYSIS_TEMPLATE}: ${err.message}`);
				return;
			}

			let record = answers.record;
			let opponent = "";
			let opponent_engine = "";
			let opponent_elo = "";

			if (record && answers.side === record.colour) {
				let st = record.strength;
				opponent_engine = record.opponent;
				if (st && st.kind === "elo") {
					opponent = `the engine ${record.opponent}, set by Nibbler-NG to play at about ${st.value} Elo (UCI_Elo)`;
					opponent_engine = `${record.opponent}, ${st.value} Elo`;
					opponent_elo = st.value.toString();
				} else if (st && st.kind === "maia3") {
					opponent = `the engine ${record.opponent}, set by Nibbler-NG to play at about ${st.value} Elo (its option Elo, as in Maia-3)`;
					opponent_engine = `${record.opponent}, ${st.value} Elo`;
					opponent_elo = st.value.toString();
				} else if (st && st.kind === "skill") {
					opponent = `the engine ${record.opponent}, set by Nibbler-NG to its Skill Level ${st.value}, a level of its own, not an Elo`;
					opponent_engine = `${record.opponent}, Skill Level ${st.value}`;
				} else if (st && st.kind === "maia") {
					opponent = `the Maia network ${st.value}, played by ${record.opponent}: it plays like Lichess players ` +
							   `rated about ${st.value}, without searching`;
					opponent_engine = `Maia ${st.value}`;
					opponent_elo = st.value.toString();
				} else {
					opponent = `the engine ${record.opponent}, at full strength`;
				}
				if (record.then) {
					opponent += `; the player then chose another engine, ${record.then}, which went on with the game at full strength`;
					opponent_engine += `, then ${record.then}`;
				}
			}

			let engine_name = "";
			let engine_line = "";

			if (run) {
				engine_name = `${run.name} at ${run.text} per position${run.multipv ? ", one line (MultiPV 1)" : ""}`;
				engine_line = `Engine: ${run.name}, ${run.text} per position${run.multipv ? ", one line (MultiPV 1)" : ""}.`;
			} else {
				engine_name = "the evaluations already in Nibbler-NG, whose depth may vary from move to move";
				engine_line = "Engine: the evaluations already in Nibbler-NG; their depth may vary from move to move.";
			}

			let result = AiAnalysisPrompt({
				root: answers.root,
				side: answers.side,
				name: answers.name,
				elo: answers.elo,
				language: answers.language,
				formal: answers.formal,
				question: answers.question,
				opponent: opponent,
				opponent_engine: opponent_engine,
				opponent_limited: Boolean(opponent_engine && record.strength),
				opponent_elo: opponent_elo,
				played_here: record !== null,
				engine_name: engine_name,
				engine_line: engine_line,
				opening: opening && opening.name ? opening : null,
				book: this.book,
				template: template,
			});

			this.ai_last_prompt = result.text;
			clipboard_write(result.text);

			if (this.play_game_running()) {				// Taken up again meanwhile: the box would end it, for nothing that matters more.
				this.set_special_message("The prompt of the AI analysis is in the clipboard.", "blue", 10000);
			} else {
				guard(() => {
					if (answers === this.ai_answers) {			// The box that guard() waited for may have been this one, answered again.
						this.show_ai_done_box(result.data, opening, run !== null);
					}
				});
			}
		});
	},

	show_ai_done_box: function(data, opening, evaluated) {		// evaluated: whether the engine has just evaluated the whole game.

		let divs = [];

		divs.push(`<div class="infoline green">AI analysis of your game</div>`);

		// Without any evaluation, the prompt has no figure. The position that ends the game counts as evaluated, but has none.

		let contents = data.any_eval ? "the game and the figures of the engine included" : "the game included, without any figure of an engine";

		divs.push(`<div class="infoline">The prompt is in the clipboard: paste it into the AI chat of your choice.<br>` +
				  `${this.ai_last_prompt.length} characters, ${contents}.</div>`);
		divs.push(`<div class="infoline">Moves evaluated: ${data.any_eval ? data.plies_evaluated : 0} of ${data.plies}.</div>`);

		// The engine judges a move, weak or not, only if the positions before and after it are both evaluated (see
		// AiAnalysisData()): every move after the evaluation of the whole game, none in a game just played against the
		// engine, which only searched at its own turn. The box says how many, of the user's moves if their colour is known,
		// so that "no weak move" is never read where the engine judged nothing.

		let side = this.ai_answers ? this.ai_answers.side : "";
		let judged = side ? data.player_judged : data.judged;
		let total = side ? data.player_moves : data.plies;

		if (judged < total) {
			divs.push(`<div class="infoline yellow">${side ? "Your moves" : "Moves"} judged by the engine: ${judged} of ${total}.` +
					  (evaluated ? "" : `<br>To have them all judged, answer Yes to "Evaluate the whole game first".`) + `</div>`);
		}

		if (side && (judged > 0 || total === 0)) {
			let weak = data.weak_of_player;
			let label = judged < total ? "Your weak moves among them:" : "Your weak moves:";
			// A few moves a line, none cut in two.
			let lines = [];
			let line = label;
			if (weak.length === 0) {
				line += " none";
			}
			weak.forEach((w, i) => {
				let item = " " + w + (i < weak.length - 1 ? "," : "");
				if (line.length + item.length > 60 && line.trim() !== label) {
					lines.push(line);
					line = "   ";
				}
				line += item;
			});
			lines.push(line + ".");
			divs.push(`<div class="infoline">${lines.map(l => SafeStringHTML(l)).join("<br>")}</div>`);
		}

		if (opening && opening.name) {
			divs.push(`<div class="infoline">Opening, named by Lichess: ${SafeStringHTML(opening.eco)} ${SafeStringHTML(opening.name)}.</div>`);
		} else if (opening && opening.error) {
			divs.push(`<div class="infoline yellow">The opening was not named: ${SafeStringHTML(opening.error)}</div>`);
		}

		divs.push(`<div class="infoline">An AI can still be wrong: check what it says on the board.</div>`);
		divs.push(`<div class="infoline"><span id="ai_copy_again" class="blue">Copy again</span> | <span id="ai_close" class="blue">Close</span></div>`);

		fullbox_content.innerHTML = `<div class="wrapped">${divs.join("")}</div>`;		// The name of an opening may be long.
		this.show_fullbox();
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Engine-related acks...

	send_ack_engine: function() {
		this.engine.send_ack_engine();
	},

	send_ack_setoption: function(name) {
		this.engine.send_ack_setoption(name);
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Misc engine methods...

	soft_engine_reset: function() {
		this.set_behaviour("halt");					// Will cause "stop" to be sent.
		this.engine.send_ucinewgame();				// Must happen after "stop" is sent.
	},

	forget_analysis: function() {
		arbiter.forget();							// Fork
		CleanTree(this.tree.root);
		this.tree.node.table.autopopulate(this.tree.node);
		this.set_behaviour("halt");					// Will cause "stop" to be sent.
		this.engine.send_ucinewgame();				// Must happen after "stop" is sent.
		this.engine.suppress_cycle_info = this.info_handler.engine_cycle;		// Ignore further info updates from this cycle.
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// UCI options...

	set_uci_option: function(name, val, save_to_cfg = false, blue_text = true) {

		// Note that all early returns from this function need to send an ack
		// of the prevailing value to fix checkmarks in the main process.

		if (!this.engine.ever_received_uciok) {									// Correct leelaish flag not yet known.
			alert(messages.too_soon_to_set_options);
			this.engine.send_ack_setoption(name);
			return;
		}

		if (this.engine.leelaish && name.toLowerCase() === "multipv") {
			this.set_special_message("MultiPV should be 500 for this engine", "blue");
			this.engine.send_ack_setoption(name);
			return;
		}

		if (!this.engine.known(name)) {
			this.set_special_message(`${name} not known by this engine`, "blue");
			this.engine.send_ack_setoption(name);
			return;
		}

		if (save_to_cfg) {
			if (val === null || val === undefined) {
				delete engineconfig[this.engine.filepath].options[name];
			} else {
				engineconfig[this.engine.filepath].options[name] = val;
			}
		}

		if (val === null || val === undefined) {
			val = "";
		}

		// Fork: a setting does not end a game started by Play > Play against an engine... During a search of the engine,
		// the setoption waits in its queue and is sent before its next move (see engine.send()).

		if (!this.play_game_running()) {
			this.set_behaviour("halt");
		}
		let sent = this.engine.setoption(name, val);							// Will ack the new value.
		if (blue_text) {
			this.set_special_message(sent, "blue");
		}
	},

	set_uci_option_permanent: function(name, val) {
		this.set_uci_option(name, val, true);
	},

	set_uci_option_permanent_and_cleartree: function(name, val) {
		this.set_uci_option(name, val, true);
		if (this.engine.leelaish) {
			this.set_uci_option("ClearTree", true, false, false);
		}
	},

	disable_syzygy: function() {
		delete engineconfig[this.engine.filepath].options["SyzygyPath"];
		this.restart_engine();		// Causes the correct ack to be sent.
	},

	auto_weights: function() {
		delete engineconfig[this.engine.filepath].options["EvalFile"];
		delete engineconfig[this.engine.filepath].options["WeightsFile"];
		this.restart_engine();		// Causes the correct acks to be sent.
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Engine startup...

	reload_engineconfig: function() {
		[load_err2, engineconfig] = engineconfig_io.load();
		if (load_err2) {
			alert(load_err2);
		}
		this.restart_engine();
	},

	switch_engine: function(filename) {
		this.set_behaviour("halt");
		if (this.engine_start(filename)) {
			config.path = filename;
		} else {
			alert(this.missing_files_text(filename) || "Failed to start this engine.");
			this.engine.send_ack_engine();
		}
	},

	restart_engine: function() {
		this.engine.warn_send_fail = false;			// Don't want "send failed" warnings from old engine any more.
		this.set_behaviour("halt");
		if (this.engine_start(config.path)) {
			// pass
		} else {
			alert(this.missing_files_text(config.path) || "Failed to restart the engine.");
			this.engine.send_ack_engine();
		}
	},

	start_bundled_engine: function() {

		// Fork: called at startup when no engine has been chosen yet (empty config.path). Starts the first engine that
		// came with Nibbler and can run here (see bundled_engines.js), and makes it the chosen engine, as switch_engine()
		// does. An engine that lacks a runtime is skipped, and the reason is shown after the start, since a successful
		// engine_start() clears the log. The node limit of each other engine that can run is then asked, one box per
		// engine, after the box of the engine started, so that they are ready when chosen (see show_next_node_limit_chooser()).
		// An extra engine is left alone: it is neither started here nor asked about, and gets its box when first chosen.
		// An engine that the user built with a script of Nibbler-NG is treated as one that came with it.

		let skipped = [];
		let tried = false;
		let started = false;

		for (let o of bundled_engines.list()) {
			if (o.extra) {
				continue;
			}
			if (bundled_engines.missing_files(o.filepath).length > 0) {
				skipped.push(o.filepath);
				continue;
			}
			if (started) {
				if (!engineconfig[o.filepath]) {
					this.node_limit_queue.push(o.filepath);
				}
				continue;
			}
			tried = true;
			if (this.engine_start(o.filepath, true)) {
				config.path = o.filepath;
				started = true;
			}
		}

		if (!tried) {
			this.engine_start(config.path, true);			// Nothing could be started: the usual "Engine not found" message.
		}

		for (let filepath of skipped) {
			this.err_receive(`<span class="blue">${SafeStringHTML(this.missing_files_text(filepath))}</span>`);
			this.err_receive("");
		}

		if (fullbox.style.display !== "block") {			// No box for the engine started, which already had its entry
			this.show_next_node_limit_chooser();
		}
	},

	missing_files_text: function(filepath) {

		// Fork: why an engine that came with Nibbler cannot start on this machine, or "" (see bundled_engines.js).

		let missing = bundled_engines.missing_files(filepath);

		if (missing.length === 0) {
			return "";
		}

		let name = bundled_engines.name(filepath) || path.basename(filepath);

		return `${name}: Windows does not have ${missing.join(", ")}. ${messages.bundled_engine_runtime}`;
	},

	engine_start: function(filepath, blue_fail) {

		if (!filepath || typeof filepath !== "string" || fs.existsSync(filepath) === false) {
			if (blue_fail && !load_err1 && !load_err2) {
				this.err_receive(`<span class="blue">${messages.engine_not_present}</span>`);
				this.err_receive("");
			}
			return false;
		}

		// Fork: an engine that came with Nibbler, but lacks a runtime on this machine, would die at once without a word.

		if (bundled_engines.missing_files(filepath).length > 0) {
			if (blue_fail && !load_err1 && !load_err2) {
				this.err_receive(`<span class="blue">${SafeStringHTML(this.missing_files_text(filepath))}</span>`);
				this.err_receive("");
			}
			return false;
		}

		let args = engineconfig[filepath] ? engineconfig[filepath].args : bundled_engines.newentry(filepath).args;

		let new_engine = NewEngine(this);
		let success = new_engine.setup(filepath, args, this);

		if (success === false) {
			if (blue_fail && !load_err1 && !load_err2) {
				this.err_receive(`<span class="blue">${messages.engine_failed_to_start}</span>`);
				this.err_receive("");
			}
			return false;
		}

		this.engine.shutdown();
		this.engine = new_engine;					// Don't reuse engine objects, not even the dummy object. There are sync issues due to fake "go"s.

		let new_entry = false;

		if (!engineconfig[this.engine.filepath]) {
			engineconfig[this.engine.filepath] = bundled_engines.newentry(this.engine.filepath);		// Fork: newentry(), plus the settings of an engine that came with Nibbler
			console.log(`Creating new entry in engineconfig for ${filepath}`);
			new_entry = true;
		}

		this.engine.send("uci");

		this.send_ack_node_limit(false);			// Ack the node limits that are set in engineconfig[this.engine.filepath]
		this.send_ack_node_limit(true);

		this.send_ack_limit_by_time();				// Also ack the limit_by_time boolean for that menu item.

		this.info_handler.reset_engine_info();
		this.info_handler.must_draw_infobox();		// To display the new stderr log that appears.

		if (new_entry) {
			this.show_node_limit_chooser();			// The new entry has a node limit of 1 (see engineconfig_io.newentry()). Offer to change it.
		}

		return true;
	},

	engine_send_all_options: function() {			// The engine should never have been given a "go" before this.

		// Options that are sent regardless of whether the engine seems to know about them...

		let forced_engine_options = this.engine.leelaish ? forced_lc0_options : forced_ab_options;
		for (let [key, value] of Object.entries(forced_engine_options)) {
			this.engine.setoption(key, value);
		}

		// Standard options... only sent if the engine has said it knows them...

		let standard_engine_options = this.engine.leelaish ? standard_lc0_options : standard_ab_options;
		for (let [key, value] of Object.entries(standard_engine_options)) {
			if (this.engine.known(key)) {
				this.engine.setoption(key, value);
			}
		}

		// Now send user-selected options. Thus, the user can override anything above.

		let options = engineconfig[this.engine.filepath].options;
		let keys = Object.keys(options);

		keys.sort((a, b) => {		// "It is recommended to set Hash after setting Threads."
			if (a.toLowerCase() === "hash" && b.toLowerCase() !== "hash") return 1;
			if (a.toLowerCase() !== "hash" && b.toLowerCase() === "hash") return -1;
			return 0;
		});

		for (let key of keys) {
			this.engine.setoption(key, options[key]);
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Tree manipulation methods...

	move: function(s) {							// It is safe to call this with illegal moves.

		if (typeof s !== "string") {
			console.log(`hub.move(${s}) - bad argument`);
			return false;
		}

		let board = this.tree.node.board;
		let source = Point(s.slice(0, 2));

		if (!source) {
			console.log(`hub.move(${s}) - invalid source`);
			return false;
		}

		// First deal with old-school castling in Standard Chess...

		s = board.c960_castling_converter(s);

		// If a promotion character is required and not present, show the promotion chooser and return
		// without committing to anything.

		if (s.length === 4) {
			if ((board.piece(source) === "P" && source.y === 1) || (board.piece(source) === "p" && source.y === 6)) {
				let illegal_reason = board.illegal(s + "q");
				if (illegal_reason) {
					console.log(`hub.move(${s}) - ${illegal_reason}`);
					this.explain_illegal_move(illegal_reason);		// Fork
				} else {
					this.show_promotiontable(s);
				}
				return false;
			}
		}

		// The promised legality check...

		let illegal_reason = board.illegal(s);
		if (illegal_reason) {
			console.log(`hub.move(${s}) - ${illegal_reason}`);
			this.explain_illegal_move(illegal_reason);				// Fork
			return false;
		}

		// Fork: a move played during the evaluation of the game for the AI analysis ends it, and nothing is copied, as a move
		// through the game does. Auto-evaluate line would go on from the new position, to the end of a line that is not the
		// game, or past a position of the game left half evaluated.

		if (this.ai_run) {
			this.set_behaviour("halt");
		}

		let in_play_game = this.play_game_running();	// Fork

		this.tree.make_move(s);

		if (in_play_game) {
			this.play_game_moved();						// Fork
		}

		this.position_changed();
		this.lichess_daily_judge();						// Fork: says whether a move of the puzzle of the day is right.
		return true;
	},

	explain_illegal_move: function(reason) {

		// Fork: called by move() for a move that it refuses. The status bar says "Check!", and nothing else, if the king is the
		// reason, which nothing on the board tells: the piece is pinned, the king would go to an attacked square, the move does not
		// parry the check, or the king would castle out of, through or into check. See illegal() in 40_position.js. After a
		// checkmate or a stalemate, it says already why no move is left.

		if (this.tree.node.board.no_moves()) {
			return;
		}

		if (reason === "king in check" || reason === "king ends in check" || reason.startsWith("cannot castle [")) {
			this.set_special_message("Check!", "yellow", 3000, this.tree.node);
		}
	},

	random_move: function() {
		let legals = this.tree.node.board.movegen();
		if (legals.length > 0) {
			this.move(RandChoice(legals));
		}
	},

	play_info_index: function(n) {

		let line_starts = this.info_handler.info_clickers.filter(o => o.is_start);

		if (n < line_starts.length) {

			let move = line_starts[n].move;

			let table_move = this.tree.node.table.moveinfo[move];

			if (table_move && table_move.__touched) {		// Allow this to happen if the move is touched
				this.move(move);
			} else if (config.looker_api) {					// Allow this to happen if the move is in the selected API database
				let db_entry = this.looker.lookup(config.looker_api, this.tree.node.board);
				if (db_entry && db_entry.moves[move]) {
					this.move(move);
				}
			}
		}
	},

	// Note that the various tree.methods() return whether or not the current node changed.

	return_to_lock: function() {
		if (config.behaviour === "analysis_locked") {
			if (this.tree.set_node(this.leela_lock_node)) {		// Fool-proof against null / destroyed.
				this.position_changed(false, true);
			}
		}
	},

	prev: function() {
		if (this.tree.prev()) {
			this.position_changed(false, true);
		}
	},

	next: function() {
		if (this.tree.next()) {
			this.position_changed(false, true);
		}
	},

	goto_root: function() {
		if (this.tree.goto_root()) {
			this.position_changed(false, true);
		}
	},

	goto_end: function() {
		if (this.tree.goto_end()) {
			this.position_changed(false, true);
		}
	},

	previous_sibling: function() {
		if (this.tree.previous_sibling()) {
			this.position_changed(false, true);
		}
	},

	next_sibling: function() {
		if (this.tree.next_sibling()) {
			this.position_changed(false, true);
		}
	},

	return_to_main_line: function() {
		if (this.tree.return_to_main_line()) {
			this.position_changed(false, true);
		}
	},

	delete_node: function() {
		if (this.tree.delete_node()) {
			this.position_changed(false, true);
		}
	},

	promote_to_main_line: function() {
		this.tree.promote_to_main_line();
	},

	promote: function() {
		this.tree.promote();
	},

	delete_other_lines: function() {
		this.tree.delete_other_lines();
	},

	delete_children: function() {
		this.tree.delete_children();
	},

	delete_siblings: function() {
		this.tree.delete_siblings();
	},

	// ---------------------------------------------------------------------------------------------------------------------

	new_game: function() {
		this.load_fen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
	},

	show_position_editor: function() {				// Fork: called by the menu, File > Set up a position...
		if (!position_editor.showing()) {			// Else what is set up in the box would be lost.
			position_editor.open();
		}
	},

	show_game_info_box: function() {				// Fork: called by the menu, File > Game information...
		if (!game_info.showing()) {					// The same.
			game_info.open();
		}
	},

	new_960: function(n) {
		if (n === undefined) {
			n = RandInt(0, 960);
		}
		this.load_fen(c960_fen(n), true);
	},

	// ---------------------------------------------------------------------------------------------------------------------

	// Fork: what the box of File > Game information... shows goes with the game, unless the box refuses it, and says why.

	pgn_to_clipboard: function() {
		if (!game_info.showing() || game_info.apply()) {
			PGNToClipboard(this.tree.node);
		}
	},

	save: function(filename) {
		let typed = game_info.showing();
		if (!typed || game_info.apply()) {
			SavePGN(filename, this.tree.node);
			if (typed) {
				this.set_special_message("");			// It said to save the game.
			}
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Loading PGN...

	cancel_pgn_loading: function() {

		// A PGN loader works in the background, and when it finishes, its game replaces whatever is
		// on the board. So this must be called whenever the user replaces the game by other means,
		// or an old loader could turn up later and replace the thing the user actually wanted.

		for (let loader of this.loaders) {
			if (loader.type === "pgn") {
				loader.shutdown();
			}
		}
	},

	open_at_startup: function(filename, root = this.tree.root) {

		// Fork: the file given on the command line, as "Open with" does. What opens closes any box, and a box of the start that is
		// closed counts as answered: the node limit, the opening book and the shortcuts were never asked. So it waits for them.

		if (filename === __dirname || filename === ".") {		// Can happen when extra args are passed to main process. Silently return.
			return;
		}
		if (fs.existsSync(filename) === false) {				// Can happen when extra args are passed to main process. Silently return.
			return;
		}
		if (fs.statSync(filename).isDirectory()) {				// The same, when the folder of the application is written in another way.
			return;
		}

		if (fullbox.style.display === "block") {
			setTimeout(() => this.open_at_startup(filename, root), 100);
		} else if (this.tree.root === root) {					// Not over the game that was opened meanwhile.
			this.open(filename);
		}
	},

	open: function(filename) {

		if (!config.ignore_filesize_limits && FileExceedsGigabyte(filename, 2)) {
			alert(messages.file_too_big);
			return;
		}

		this.cancel_pgn_loading();

		console.log(`Loading PGN: ${filename}`);

		let guard = this.box_guard(path.basename(filename));				// Fork

		let loader = NewFastPGNLoader(filename, (err, pgndata) => {
			if (!err) {
				pgndata.source = path.basename(filename);
				guard(() => this.handle_loaded_pgndata(pgndata));
			} else {
				alert(`Could not read ${filename}: ${err.message}`);			// Fork
			}
		});

		this.loaders.push(loader);
	},

	handle_loaded_pgndata: function(pgndata) {
		if (!pgndata || pgndata.count() === 0) {
			alert("No data found.");
			return;
		}
		if (pgndata.count() === 1) {
			let success = this.load_pgn_object(pgndata.getrecord(0));
			if (success) {
				this.pgndata = pgndata;
				this.pgn_choices_start = 0;
			}
		} else {
			this.pgndata = pgndata;
			this.pgn_choices_start = 0;
			this.show_pgn_chooser();
			fullbox.scrollTop = 0;					// Fork: the list of another file, which may have been left scrolled.
		}
	},

	load_pgn_object: function(o) {				// Returns true or false - whether this actually succeeded.

		let root_node;

		try {
			root_node = LoadPGNRecord(o);
		} catch (err) {
			alert(err);
			return false;
		}

		root_node.loaded_line = GameLine(root_node);		// Fork: tells later whether the moves have changed (see 79_lichess_import.js).

		this.tree.replace_tree(root_node);
		this.position_changed(true, true);

		if (root_node.null_move) {							// Fork: see LoadPGNRecord().
			this.set_special_message("A variation has a null move: it stops there", "yellow", 5000);
		}

		return true;
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Books...

	unload_book: function() {
		if (this.book) {			// Fork: say which book goes, as a load says which one comes (see load_polyglot_book()), and in the
									// status line too, since the log is hidden while the engine analyses. Aborting a load says nothing.
			let filename = config.book_type === "bundled" ? bundled_book_path : config.book_path;
			this.err_receive(`Unloaded ${config.book_type === "pgn" ? "PGN" : "Polyglot"} book: <span class="blue">${SafeStringHTML(filename)}</span>`);
			this.set_special_message("Book unloaded", "green");
		}
		this.book = null;
		config.book_path = "";
		config.book_type = "";
		for (let loader of this.loaders) {
			if (loader.type === "book") {
				loader.shutdown();
			}
		}
		this.send_ack_book();
	},

	load_polyglot_book: function(filename, bundled = false) {		// Fork: bundled, the book that comes with Nibbler-NG

		if (!config.ignore_filesize_limits && FileExceedsGigabyte(filename, 2)) {
			alert(messages.file_too_big);
			this.send_ack_book();
			return;
		}

		this.book = null;
		config.book_path = "";							// Only remembered again if this load succeeds.
		config.book_type = "";
		this.send_ack_book();

		for (let loader of this.loaders) {
			if (loader.type === "book") {
				loader.shutdown();
			}
		}

		console.log(`Loading Polyglot book: ${filename}`);

		let loader = NewPolyglotBookLoader(filename, (err, data) => {
			if (!err) {
				if (data.length < 16) {										// Fork
					this.forget_book(messages.empty_book);
				} else if (BookSortedTest(data)) {
					this.book = data;
					config.book_path = bundled ? "" : filename;			// Fork: the bundled book is found again by its type, not by its path
					config.book_type = bundled ? "bundled" : "polyglot";
					this.err_receive(`Loaded Polyglot book: <span class="blue">${SafeStringHTML(filename)}</span>`);
					this.explorer_objects_cache = null;
					this.send_ack_book();
					this.set_special_message(`Finished loading book (moves: ${Math.floor(data.length / 16)})`, "green");
					if (bundled) {
						this.save_config();								// Fork: written at once, like the answers of the first start
					}
				} else {
					this.forget_book(messages.bad_bin_book);
				}
			} else {
				this.forget_book(`Could not read ${filename}: ${err.message}`);
			}
		});

		this.loaders.push(loader);
	},

	forget_book: function(message) {			// Fork: a book could not be loaded. See also reload_book_at_startup().
		config.book_path = "";
		config.book_type = "";
		alert(message);
	},

	toggle_bundled_book: function() {			// Fork: Play > Use the bundled book. A checkbox can be unticked, so a click while that
											// book is in use unloads it, as Unload book / abort load does, rather than loading it again.
		if (this.book && config.book_type === "bundled") {
			this.unload_book();
			return;
		}
		this.load_bundled_book();
	},

	load_bundled_book: function() {			// Fork: the book that comes with Nibbler-NG, for the menu, the box of the first start and the
											// reload at startup (see bundled_book_path).

		if (!fs.existsSync(bundled_book_path)) {
			alert(`Book file not found: ${bundled_book_path}`);
			this.send_ack_book();
			return;
		}

		this.load_polyglot_book(bundled_book_path, true);
	},

	load_pgn_book: function(filename) {

		if (!config.ignore_filesize_limits && FileExceedsGigabyte(filename, 0.02)) {
			alert(messages.pgn_book_too_big);
			this.send_ack_book();
			return;
		}

		this.book = null;
		config.book_path = "";							// Only remembered again if this load succeeds.
		config.book_type = "";
		this.send_ack_book();

		for (let loader of this.loaders) {
			if (loader.type === "book") {
				loader.shutdown();
			}
		}

		console.log(`Loading PGN book: ${filename}`);

		let loader = NewPGNBookLoader(filename, (err, data, unread) => {
			if (!err && data.length === 0) {									// Fork
				this.forget_book(messages.empty_book);
			} else if (!err) {
				this.book = data;
				config.book_path = filename;
				config.book_type = "pgn";
				this.err_receive(`Loaded PGN book: <span class="blue">${SafeStringHTML(filename)}</span>`);
				this.explorer_objects_cache = null;
				this.send_ack_book();
				this.set_special_message(`Finished loading book (moves: ${data.length})`, "green");
				if (unread) {													// Fork
					this.set_special_message(`Finished loading book (moves: ${data.length}, games that could not be read: ${unread})`, "yellow", 6000);
				}
			} else {
				this.forget_book(`Could not read ${filename}: ${err.message}`);
			}
		});

		this.loaders.push(loader);
	},

	reload_book_at_startup: function() {

		// Called once from 99_start.js. If the option is set, reload the last book that was
		// successfully loaded. If that file has gone missing, forget it and say so (in red)
		// in the error log.

		if (!config.book_reload_at_startup) {
			return;
		}

		if (config.book_type === "bundled") {			// Fork: the book that comes with Nibbler-NG, wherever it is installed now
			if (fs.existsSync(bundled_book_path)) {
				this.load_bundled_book();
			} else {
				this.err_receive(`<span class="red">Book file not found, it will not be reloaded again: ${SafeStringHTML(bundled_book_path)}</span>`);
				config.book_type = "";
			}
			return;
		}

		if (typeof config.book_path !== "string" || config.book_path === "") {
			return;
		}

		if (!fs.existsSync(config.book_path)) {
			this.err_receive(`<span class="red">Book file not found, it will not be reloaded again: ${SafeStringHTML(config.book_path)}</span>`);
			config.book_path = "";
			config.book_type = "";
			return;
		}

		let {book_path, book_type} = config;

		if (config.book_type === "polyglot") {
			this.load_polyglot_book(config.book_path);
		} else if (config.book_type === "pgn") {
			this.load_pgn_book(config.book_path);
		}

		// Fork: the book is only forgotten if it cannot be loaded (see forget_book()). A big one takes its time: closing
		// Nibbler-NG before the end used to lose it for good.

		config.book_path = book_path;
		config.book_type = book_type;
	},

	send_ack_book: function() {
		let msg = false;
		if (this.book) {
			msg = this.book instanceof Buffer ? "polyglot" : "pgn";
			if (config.book_type === "bundled") {			// Fork: Play > Use the bundled book is checked instead
				msg = "bundled";
			}
		}
		ipcRenderer.send("ack_book", msg);
	},

	set_book_reload_at_startup: function(val) {		// Fork: Play > Reload book at startup, set by the box of the bundled book
		config.book_reload_at_startup = val ? true : false;
		ipcRenderer.send("ack_book_reload_at_startup", config.book_reload_at_startup);
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Loading from clipboard or fenbox...

	load_fen_or_pgn_from_string: function(s) {
		if (typeof s !== "string") return;
		s = s.trim();
		try {
			LoadFEN(s);			// Used as a test. Throws on any error.
			this.load_fen(s);
		} catch (err) {
			if (/^[1-8bknpqr]+(?:\/[1-8bknpqr]+){3,}(?:\s|$)/i.test(s)) {		// Fork: a FEN, which no PGN looks like: say what is wrong in it.
				alert(err);
				return;
			}
			this.load_pgn_from_string(s);
		}
	},

	load_pgn_from_string: function(s, source = "From clipboard", show_dates = false, show_events = false) {

		if (typeof s !== "string") {
			return;
		}

		let buf = Buffer.from(s);
		console.log(`Loading PGN from string...`);

		this.cancel_pgn_loading();

		let loader = NewFastPGNLoader(buf, (err, pgndata) => {
			if (!err) {
				pgndata.source = source;
				pgndata.show_dates = show_dates;			// The game list then shows when each game started (games from Lichess).
				pgndata.show_events = show_events;			// Fork: and the study and chapter, or the Event, instead of the players.
				this.handle_loaded_pgndata(pgndata);
			} else {
				console.log(err);
			}
		});

		this.loaders.push(loader);
	},

	load_fen: function(s, abnormal) {

		let board;

		try {

			board = LoadFEN(s);

			// If the FEN loader thought it looked like normal chess, we must
			// override it if the caller passed the abnormal flag. Note that
			// it is never permissible to go in the opposite direction... if
			// the loader thought it was abnormal, we never say it's normal.

			if (abnormal) {
				board.normalchess = false;
			}

		} catch (err) {
			alert(err);
			return;
		}

		this.cancel_pgn_loading();

		this.tree.replace_tree(NewRoot(board));
		this.position_changed(true, true);
	},

	load_from_fenbox: function(s) {

		s = s.trim();

		if (s === this.tree.node.board.fen(true)) {
			return;
		}

		if (!this.play_game_leave_ok()) {				// Fork: a game against an engine ends here, so ask first.
			return;
		}

		let abnormal = false;

		// Allow loading a Chess 960 position by giving its ID:

		if (s.length <= 3) {
			let n = parseInt(s, 10);
			if (Number.isNaN(n) === false && n < 960) {
				s = c960_fen(n);
				abnormal = true;
			}
		}

		// Allow loading a fruity start position by giving the pieces:

		if (s.length === 8) {
			let ok = true;
			for (let c of s) {
				if (["K", "k", "Q", "q", "R", "r", "B", "b", "N", "n"].includes(c) === false) {
					ok = false;
					break;
				}
			}
			if (ok) {
				s = `${s.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${s.toUpperCase()} w KQkq - 0 1`;
				abnormal = true;
			}
		}

		this.load_fen(s, abnormal);
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Loading from Lichess...

	lichess_fetch: function(url, accept, send_token, options = {}) {	// Returns a promise for the text of the response. The options are those of fetch().

		let pause = this.lichess_pause();			// Fork: a command may send several requests, and an explorer get a 429 between two.

		if (pause) {
			return Promise.reject(Object.assign(new Error(pause), {status: 429}));
		}

		// The API token is sent only by the requests that need it, so that a token which Lichess rejects can't break the others.
		// No User-Agent header here: lichess.org doesn't allow that header in a CORS preflight, and Chromium doesn't let a page
		// set it anyway. The default user agent of Electron already names Nibbler and its version.

		let headers = {"Accept": accept};

		if (send_token && config.lichess_token) {
			headers["Authorization"] = `Bearer ${config.lichess_token}`;
		}

		let status = 0;								// Fork: the HTTP status, or 0 as long as no answer has come. An error gets it, below.

		return fetch(url, Object.assign({headers}, options)).catch(err => {
			console.log(err);
			throw new Error("Could not reach Lichess.");
		}).then(response => {
			status = response.status;
			if (response.status === 401 && send_token) {
				throw new Error("Lichess rejected the API token.");
			}
			if (response.status === 403 && send_token) {					// Fork: lila answers {"error": "Missing scope: study:read"}
				return response.text().catch(() => "").then(body => {		// when the token lacks the permission that the route needs.
					if (body.includes("Missing scope")) {
						let err = new Error("The Lichess API token does not have the permission that this command needs.");
						err.missing_scope = true;								// See show_lichess_token_box().
						throw err;
					}
					throw new Error(`Lichess replied with HTTP status ${response.status}.`);
				});
			}
			if (response.status === 404) {
				throw new Error("Lichess says: not found.");
			}
			if (response.status === 400 && options.body) {					// Fork: {"error": "why"} or {"error": {"pgn": ["why"]}}.
				return response.text().catch(() => "").then(body => {
					let why = "";
					try {
						let o = JSON.parse(body).error;
						why = typeof o === "string" ? o : Object.values(o).flat().join(" ");
					} catch (err) {
						// No reason given, or not one that we can read.
					}
					throw new Error(why ? `Lichess refused the game: ${why}` : "Lichess refused the game.");
				});
			}
			if (response.status === 429) {
				this.lichess_ban_time = performance.now();					// See lichess_pause().
				throw new Error("Lichess says: too many requests. Please wait a minute.");
			}
			if (!response.ok) {												// ok means status in range 200-299
				throw new Error(`Lichess replied with HTTP status ${response.status}.`);
			}
			return response.text().catch(err => {							// Fork: the connection was lost in the middle of the answer.
				console.log(err);
				throw new Error("Could not reach Lichess.");
			});
		}).catch(err => {
			err.status = status;											// Fork: see 79_lichess_import.js and 79_lichess_study.js.
			throw err;
		});
	},

	lichess_refusal: function() {					// Why a Lichess command can't start now, or null if it can.

		// Lichess asks for one request at a time, and for a pause after it answers 429.

		if (this.lichess_busy) {
			return "Nibbler-NG is already waiting for Lichess. Please wait.";
		}

		return this.lichess_pause();
	},

	lichess_pause: function() {						// Fork: the message to show while Lichess must be left alone, or null.

		// For a minute after a 429, which Lichess says is enough in most cases, nothing more is sent to it, whatever got that
		// answer: a command, the AI game analysis or an explorer (see query_api() in 75_looker.js).

		if (this.lichess_ban_time !== null) {
			let seconds = Math.ceil((60000 - (performance.now() - this.lichess_ban_time)) / 1000);
			if (seconds > 0) {
				return `Lichess asked Nibbler-NG to slow down. Please wait ${seconds} second${seconds === 1 ? "" : "s"}.`;
			}
		}

		return null;
	},

	lichess_start: function(message) {				// Call when a Lichess command starts...
		this.lichess_busy = true;
		this.lichess_waiting = message;
		this.set_special_message(message, "blue", Infinity);		// Shown until lichess_end() clears it.
	},

	lichess_end: function() {						// ...and when it ends, whether it succeeded or not.
		this.lichess_busy = false;
		this.lichess_waiting = "";
		this.set_special_message("");				// An empty message is never shown, so this clears the one above.
	},

	load_lichess_game: function(id) {				// The id must have come from LichessGameID(), so it's known to be safe.

		let refusal = this.lichess_refusal();
		if (refusal) {
			alert(refusal);
			return;
		}

		let guard = this.box_guard("the Lichess game");

		this.lichess_start("Loading game from Lichess...");

		// JSON rather than PGN, because it says whether the game is still being played: Nibbler refuses such a game, since Lichess
		// forbids outside help during a game. A game imported on Lichess without a result looks the same, but its source is "import".

		let url = `https://lichess.org/game/export/${id}?pgnInJson=true&clocks=false&evals=false`;

		this.lichess_fetch(url, "application/json", false).then(text => {
			let game = this.lichess_parse(text, false)[0];
			if (LichessGameInProgress(game)) {
				throw new Error("This game is still being played. Nibbler-NG does not load Lichess games in progress.");
			}
			this.lichess_end();
			guard(() => this.load_pgn_from_string(game.pgn, "Lichess", true));
		}).catch(err => {
			this.lichess_end();
			alert(err.message);
		});
	},

	lichess_parse: function(text, ndjson, is_valid = o => typeof o.pgn === "string") {

		// The objects of an answer of Lichess: JSON (one object) or ND-JSON (one object per line). By default they must be games.

		let ret = [];

		for (let s of (ndjson ? text.split("\n") : [text])) {
			if (s.trim() === "") {
				continue;
			}
			let o;
			try {
				o = JSON.parse(s);
			} catch (err) {
				o = null;
			}
			if (!o || typeof o !== "object" || !is_valid(o)) {
				throw new Error("Lichess sent a reply that Nibbler-NG cannot read.");
			}
			ret.push(o);
		}

		if (!ndjson && ret.length === 0) {
			throw new Error("Lichess sent a reply that Nibbler-NG cannot read.");
		}

		return ret;
	},

	load_lichess_game_from_string: function(s) {	// For the menu item. The string is the URL of a game, or just its ID.

		if (typeof s !== "string") {
			return;
		}

		let id = LichessGameID(s.trim());

		if (!id) {
			alert("The clipboard does not contain the URL or the ID of a Lichess game.");
			return;
		}

		this.load_lichess_game(id);
	},

	show_lichess_import_box: function() {			// Fork: called by the menu, Lichess > Import this game to Lichess...
		if (!lichess_import.showing()) {			// Else what is typed in the box would be lost.
			lichess_import.open();
		}
	},

	show_lichess_study_box: function() {			// Fork: called by the menu, Lichess > Send this game to a private study...
		if (!lichess_study.showing()) {				// The same.
			lichess_study.open();
		}
	},

	load_lichess_daily_puzzle: function() {			// Fork: for the menu item. The puzzle of the day, after the moves of its game.

		let refusal = this.lichess_refusal();
		if (refusal) {
			alert(refusal);
			return;
		}

		let guard = this.box_guard("the puzzle of the day");

		this.lichess_start("Loading the puzzle of the day from Lichess...");

		// A public route, so the token is not sent (lila serves it as anonymous). The game opens at the position of the puzzle,
		// after the move of the opponent, as on Lichess. Its solution is kept apart, for show_lichess_daily_solution(), so
		// that neither the move list nor the arrow keys give it away.

		this.lichess_fetch("https://lichess.org/api/puzzle/daily", "application/json", false).then(text => {

			let o = this.lichess_parse(text, false, o => o.game !== null && typeof o.game === "object" &&
				o.puzzle !== null && typeof o.puzzle === "object")[0];
			let made = this.lichess_daily_puzzle_pgn(o);

			if (!made) {
				throw new Error("Lichess sent a reply that Nibbler-NG cannot read.");
			}

			this.lichess_end();

			return new Promise(resolve => guard(() => resolve([o, made])));

		}).then(([o, made]) => {

			// Loaded at once, not by load_pgn_from_string(), whose loader answers too late to move the cursor. As there, a PGN
			// that is still loading is stopped, so that it can't replace this game.

			for (let loader of this.loaders) {
				if (loader.type === "pgn") {
					loader.shutdown();
				}
			}

			let pgndata = new_pgndata(Buffer.from(made.pgn), [0]);		// A list of one game, as for the other Lichess commands.
			pgndata.source = "Lichess";
			pgndata.show_dates = false;
			pgndata.show_events = true;

			if (this.without_looker(() => this.load_pgn_object(pgndata.getrecord(0)))) {
				this.pgndata = pgndata;
				this.pgn_choices_start = 0;
				let end = this.tree.root.get_end();				// The game ends at the position of the puzzle.
				this.lichess_daily_solution = {key: end.board.fen(false, true), moves: made.solution, node: end, over: false, id: o.puzzle.id};
				ipcRenderer.send("ack_puzzle_over", false);		// Fork: see puzzle_ended().
				this.looker.clear_queue();						// Nothing more is asked while solving: see lichess_daily_solving().
				if (this.tree.goto_end()) {
					this.position_changed(false, true);
				}
			}

		}).catch(err => {
			this.lichess_end();
			alert(err.message);
		});
	},

	show_lichess_daily_solution: function() {		// Fork: for the menu item. The solution kept by load_lichess_daily_puzzle().

		// It goes to the position of the puzzle (see lichess_daily_node()) and becomes the main line there: the moves already
		// played that belong to it are kept, the others stay as variations. The cursor goes back to the position of the puzzle,
		// so that the arrow keys play the solution from there. Nothing is asked of Lichess. The puzzle is then over, as when it
		// is solved (see lichess_daily_solving()).

		let solution = this.lichess_daily_solution;
		let node = this.lichess_daily_node();

		if (!node) {
			alert("Load the Lichess puzzle of the day first.");
			return;
		}

		solution.over = true;
		this.tree.set_node(node);
		this.tree.make_move_sequence(solution.moves);
		this.tree.promote_to_main_line();
		this.tree.set_node(node);
		this.position_changed(false, true);
		this.puzzle_ended(solution, false);
	},

	lichess_daily_node: function() {				// Fork: the node of the position of the puzzle of the day in the open game, or undefined.

		// The node where the game loaded stops, while that game is open. Otherwise, as after a click in the games list or a saved
		// game opened again, the last node of the main line with that position (the game may have reached it before), else the
		// first one in the variations. The list of get_ordered_nodes() also holds the brackets of the variations, as strings.

		let solution = this.lichess_daily_solution;

		if (!solution) {
			return undefined;
		}
		if (!solution.node.destroyed && solution.node.get_root() === this.tree.root) {
			return solution.node;
		}

		let searched = `${this.tree.root.id} ${next_node_id}`;		// Asked at every draw: once a tree is found without the puzzle, only a
		if (solution.absent === searched) {							// new node can change that.
			return undefined;
		}

		let is_puzzle = n => typeof n !== "string" && n.board.fen(false, true) === solution.key;
		let main = this.tree.root.future_node_history().filter(is_puzzle);
		let node = main.length > 0 ? main[main.length - 1] : get_ordered_nodes(this.tree.root).find(is_puzzle);

		solution.absent = node ? null : searched;
		return node;
	},

	lichess_daily_solving: function() {			// Fork: true while the puzzle of the day is open, neither solved nor given up.

		// Meanwhile, as on Lichess, the engine does not start (see set_behaviour()) and the online API is neither asked nor shown
		// (see NewHub()). Once the puzzle is over, solved or its solution shown, the engine is free and your moves are no longer
		// judged, as in the "view" mode of Lichess. Loading the puzzle again starts it over.

		let solution = this.lichess_daily_solution;
		return Boolean(solution && !solution.over && this.lichess_daily_node());
	},

	lichess_daily_judge: function() {				// Fork: called by move(). Judges the move just made, as Lichess does, if it is one of
													// yours in the puzzle of the day kept by load_lichess_daily_puzzle().

		// Only your moves are judged, those played from the position of the puzzle (see lichess_daily_node()) along its solution,
		// until the puzzle is over (see lichess_daily_solving()), and only while the engine does not play itself (Play this colour,
		// self play). A right move becomes the main line, then the reply of the solution is played. A wrong one is taken back and
		// stays in the tree. A move that gives checkmate always solves the puzzle. The delays check that the cursor has not moved
		// meanwhile, nor the engine started to play.

		let solution = this.lichess_daily_solution;
		let judging = () => ["halt", "analysis_free", "analysis_locked"].includes(config.behaviour);

		if (!solution || solution.over || !judging()) {
			return;
		}

		let node = this.tree.node;
		let near = false;							// First a quick test, as this runs after every move: the position nearby.

		for (let n = node.parent, i = 0; n && i < solution.moves.length; n = n.parent, i++) {
			if (n.board.fen(false, true) === solution.key) {
				near = true;
				break;
			}
		}

		if (!near) {
			return;
		}

		let puzzle = this.lichess_daily_node();
		let start = node;
		let line = [];								// The moves from the position of the puzzle to this one.

		while (start !== puzzle && start.parent && line.length < solution.moves.length) {
			line.unshift(start.move);
			start = start.parent;
		}

		if (start !== puzzle || line.length % 2 === 0) {
			return;									// Not from the position of the puzzle, or a move of the opponent.
		}

		let n = line.length - 1;					// Where this move is in the solution.

		for (let i = 0; i < n; i++) {
			if (line[i] !== solution.moves[i]) {
				return;								// Somewhere off the solution: nothing to judge.
			}
		}

		if (line[n] !== solution.moves[n] && !(node.board.no_moves() && node.board.king_in_check())) {
			this.set_special_message("Not the move, try again.", "red", 3000);
			setTimeout(() => {
				if (this.tree.node === node && judging() && this.tree.set_node(node.parent)) {
					this.position_changed(false, true);
				}
			}, 500);
			return;
		}

		this.tree.promote_to_main_line();

		if (n + 1 >= solution.moves.length || line[n] !== solution.moves[n]) {
			this.lichess_daily_solved(solution);
			return;
		}

		this.set_special_message("Correct, keep going.", "green", 3000);
		setTimeout(() => {
			if (this.tree.node === node && judging()) {
				this.tree.make_move(solution.moves[n + 1]);
				this.tree.promote_to_main_line();	// Another move may already have been played there.
				this.position_changed();
				if (n + 2 >= solution.moves.length) {
					this.lichess_daily_solved(solution);
				}
			}
		}, 500);
	},

	lichess_daily_solved: function(solution) {		// Fork: called by lichess_daily_judge() when the puzzle of the day is solved.
		solution.over = true;						// See lichess_daily_solving().
		this.set_special_message("Puzzle solved!", "green", 5000);
		this.looker.add_to_queue(this.tree.node);		// Held back until now.
		this.puzzle_ended(solution, true);
	},

	puzzle_ended: function(solution, solved) {		// Fork: called once the puzzle on screen is over, solved or its solution shown.

		// Play > Mate puzzles > See the puzzle on Lichess is enabled until another puzzle opens (load_lichess_daily_puzzle(),
		// new_mate_puzzle()). A mate puzzle of the mystery level, or a mate in 5 or more, now says how long the mate was, in
		// the status line and in the Event of the game.

		ipcRenderer.send("ack_puzzle_over", true);

		let mate = solution.mate;

		if (!mate || (!mate.mystery && mate.level !== "5")) {
			return;
		}

		this.tree.root.tags.Event = `Lichess puzzle ${solution.id}, mate in ${mate.length} (${mate.rating})`;
		this.set_special_message(`${solved ? "Puzzle solved! " : ""}It was a mate in ${mate.length}.`, solved ? "green" : "yellow", 5000);
	},

	// Fork: Play > Mate puzzles. A puzzle of the level checked opens as the puzzle of the day does, and is kept in the same
	// place, lichess_daily_solution, with what tells it apart (its id and its mate), so that lichess_daily_judge(),
	// show_lichess_daily_solution() and lichess_daily_solving() serve both: your moves are judged, the replies are played,
	// the engine and the online API wait for the end. The game starts at the position of the database, before the move of
	// the opponent, then that move: you play the side to move after it, at the bottom of the board.

	new_mate_puzzle: function() {					// Fork: for the menu item.

		let level = ["1", "2", "3", "4", "5", "mystery"].includes(config.mate_puzzles_level) ? config.mate_puzzles_level : "1";
		let user_data_path = querystring.parse(global.location.search.slice(1))["user_data_path"];
		let made = null;

		// The mystery level draws one of the five levels first, each with the same chance. A line that can't be read, which
		// release.sh does not write, is drawn again, a few times.

		try {
			for (let tries = 0; tries < 5 && !made; tries++) {
				let p = mate_puzzles.draw(user_data_path, level === "mystery" ? RandChoice(mate_puzzles.levels) : level);
				made = p ? this.mate_puzzle_pgn(p, level === "mystery") : null;
			}
		} catch (err) {
			alert(`The mate puzzles could not be read (${err.message}). Install them again: Play > Mate puzzles > Install the puzzle database...`);
			return;
		}

		if (!made) {
			alert("No mate puzzle could be read. Install them again: Play > Mate puzzles > Install the puzzle database...");
			return;
		}

		// As load_lichess_daily_puzzle(): loaded at once, and a PGN that is still loading is stopped.

		for (let loader of this.loaders) {
			if (loader.type === "pgn") {
				loader.shutdown();
			}
		}

		let pgndata = new_pgndata(Buffer.from(made.pgn), [0]);
		pgndata.source = "Lichess";
		pgndata.show_dates = false;
		pgndata.show_events = true;

		if (this.without_looker(() => this.load_pgn_object(pgndata.getrecord(0)))) {
			this.pgndata = pgndata;
			this.pgn_choices_start = 0;
			let end = this.tree.root.get_end();				// After the move of the opponent.
			this.lichess_daily_solution = {key: end.board.fen(false, true), moves: made.solution, node: end, over: false, id: made.id, mate: made.mate};
			ipcRenderer.send("ack_puzzle_over", false);		// See puzzle_ended().
			this.looker.clear_queue();						// See lichess_daily_solving().
			if (config.flip !== (end.board.active === "b")) {
				this.toggle_flip();
			}
			if (this.tree.goto_end()) {
				this.position_changed(false, true);
			}
			this.set_special_message(`${made.mate.label}, ${end.board.active === "w" ? "White" : "Black"} to play.`, "blue", 10000);
		}
	},

	mate_puzzle_pgn: function(p, mystery) {			// Fork: a puzzle of mate_puzzles.draw() as {pgn, solution, id, mate}, or null.

		// The move of the opponent and the solution are played on a board from the FEN: they must be legal, and the solution
		// must end in mate. Castling comes as e1g1 and becomes e1h1, as for the puzzle of the day. The game holds the FEN and
		// the move of the opponent; the solution is kept apart. Its Event gives the level, and the rating of Lichess, except
		// for the mystery level: puzzle_ended() gives both at the end.

		let board;

		try {
			board = LoadFEN(p.fen);
		} catch (err) {
			return null;
		}

		let start = board;
		let first = "";
		let solution = [];

		for (let i = 0; i < p.moves.length; i++) {
			let s = board.c960_castling_converter(p.moves[i]);
			if (board.illegal(s) !== "") {
				return null;
			}
			if (i === 0) {
				first = `${board.fullmove}${board.active === "w" ? "." : "..."} ${board.nice_string(s)}`;
			} else {
				solution.push(s);
			}
			board = board.move(s);
		}

		if (solution.length === 0 || !board.no_moves() || !board.king_in_check()) {
			return null;
		}

		let mate = {
			level: p.level,
			mystery: mystery,
			rating: p.rating,
			length: (solution.length + 1) / 2,				// Your moves: the solution starts and ends with one of them.
			label: mystery ? "Mate in ?" : (p.level === "5" ? "Mate in 5 or more" : `Mate in ${p.level}`),
		};

		let event = mystery ? `Lichess puzzle ${p.id}, mate in ?` : `Lichess puzzle ${p.id}, ${mate.label.toLowerCase()} (${p.rating})`;

		let tags = [
			`[Event "${event}"]`,
			`[Site "https://lichess.org/training/${p.id}"]`,
			`[Date "${DateString(new Date())}"]`,			// As for the puzzle of the day: the day it is loaded.
			`[Result "*"]`,
			`[FEN "${start.fen(true)}"]`,
			`[SetUp "1"]`,
		];

		return {pgn: `${tags.join("\n")}\n\n${first} *`, solution: solution, id: p.id, mate: mate};
	},

	show_mate_puzzle_solution: function() {		// Fork: for the menu item. The solution of the puzzle on screen, a mate puzzle
												// or the puzzle of the day, as Lichess > Puzzle of the day > Show the solution.
		if (!this.lichess_daily_node()) {
			alert("Load a puzzle first: Play > Mate puzzles > New puzzle.");
			return;
		}
		this.show_lichess_daily_solution();
	},

	open_puzzle_on_lichess: function() {			// Fork: for the menu item, enabled once the puzzle on screen is over.

		let solution = this.lichess_daily_solution;

		if (solution && solution.over && typeof solution.id === "string" && /^[A-Za-z0-9]{1,16}$/.test(solution.id)) {
			ipcRenderer.send("web_link", `https://lichess.org/training/${solution.id}`);
		}
	},

	lichess_type_label: function(type) {			// The label of a type of games of Load my Lichess games, as in the menu, or undefined.
		let labels = {all: "All", rated: "Rated", wins: "Wins", losses: "Losses", draws: "Draws", bookmarked: "Bookmarked", imported: "Imported",
			studies: "Studies", puzzles: "Puzzles"};
		return Object.prototype.hasOwnProperty.call(labels, type) ? labels[type] : undefined;
	},

	load_lichess_games: function(type) {			// For the submenu. Asks how many games; download_lichess_games() does the rest.

		if (!this.lichess_type_label(type)) {
			return;
		}

		if (!config.lichess_token) {
			alert(messages.lichess_token_needed);
			return;
		}

		let refusal = this.lichess_refusal();
		if (refusal) {
			alert(refusal);
			return;
		}

		if (type === "studies") {						// Fork: Lichess exports all the studies at once, with no maximum.
			this.download_lichess_games(type, 0);
			return;
		}

		this.show_lichess_count_box(type);
	},

	show_lichess_count_box: function(type) {

		this.lichess_games_type = type;

		let lines = [];
		lines.push(`<div class="infoline">Load my Lichess games: <span class="green">${this.lichess_type_label(type)}</span></div>`);
		lines.push(`<div class="infoline">How many ${type === "puzzles" ? "puzzles" : "games"}?</div>`);
		lines.push(`<input id="lichess_count_input" type="text" value="100">`);
		lines.push(`<div class="infoline"><span id="lichess_count_load" class="blue">Load</span> | <span id="lichess_count_cancel" class="red">Cancel</span></div>`);
		lines.push(`<div id="lichess_count_error" class="infoline">&nbsp;</div>`);

		fullbox_content.innerHTML = lines.join("");
		this.show_fullbox();

		let input = document.getElementById("lichess_count_input");
		if (input) {
			input.addEventListener("keydown", (event) => {
				if (event.key === "Enter") {
					this.apply_lichess_count_box();
				}
			});
			input.focus();
			input.select();
		}
	},

	apply_lichess_count_box: function() {

		let type = this.lichess_games_type;
		let input = document.getElementById("lichess_count_input");

		if (!this.lichess_type_label(type) || !input) {
			return;
		}

		let s = input.value.trim();
		let n = /^[0-9]+$/.test(s) ? parseInt(s, 10) : NaN;

		if (!Number.isSafeInteger(n) || n < 1) {
			let errdiv = document.getElementById("lichess_count_error");
			if (errdiv) {
				errdiv.innerHTML = `<span class="red">Please enter a whole number of ${type === "puzzles" ? "puzzles" : "games"}, 1 or more.</span>`;
			}
			return;
		}

		this.hide_fullbox();
		this.download_lichess_games(type, n);
	},

	download_lichess_games: function(type, n) {		// The games of whoever owns the API token (which is how we learn the username).

		let refusal = this.lichess_refusal();
		if (refusal) {
			alert(refusal);
			return;
		}

		let guard = this.box_guard(`your Lichess ${type === "studies" || type === "puzzles" ? type : "games"}`);

		this.lichess_start(`Loading ${type === "studies" || type === "puzzles" ? type : "games"} from Lichess...`);

		let username = "";
		let user_id = "";

		this.lichess_fetch("https://lichess.org/api/account", "application/json", true).then(text => {

			let account;

			try {
				account = JSON.parse(text);
			} catch (err) {
				throw new Error("Lichess sent a reply that Nibbler-NG cannot read.");
			}

			if (account && typeof account === "object") {
				username = account.username;
			}

			if (typeof username !== "string" || username === "") {
				throw new Error("Lichess did not say who the API token belongs to.");
			}

			user_id = (typeof account.id === "string" && account.id !== "") ? account.id : username.toLowerCase();

			if (type === "imported") {													// Only as PGN, all of them, with no option.
				return this.lichess_fetch("https://lichess.org/api/games/export/imports", "application/x-chess-pgn", true);
			}

			if (type === "studies") {			// Fork: every chapter of every study of the user, private ones too (needs study:read).
				return this.lichess_fetch(`https://lichess.org/api/study/by/${encodeURIComponent(username)}/export.pgn?clocks=false&orientation=false`,
					"application/x-chess-pgn", true);
			}

			if (type === "puzzles") {			// Fork: the puzzles that the user played, most recent first (needs puzzle:read).
				return this.lichess_fetch(`https://lichess.org/api/puzzle/activity?max=${n}`, "application/x-ndjson", true);
			}

			let url;

			if (type === "bookmarked") {
				url = `https://lichess.org/api/games/export/bookmarks?max=${n}&opening=true&pgnInJson=true`;
			} else {
				url = `https://lichess.org/api/games/user/${encodeURIComponent(username)}?max=${n}&opening=true&pgnInJson=true`;
				url += "&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence,chess960";			// Not the other variants.
				// wonBy and lostBy are not in the API documentation of Lichess, so the result is checked again below.
				if (type === "rated") {
					url += "&rated=true";
				} else if (type === "wins") {
					url += `&wonBy=${encodeURIComponent(user_id)}`;
				} else if (type === "losses") {
					url += `&lostBy=${encodeURIComponent(user_id)}`;
				}
			}

			return this.lichess_fetch(url, "application/x-ndjson", true);

		}).then(text => {

			let pgns;

			if (type === "imported") {													// Most recently imported first.
				pgns = SplitPGNGames(text).filter(pgn => !LichessUnplayableVariant(PGNTagValue(pgn, "Variant"))).slice(0, n)
					.map(pgn => `[LichessImportOf "${username}"]\n${pgn}`);			// Fork: Lichess does not say their IDs (see 79_lichess_import.js).
			} else if (type === "studies") {											// In the order of Lichess.
				pgns = SplitPGNGames(text).filter(pgn => !LichessUnplayableVariant(PGNTagValue(pgn, "Variant")))
					.map(pgn => PGNTagValue(pgn, "ChapterURL") ? pgn : `[LichessBroadcastOf "${username}"]\n${pgn}`);	// Fork: a chapter has its address, a game of a broadcast none.
			} else if (type === "puzzles") {											// Most recently played first.
				pgns = this.lichess_parse(text, true, o => o.puzzle !== null && typeof o.puzzle === "object")
					.map(o => this.lichess_puzzle_pgn(o)).filter(pgn => pgn !== null);
			} else {
				let wanted = {wins: "win", losses: "loss", draws: "draw"}[type];		// Lichess has no filter for draws.
				pgns = this.lichess_parse(text, true).filter(game => {
					if (LichessGameInProgress(game) || LichessUnplayableVariant(game.variant)) {
						return false;
					}
					return !wanted || LichessResultFor(game, user_id) === wanted;
				}).map(game => game.pgn);
			}

			this.lichess_end();
			guard(() => this.load_pgn_from_string(pgns.map(s => s.trim()).join("\n\n\n"), `Lichess: ${username} (${this.lichess_type_label(type)})`, true,
				type === "studies" || type === "puzzles"));

		}).catch(err => {
			this.lichess_end();
			if (err.missing_scope) {
				guard(() => this.show_lichess_token_box(type));
			} else {
				alert(err.message);
			}
		});
	},

	show_lichess_token_box: function(missing_scope_type = null) {	// Fork: the editor of the token, with the page that creates one.

		// That page is opened with the description and the three permissions that Nibbler-NG has a use for already filled in
		// (lila reads description and scopes[] there, OAuthToken.create), so that one token is enough for all its commands. The
		// user can untick them: only Studies, Puzzles and Send this game to a private study... need them, and study:write, for
		// the last one, also lets a token delete the studies. Lichess can't add a permission to an existing token: when one is
		// missing, the user must create a new token, then delete the old one on Lichess.

		let url = "https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read&scopes[]=study:write";
		let text = `Create a token here (the ticked permissions are only needed for Studies, Puzzles\n` +
			`and Send this game to a private study, whose permission also allows deleting your studies)`;

		if (missing_scope_type) {			// Several lines: the box does not wrap text (white-space: pre) and hides what overflows.
			let what = {puzzles: "load your puzzles", study: "send a game to your studies"}[missing_scope_type] || "load your studies";
			text = `Your token does not allow Nibbler-NG to ${what},\n` +
				`and Lichess can't add a permission to a token.\n` +
				`Create a new token here, paste it below and click Save,\n` +
				`then delete the old one on Lichess`;
			if (!config.lichess_token) {
				text = `Nibbler-NG needs a token to ${what}.\n` +
					`Create it here, paste it below and click Save`;
			}
		}

		this.show_config_item_editor("lichess_token", url, text);
	},

	send_ack_lichess_token: function() {			// Fork: greys or enables the two entries of the menu Lichess that remove the token.
		ipcRenderer.send("ack_lichess_token", typeof config.lichess_token === "string" && config.lichess_token.trim() !== "");
		lichess_import.token_changed();				// Its box may be open, and promise an account.
		if (!config.lichess_token) {
			this.set_looker_api(null);				// The explorers need a token: see toggle_looker_api().
			ipcRenderer.send("ack_looker_api", null);
		}
	},

	forget_lichess_token: function() {				// Fork: Lichess > Delete the token from this computer.

		if (!config.lichess_token) {
			this.send_ack_lichess_token();
			return;
		}

		if (!confirm("Delete the Lichess API token from this computer?\n\n" +
				"Lichess still accepts it until you delete it on Lichess, or use Lichess > Revoke the token on Lichess.")) {
			return;
		}

		config.lichess_token = "";
		this.save_config();								// At once, not only at quit: the token must not stay in config.json.
		this.send_ack_lichess_token();
		this.set_special_message("The Lichess API token was deleted from this computer.", "green", 5000);
	},

	revoke_lichess_token: function() {				// Fork: Lichess > Revoke the token on Lichess.

		// DELETE /api/token revokes the token sent with it (lila OAuth.tokenRevoke, 204 when done). A revoked token is of no
		// use, so it is then deleted here too. If Lichess says it doesn't know the token (401), it is deleted here as well.
		// If Lichess can't be reached, or answers something else, the token stays, so that the user can try again.

		if (!config.lichess_token) {
			this.send_ack_lichess_token();
			return;
		}

		let refusal = this.lichess_refusal();
		if (refusal) {
			alert(refusal);
			return;
		}

		if (!confirm("Revoke the Lichess API token on Lichess?\n\n" +
				"It will no longer work anywhere, and it is deleted from this computer too. " +
				"To use the commands that need one again, create a new token.")) {
			return;
		}

		let token = config.lichess_token;

		let drop_token = (message) => {
			if (config.lichess_token === token) {		// Not if the user has set another one meanwhile.
				config.lichess_token = "";
				this.save_config();
			}
			this.send_ack_lichess_token();
			this.set_special_message(message, "green", 5000);
		};

		this.lichess_start("Revoking the Lichess API token...");

		fetch("https://lichess.org/api/token", {
			method: "DELETE",
			headers: {"Authorization": `Bearer ${token}`},
		}).catch(err => {
			console.log(err);
			throw new Error("Could not reach Lichess. The token was kept.");
		}).then(response => {
			this.lichess_end();
			if (response.status === 401) {
				drop_token("Token unknown to Lichess: deleted from this computer.");
				return;
			}
			if (response.status === 429) {
				this.lichess_ban_time = performance.now();				// See lichess_pause().
				throw new Error("Lichess says: too many requests. Please wait a minute. The token was kept.");
			}
			if (!response.ok) {
				throw new Error(`Lichess replied with HTTP status ${response.status}. The token was kept.`);
			}
			drop_token("Token revoked on Lichess and deleted from this computer.");
		}).catch(err => {
			this.lichess_end();
			alert(err.message);
		});
	},

	lichess_puzzle_pgn: function(o) {			// Fork: an entry of the puzzle activity of Lichess, as the text of a PGN game, or null.

		// The position is the one that Lichess shows, after the move of the opponent, and the solution is the main line. Everything
		// that goes into the text is checked first: the moves must be legal, and the tags only get values that can't break a PGN.

		let p = o.puzzle;

		if (typeof p.id !== "string" || !/^[A-Za-z0-9]{1,16}$/.test(p.id) || typeof p.fen !== "string") {
			return null;
		}

		if (!Array.isArray(p.solution) || p.solution.length === 0) {
			return null;
		}

		let board;

		try {
			board = LoadFEN(p.fen);
		} catch (err) {
			return null;
		}

		let start_fen = board.fen(true);
		let moves = [];

		for (let s of p.solution) {
			if (typeof s !== "string") {
				return null;
			}
			s = board.c960_castling_converter(s);			// Lichess writes castling as e1g1, Nibbler as e1h1.
			if (board.illegal(s) !== "") {
				return null;
			}
			if (board.active === "w") {
				moves.push(`${board.fullmove}.`);
			} else if (moves.length === 0) {
				moves.push(`${board.fullmove}...`);
			}
			moves.push(board.nice_string(s));
			board = board.move(s);
		}

		let event = `Lichess puzzle ${p.id}`;
		if (Number.isSafeInteger(p.rating)) {
			event += ` (${p.rating})`;
		}
		if (o.win === true || o.win === false) {
			event += o.win ? ": solved" : ": failed";
		}

		let tags = [
			`[Event "${event}"]`,
			`[Site "https://lichess.org/training/${p.id}"]`,
		];

		let played = Number.isSafeInteger(o.date) ? new Date(o.date) : null;		// When the user played it, in milliseconds.

		if (played && !Number.isNaN(played.getTime())) {
			let two = (x) => x.toString().padStart(2, "0");
			let date = `${played.getUTCFullYear()}.${two(played.getUTCMonth() + 1)}.${two(played.getUTCDate())}`;
			tags.push(`[Date "${date}"]`);
			tags.push(`[UTCDate "${date}"]`);
			tags.push(`[UTCTime "${two(played.getUTCHours())}:${two(played.getUTCMinutes())}:${two(played.getUTCSeconds())}"]`);
		}

		tags.push(`[White "?"]`);
		tags.push(`[Black "?"]`);
		tags.push(`[Result "*"]`);
		tags.push(`[FEN "${start_fen}"]`);
		tags.push(`[SetUp "1"]`);

		return `${tags.join("\n")}\n\n${moves.join(" ")} *`;
	},

	lichess_daily_puzzle_pgn: function(o) {		// Fork: the puzzle of the day of Lichess as {pgn, solution}, or null. The game of pgn
												// ends at the position of the puzzle, and solution holds its moves, in the format of Nibbler.

		// The game comes as moves in SAN from the start, up to the move of the opponent that sets the puzzle. Each one is played
		// on a board, so that only legal moves go into the text, and the position reached must be the one of the puzzle (pieces,
		// side to move, castling rights). Otherwise the puzzle opens alone, at its position. The solution is checked from the
		// position where it will be played. Tags only get values that can't break a PGN.

		let p = o.puzzle;
		let g = o.game;

		if (typeof p.id !== "string" || !/^[A-Za-z0-9]{1,16}$/.test(p.id) || typeof p.fen !== "string" ||
			!Array.isArray(p.solution) || p.solution.length === 0) {
			return null;
		}

		let target;

		try {
			target = LoadFEN(p.fen);
		} catch (err) {
			return null;
		}

		let board = LoadFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
		let moves = [];

		for (let san of (typeof g.pgn === "string" ? g.pgn.split(" ") : [])) {
			if (san === "") {
				continue;
			}
			let [s, error] = board.parse_pgn(san);
			if (error) {
				moves = [];
				break;
			}
			if (board.active === "w") {
				moves.push(`${board.fullmove}.`);
			}
			moves.push(board.nice_string(s));
			board = board.move(s);
		}

		let key = (b) => b.fen(false, true).split(" ").slice(0, 3).join(" ");
		let alone = moves.length === 0 || key(board) !== key(target);

		if (alone) {
			board = target;
			moves = [];
		}

		let solution = [];

		for (let s of p.solution) {
			if (typeof s !== "string") {
				return null;
			}
			s = board.c960_castling_converter(s);			// Lichess writes castling as e1g1, Nibbler as e1h1.
			if (board.illegal(s) !== "") {
				return null;
			}
			solution.push(s);
			board = board.move(s);
		}

		let event = `Lichess puzzle of the day ${p.id}`;
		if (Number.isSafeInteger(p.rating)) {
			event += ` (${p.rating})`;
		}

		let tags = [
			`[Event "${event}"]`,
			`[Site "https://lichess.org/training/${p.id}"]`,
			`[Date "${DateString(new Date())}"]`,		// Lichess gives no date: the day it is loaded, as for a new game (NewRoot).
		];

		for (let colour of ["White", "Black"]) {
			let player = Array.isArray(g.players) ? g.players.find(x => x && x.color === colour.toLowerCase()) : undefined;
			let ok = player && typeof player.name === "string" && /^[A-Za-z0-9_-]{1,30}$/.test(player.name);
			tags.push(`[${colour} "${ok ? player.name : "?"}"]`);
		}

		tags.push(`[Result "*"]`);

		if (alone) {
			tags.push(`[FEN "${target.fen(true)}"]`);
			tags.push(`[SetUp "1"]`);
		}

		moves.push("*");

		return {pgn: `${tags.join("\n")}\n\n${moves.join(" ")}`, solution};
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Mouse and mouseclicks...

	set_active_square: function(new_point) {

		// We do this immediately so it's snappy and responsive, rather than waiting for the next draw cycle. But we don't
		// want to actually call draw() here since whatever called this may well end up triggering a draw anyway.

		let old_point = this.active_square;

		if (old_point) {
			let td = document.getElementById("underlay_" + old_point.s);
			td.style["background-color"] = "transparent";
			this.dirty_squares[old_point.x][old_point.y] = 0;		// Lame. This is the constant for EMPTY.
		}

		if (new_point) {
			let td = document.getElementById("underlay_" + new_point.s);
			td.style["background-color"] = config.active_square;
			this.dirty_squares[new_point.x][new_point.y] = 2;		// Lame. This is the constant for ACTIVE.
		}

		this.active_square = new_point ? new_point : null;
	},

	boardfriends_click: function(event) {

		let s = EventPathString(event, "overlay_");
		let p = Point(s);

		if (!p) {
			return;
		}

		if (this.play_engine_turn()) {										// Fork: the board waits for the move of the engine.
			this.set_active_square(null);
			this.set_special_message("Wait for the engine's move.", "yellow", 2000, this.tree.node);
			return;
		}

		this.hide_promotiontable();		// Just in case it's up.

		let ocm = this.info_handler.one_click_moves[p.x][p.y];
		let board = this.tree.node.board;

		if (!this.active_square && ocm && board.colour(p) !== board.active) {		// Note that we test colour difference
			this.set_active_square(null);											// to disallow castling moves from OCM
			this.move(ocm);															// since the dest is the rook (which
			return;																	// the user might want to click on.)
		}

		if (this.active_square) {
			let move = this.active_square.s + p.s;		// e.g. "e2e4" - note promotion char is handled by hub.move()
			this.set_active_square(null);
			let ok = this.move(move);
			if (!ok && config.click_spotlight) {		// No need to worry about spotlight arrows if the move actually happened
				this.draw_canvas_arrows();
			}
			return;
		}

		// So there is no active_square... create one?

		if (board.active === "w" && board.is_white(p)) {
			this.set_active_square(p);
			if (config.click_spotlight) {
				this.draw_canvas_arrows();
			}
		}
		if (board.active === "b" && board.is_black(p)) {
			this.set_active_square(p);
			if (config.click_spotlight) {
				this.draw_canvas_arrows();
			}
		}
	},

	infobox_click: function(event) {

		if (this.info_handler.clickers_are_valid_for_node(this.tree.node) === false) {
			return;
		}

		let n = EventPathN(event, "infobox_");
		let moves = this.info_handler.moves_from_click_n(n);

		if (!moves || moves.length === 0) {				// We do assume length > 0 below.
			this.maybe_searchmove_click(event);
			return;
		}

		// So it appears to be a real click in the infobox.........................................
		// I doubt moves can be an illegal sequence now but this check is not too expensive here...

		let illegal_reason = this.tree.node.board.sequence_illegal(moves);
		if (illegal_reason) {
			console.log("infobox_click(): " + illegal_reason);
			return;
		}

		switch (config.pv_click_event) {

		case 0:
			return;

		case 1:
			this.tree.make_move_sequence(moves);
			this.position_changed(false, true);
			return;

		case 2:
			this.tree.add_move_sequence(moves);
			return;
		}
	},

	maybe_searchmove_click: function(event) {

		let sm = EventPathString(event, "searchmove_");
		if (typeof sm !== "string" || (sm.length < 4 || sm.length > 5)) {
			return;
		}

		if (this.tree.node.searchmoves.includes(sm)) {
			this.tree.node.searchmoves = this.tree.node.searchmoves.filter(move => move !== sm);
		} else {
			this.tree.node.searchmoves.push(sm);
		}

		this.tree.node.searchmoves.sort();
		this.handle_search_params_change();
	},

	movelist_click: function(event) {
		if (this.tree.handle_click(event)) {
			this.position_changed(false, true);
		}
	},

	winrate_click: function(event) {

		let node = this.grapher.node_from_click(this.tree.node, event);

		if (!node) {
			return;
		}

		if (this.tree.set_node(node)) {
			this.position_changed(false, true);
		}
	},

	statusbox_click: function(event) {

		if (EventPathString(event, "gobutton")) {
			this.set_behaviour("analysis_free");
			return;
		}

		if (EventPathString(event, "haltbutton")) {
			this.set_behaviour("halt");
			return;
		}

		if (EventPathString(event, "lock_return")) {
			this.return_to_lock();
			return;
		}

		if (EventPathString(event, "loadabort")) {
			for (let loader of this.loaders) {
				loader.shutdown();
			}
			return;
		}
	},

	fullbox_click: function(event) {

		let n;

		// Fork: the box of File > Set up a position...

		if (position_editor.mousedown(event)) {
			return;
		}

		// Fork: the boxes of File > Game information..., Lichess > Import this game to Lichess... and Lichess > Send this game to a
		// private study...

		if (game_info.mousedown(event) || lichess_import.mousedown(event) || lichess_study.mousedown(event)) {
			return;
		}

		// Config item editor...

		if (EventPathString(event, "config_item_save") !== null) {
			if (event.button !== 2) {
				this.apply_fullbox_config_item_edit();
			}
			return;
		}

		if (EventPathString(event, "config_item_cancel") !== null) {
			this.hide_fullbox();
			return;
		}

		if (EventPathString(event, "config_item_web_link") !== null) {
			ipcRenderer.send("web_link", this.fullbox_web_link);
			return;
		}

		// Lichess count box (Load my Lichess games)...

		if (EventPathString(event, "lichess_count_load") !== null) {
			if (event.button !== 2) {
				this.apply_lichess_count_box();
			}
			return;
		}

		if (EventPathString(event, "lichess_count_cancel") !== null) {
			this.hide_fullbox();
			return;
		}

		// PGN chooser...

		n = EventPathN(event, "pgn_chooser_");
		if (typeof n === "number") {
			if (this.pgndata && n >= 0 && n < this.pgndata.count()) {
				this.cancel_pgn_loading();
				this.load_pgn_object(this.pgndata.getrecord(n));
			}
			return;
		}

		// PGN chooser, prev / next page buttons...

		n = EventPathN(event, "pgn_index_chooser_");
		if (typeof n !== "number") {
			n = EventPathN(event, "pgn_index_b_chooser_");
		}
		if (typeof n === "number") {
			this.pgn_choices_start = n;
			this.show_pgn_chooser();
			return;
		}

		// Engine chooser...

		n = EventPathN(event, "engine_chooser_");
		if (typeof n === "number") {
			let filepath = this.engine_choices[n];			// The array is remade every time the fast engine chooser is displayed
			if (filepath) {
				if (event.button === 2) {					// Right-click
					if (this.engine.filepath !== filepath) {
						delete engineconfig[filepath];
						if (bundled_engines.name(filepath) && config.removed_engines.includes(filepath) === false) {
							config.removed_engines.push(filepath);		// Fork: or else it would be back in the list at once
						}
						this.show_fast_engine_chooser();
					} else {
						this.show_fast_engine_chooser(true);				// Fork
					}
				} else {									// Any other click
					this.hide_fullbox();					// Fork: first, so that the node limit box of a new engine stays open
					this.switch_engine(filepath);
				}
			}
			return;
		}

		if (EventPathString(event, "restore_engines") !== null) {			// Fork: the last line of the engine chooser
			if (event.button !== 2) {
				config.removed_engines = [];
				this.show_fast_engine_chooser();
			}
			return;
		}

		// Node limit chooser (shown for a new engine, or by the menu)...

		n = EventPathN(event, "node_limit_chooser_");
		if (typeof n === "number") {
			if (event.button !== 2 && event.detail < 2) {						// Right-click does nothing. Nor does the second click of two, on a box just opened
				this.apply_node_limit_chooser(n);
			}
			return;
		}

		if (EventPathString(event, "node_limit_set") !== null) {				// Fork: these two are beside the field of that box
			if (event.button !== 2 && event.detail < 2) {
				this.apply_node_limit_input();
			}
			return;
		}

		if (EventPathString(event, "node_limit_cancel") !== null) {
			this.hide_fullbox();
			return;
		}

		// Fork: the box of Play > Play against an engine...

		let colour = EventPathString(event, "play_colour_");
		if (colour !== null) {
			if (event.button !== 2) {
				this.apply_play_box(colour);
			}
			return;
		}

		if (EventPathString(event, "play_cancel") !== null) {
			this.hide_fullbox();
			return;
		}

		if (EventPathString(event, "play_maia_chooser") !== null) {
			let filepath = this.maia_engine_filepath();
			if (filepath && event.button !== 2) {
				event.preventDefault();										// If that engine runs, the box is drawn again at once: its Elo field keeps the focus
				this.play_box_switch_engine(filepath, true);
			}
			return;
		}

		n = EventPathN(event, "play_engine_chooser_");
		if (typeof n === "number") {
			let filepath = this.play_engine_choices[n];					// The array is remade every time the box is drawn
			if (filepath && event.button !== 2) {
				this.play_box_switch_engine(filepath, false);
			}
			return;
		}

		// Fork: the boxes of Play > AI game analysis...

		for (let what of ["colour", "remember", "address", "analyse", "unit"]) {
			let value = EventPathString(event, `ai_${what}_`);
			if (value !== null) {
				if (event.button !== 2) {
					this.ai_box_choose(what, value);
				}
				return;
			}
		}

		if (EventPathString(event, "ai_go") !== null) {
			if (event.button !== 2) {
				this.apply_ai_box();
			}
			return;
		}

		if (EventPathString(event, "ai_cancel") !== null || EventPathString(event, "ai_close") !== null) {
			this.ai_box = null;
			this.hide_fullbox();
			return;
		}

		if (EventPathString(event, "ai_copy_again") !== null) {
			if (event.button !== 2 && this.ai_last_prompt) {
				clipboard_write(this.ai_last_prompt);
				this.set_special_message("Prompt copied again.", "blue", 3000);
			}
			return;
		}

		// Fork: the box of the bundled book (first start)...

		if (EventPathString(event, "bundled_book_yes") !== null) {
			if (event.button !== 2 && event.detail < 2) {
				this.next_startup_box();						// Fork: the box of the shortcuts, if it waits (Windows)
				this.set_book_reload_at_startup(true);
				this.load_bundled_book();
			}
			return;
		}

		if (EventPathString(event, "bundled_book_no") !== null) {
			if (event.button !== 2 && event.detail < 2) {
				this.next_startup_box();
			}
			return;
		}

		// Fork: the box of the shortcuts (Windows): yes for all of them, or only for those that exist.

		let shortcuts = EventPathString(event, "shortcuts_yes_");
		if (shortcuts !== null) {
			if (event.button !== 2 && event.detail < 2) {
				this.hide_fullbox();
				config.windows_shortcuts = "yes";
				this.save_config();
				ipcRenderer.send("make_shortcuts", shortcuts === "existing");
			}
			return;
		}

		if (EventPathString(event, "shortcuts_no") !== null) {
			if (event.button !== 2 && event.detail < 2) {
				this.hide_fullbox();
			}
			return;
		}

		// Fork: the box of Engine > Install the extra engines...

		if (EventPathString(event, "extra_engines_go") !== null) {
			if (event.button !== 2) {
				this.extra_engines_go();
			}
			return;
		}

		if (EventPathString(event, "extra_engines_cancel") !== null) {
			if (event.button !== 2) {
				ipcRenderer.send("extra_engines_cancel");			// The box says so when the main process has stopped.
			}
			return;
		}

		if (EventPathString(event, "extra_engines_close") !== null) {
			if (event.button !== 2) {
				this.hide_fullbox();
			}
			return;
		}

		// Fork: the box of Play > Mate puzzles > Install the puzzle database...

		if (EventPathString(event, "mate_puzzles_go") !== null) {
			if (event.button !== 2) {
				this.mate_puzzles_go();
			}
			return;
		}

		if (EventPathString(event, "mate_puzzles_cancel") !== null) {
			if (event.button !== 2) {
				ipcRenderer.send("mate_puzzles_cancel");			// The box says so when the main process has stopped.
			}
			return;
		}

		if (EventPathString(event, "mate_puzzles_close") !== null) {
			if (event.button !== 2) {
				this.hide_fullbox();
			}
			return;
		}
	},

	promotiontable_click: function(event) {
		let s = EventPathString(event, "promotion_chooser_");
		this.hide_promotiontable();
		this.move(s);
	},

	handle_file_drop: function(event) {
		if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0] && get_path_for_file(event.dataTransfer.files[0])) {
			if (!this.play_game_leave_ok()) {			// Fork: a game against an engine ends here, so ask first.
				return;
			}
			this.open(get_path_for_file(event.dataTransfer.files[0]));
			return;
		}
	},

	mouse_point: function() {
		let overlist = document.querySelectorAll(":hover");
		for (let item of overlist) {
			if (typeof item.id === "string" && item.id.startsWith("overlay_")) {
				return Point(item.id.slice(8));		// Possibly null
			}
		}
		return null;
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Settings (but NOT including UCI options)...

	toggle: function(option) {

		// Cases with their own handler...

		if (option === "flip") {
			if (position_editor.showing()) {		// Fork: the board one sees is the one that turns.
				position_editor.toggle_flip();
				return;
			}
			this.toggle_flip();
			return;
		}

		// Normal cases...

		config[option] = !config[option];

		// Cases that have additional actions after...

		if (option === "eval_bar") {
			this.rebuild_sizes();					// Calls set_eval_bar(). The board moves sideways, so the promotion table and graph must follow.
		}
		if (option === "book_explorer") {
			config.lichess_explorer = false;
			this.explorer_objects_cache = null;
		}
		if (option === "lichess_explorer") {
			config.book_explorer = false;
			this.explorer_objects_cache = null;
		}
		if (option === "coordinates") {
			this.set_coordinates();
		}
		if (option === "searchmoves_buttons") {
			this.tree.node.searchmoves = [];		// This is reasonable regardless of which way the toggle went.
			this.handle_search_params_change();
		}

		this.info_handler.must_draw_infobox();
		this.draw();
	},

	set_coordinates: function() {					// Applies config.coordinates to the board.
		boardfriends.classList.toggle("coordinates", config.coordinates ? true : false);
	},

	toggle_flip: function() {						// config.flip should not be directly set, call this function instead.

		config.flip = !config.flip;

		for (let x = 0; x < 8; x++) {
			for (let y = 0; y < 4; y++) {

				let first = document.getElementById(`overlay_${S(x, y)}`);
				let second = document.getElementById(`overlay_${S(7 - x, 7 - y)}`);
				SwapElements(first, second);

				first = document.getElementById(`underlay_${S(x, y)}`);
				second = document.getElementById(`underlay_${S(7 - x, 7 - y)}`);
				SwapElements(first, second);
			}
		}

		this.draw();								// For the canvas stuff.
	},

	set_arrow_filter: function(type, value) {
		config.arrow_filter_type = type;
		config.arrow_filter_value = value;
		this.draw();
	},

	set_looker_api: function(value) {

		if (config.looker_api === value) {
			return;
		}

		config.looker_api = value;

		this.looker.clear_queue();
		this.looker.refused_token = null;				// Fork: a choice of explorer asks again, even with a token that Lichess refused.

		if (value) {
			this.looker.add_to_queue(this.tree.node);
			let pause = this.lichess_pause();
			if (pause) {
				this.set_special_message(pause, "yellow", 5000);		// Fork: why the explorer has nothing to show.
			}
		}

		this.explorer_objects_cache = null;
		this.info_handler.must_draw_infobox();			// Fork: "API: ?" comes and goes with the tick, even if the engine is halted.
	},

	toggle_looker_api: function(value) {		// Fork: for Lichess > Results (masters) and (players). A click on the one in use stops it.

		// No explorer without an API token, as for Load my Lichess games. Lichess gives the games of the masters without one
		// (since 2026-11-19), but not those of the players: a single rule for both is simpler.

		if (config.lichess_token) {
			this.set_looker_api(config.looker_api === value ? null : value);
		} else {
			alert(messages.lichess_token_needed);
		}

		ipcRenderer.send("ack_looker_api", config.looker_api);			// The click has changed the tick in the menu.
	},

	without_looker: function(fn) {				// Fork: returns fn(), with nothing asked of the online API meanwhile (see NewHub()).

		// For what opens a puzzle or a game against an engine: the online API waits for its end, but only once it is set up,
		// just after its first position has been shown, which would thus be asked about.

		this.looker_hold = true;

		try {
			return fn();
		} finally {
			this.looker_hold = false;
		}
	},

	invert_searchmoves: function() {

		if (!config.searchmoves_buttons || Array.isArray(this.tree.node.searchmoves) === false) {
			return;
		}

		// It's no disaster if the result is wrong somehow, because
		// searchmoves are validated before being sent to Leela.

		let moveset = Object.create(null);

		for (let move of Object.keys(this.tree.node.table.moveinfo)) {
			moveset[move] = true;
		}

		for (let move of this.tree.node.searchmoves) {
			delete moveset[move];
		}

		this.tree.node.searchmoves = Object.keys(moveset);
		this.tree.node.searchmoves.sort();
		this.handle_search_params_change();
	},

	clear_searchmoves: function() {
		this.tree.node.searchmoves = [];
		this.handle_search_params_change();
	},

	set_pgn_font_size: function(n) {
		movelist.style["font-size"] = n.toString() + "px";
		fenbox.style["font-size"] = n.toString() + "px";
		config.pgn_font_size = n;
		config.fen_font_size = n;
	},

	set_arrow_size: function(width, radius, fontsize) {
		config.arrow_width = width;
		config.arrowhead_radius = radius;
		config.board_font = `${fontsize}px Arial`;
	},

	set_info_font_size: function(n) {
		infobox.style["font-size"] = n.toString() + "px";
		statusbox.style["font-size"] = n.toString() + "px";
		fullbox.style["font-size"] = n.toString() + "px";
		config.info_font_size = n;
		this.rebuild_sizes();
	},

	set_graph_height: function(sz) {
		config.graph_height = sz;
		this.rebuild_sizes();
		this.grapher.draw(this.tree.node);
	},

	set_board_size: function(sz) {
		config.square_size = Math.floor(sz / 8);
		config.board_size = config.square_size * 8;
		this.rebuild_sizes();
	},

	set_eval_bar: function() {						// Applies config.eval_bar and the board size to the eval bar.
		evalbar.style.display = config.eval_bar ? "block" : "none";
		evalbar.style.width = `${Math.floor(config.square_size / 4)}px`;
	},

	change_piece_set: function(directory) {
		if (directory) {
			if (images.validate_folder(directory) === false) {
				alert(messages.invalid_pieces_directory);
				return;
			}
		} else {
			directory = null;
		}
		images.load_from(directory || path.join(__dirname, "pieces"), (success) => {
			if (!success) {										// We still have the old pieces.
				alert(messages.pieces_failed_to_load);
				this.send_ack_piece_set();						// Fork: the tick goes back to them.
				return;
			}
			this.friendly_draws = New2DArray(8, 8, null);
			this.enemy_draws = New2DArray(8, 8, null);
			config["override_piece_directory"] = directory;
			config.piece_set = "";								// Fork: a folder of the user's, or the default pieces.
			this.send_ack_piece_set();
		});
	},

	set_piece_set: function(name) {					// Fork: a set that comes with Nibbler-NG, by its name (modules/bundled_themes.js).
		let directory = bundled_themes.piece_folder(name);
		if (images.validate_folder(directory) === false) {
			alert(messages.invalid_pieces_directory);
			this.send_ack_piece_set();
			return;
		}
		images.load_from(directory, (success) => {
			if (!success) {										// We still have the old pieces.
				alert(messages.pieces_failed_to_load);
				this.send_ack_piece_set();
				return;
			}
			this.friendly_draws = New2DArray(8, 8, null);
			this.enemy_draws = New2DArray(8, 8, null);
			config.override_piece_directory = null;
			config.piece_set = name;
			this.send_ack_piece_set();
		});
	},

	change_background: function(file, config_save = true) {
		if (file && fs.existsSync(file)) {
			let img = new Image();
			img.addEventListener("error", () => {				// Fork: the board had no squares any more, and that stayed.
				if (config.override_board === file) {
					this.change_background(null);
					alert(`${messages.bad_background} ${file}`);
				}
			});
			img.src = pathToFileURL(file).href;					// Fork: "file:///C:/foo/bar/whatever.png", with %23 for a # in the path
			boardsquares.style["background-image"] = `url("${img.src}")`;
		} else {
			boardsquares.style["background-image"] = background(config.light_square, config.dark_square, config.square_size);
		}
		if (config_save) {
			config.override_board = file;
			config.board_theme = "";							// Fork: an image of the user's, or the default board.
		}
		this.send_ack_board_theme((file && fs.existsSync(file)) ? null : "");		// Fork
	},

	set_board_theme: function(name, config_save = true) {		// Fork: a board that comes with Nibbler-NG, by its name (modules/bundled_themes.js).
		let board = bundled_themes.board(name);
		if (!board) {											// Unknown, or its image is missing: the default board.
			this.change_background(null, config_save);
			return;
		}
		if (board.file) {
			let img = new Image();
			img.src = pathToFileURL(board.file).href;			// Fork: as in change_background()
			boardsquares.style["background-image"] = `url("${img.src}")`;
		} else {
			boardsquares.style["background-image"] = background(board.light, board.dark, config.square_size);
		}
		if (config_save) {
			config.override_board = null;
			config.board_theme = name;
		}
		this.send_ack_board_theme(name);
	},

	rebuild_sizes: function() {

		// This assumes everything already exists.
		// Derived from the longer version in start.js, which it does not replace.

		boardfriends.width = canvas.width = boardsquares.width = config.board_size;
		boardfriends.height = canvas.height = boardsquares.height = config.board_size;

		rightgridder.style["height"] = `${canvas.height}px`;
		this.set_eval_bar();

		for (let y = 0; y < 8; y++) {
			for (let x = 0; x < 8; x++) {
				let td1 = document.getElementById("underlay_" + S(x, y));
				let td2 = document.getElementById("overlay_" + S(x, y));
				td1.width = td2.width = config.square_size;
				td1.height = td2.height = config.square_size;
			}
		}

		if (config.graph_height <= 0) {
			graph.style.display = "none";
		} else {
			graph.style.height = config.graph_height.toString() + "px";
			graph.style.display = "";
		}

		promotiontable.style.left = (boardsquares.offsetLeft + config.square_size * 2).toString() + "px";
		promotiontable.style.top = (boardsquares.offsetTop + config.square_size * 3.5).toString() + "px";
		promotiontable.style["background-color"] = config.active_square;

		this.grapher.invalidate();
		this.draw();
	},

	save_window_size: function() {
		let zoomfactor = parseFloat(querystring.parse(global.location.search.slice(1))["zoomfactor"]);
		config.width = Math.floor(window.innerWidth * zoomfactor);
		config.height = Math.floor(window.innerHeight * zoomfactor);
	},

	set_logfile: function(filename) {				// Arg can be null to stop logging.
		config.logfile = null;
		Log("Stopping log.");						// This will do nothing, but calling Log() forces it to close any open file.
		config.logfile = filename;
		this.send_ack_logfile();
	},

	set_language: function(s) {
		config.language = s;
		alert(translate.t("RESTART_REQUIRED", s));
	},

	send_ack_logfile: function() {
		ipcRenderer.send("ack_logfile", config.logfile);
	},

	send_ack_piece_set: function() {				// Fork: which entry of Display > Pieces the main process ticks.
		let msg = "";											// The default pieces.
		if (images.directory && path.resolve(images.directory) !== path.resolve(__dirname, "pieces")) {
			msg = bundled_themes.piece_set_of(images.directory);		// null for a folder of the user's.
		}
		ipcRenderer.send("ack_piece_set", msg);
	},

	send_ack_board_theme: function(msg) {			// Fork: the same for Display > Background. "" the default board, null an image of the user's.
		ipcRenderer.send("ack_board_theme", msg);
	},

	save_config: function() {
		if (!load_err1) {							// If the config file was broken, never save to it, let the user fix it.
			config_io.save(config);
		}
	},

	save_engineconfig: function() {
		if (!load_err2) {							// If the config file was broken, never save to it, let the user fix it.
			engineconfig_io.save(engineconfig);
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Misc...

	quit: function() {
		this.engine.shutdown();
		arbiter.quit();									// Fork
		this.save_config();
		this.save_engineconfig();
		ipcRenderer.send("terminate");
	},

	set_special_message: function(s, css_class, duration, node) {
		this.status_handler.set_special_message(s, css_class, duration, node);
		this.draw_statusbox();
	},

	infobox_to_clipboard: function() {
		let s = infobox.innerText;
		s = ReplaceAll(s, `${config.focus_on_text} `, "");
		s = ReplaceAll(s, `${config.focus_off_text} `, "");
		clipboard_write(this.tree.node.board.fen(true) + "\n" + statusbox.innerText + "\n\n" + s);
	},

	send_title: function() {
		let title = "Nibbler-NG";
		let root = this.tree.root;
		if (root.tags && root.tags.White && root.tags.White !== "White" && root.tags.Black && root.tags.Black !== "Black") {
			title += `: ${root.tags.White} - ${root.tags.Black}`;
		}
		ipcRenderer.send("set_title", UnsafeStringHTML(title));		// Fix any &amp; and that sort of thing in the names.
	},

	generate_simple_book: function() {		// Logs every line of the tree to the console, as a list of UCI move strings.
		let histories = this.tree.root.end_nodes().map(end => end.history_old_format());
		let text_lines = histories.map(h => "\t\"" + h.join(" ") + "\"");
		console.log("[\n" + text_lines.join(",\n") + "\n]");
	},

	run_script: function(filename) {

		const disallowed = ["position", "go", "stop", "ponderhit", "quit"];

		let buf;
		try {
			buf = fs.readFileSync(filename);
		} catch (err) {
			alert(err);
			return;
		}

		this.set_behaviour("halt");

		let s = buf.toString();
		let lines = s.split("\n").map(z => z.trim()).filter(z => z !== "");

		if (!config.allow_arbitrary_scripts) {
			for (let line of lines) {
				for (let d of disallowed) {
					if (line.startsWith(d)) {
						this.set_special_message(`${messages.invalid_script}`, "yellow");
						console.log(`Refused to run script: ${filename}`);
						return;
					}
				}
			}
		}

		console.log(`Running script: ${filename}`);

		for (let line of lines) {
			if (config.allow_arbitrary_scripts) {
				this.engine.send(line, true);			// Force mode, so setoptions don't get held back
			} else {
				this.engine.send(line);
			}
			console.log(line);
		}
		this.set_special_message(`${path.basename(filename)}: Sent ${lines.length} lines`, "blue");
	},

	fire_gc: function() {
		if (!global || !global.gc) {
			alert("Unable.");
		} else {
			global.gc();
		}
	},

	log_ram: function() {
		console.log(`RAM after ${Math.floor(performance.now() / 1000)} seconds:`);
		for (let foo of Object.entries(process.memoryUsage())) {
			let type = foo[0] + " ".repeat(12 - foo[0].length);
			let mb = foo[1] / (1024 * 1024);
			let mb_rounded = Math.floor(mb * 1000) / 1000;			// 3 d.p.
			console.log(type, "(MB)", mb_rounded);
		}
	},

	console: function(...args) {
		console.log(...args);
	},

	toggle_debug_css: function() {
		let ss = document.styleSheets[0];
		let i = 0;
		for (let rule of Object.values(ss.cssRules)) {
			if (rule.selectorText && rule.selectorText === "*") {
				ss.deleteRule(i);
				return;
			}
			i++;
		}
		ss.insertRule("* {outline: 1px dotted red;}");
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Fullbox (our full size info div)...

	show_pgn_chooser: function() {

		const interval = 100;

		if (!this.pgndata || this.pgndata.count() === 0) {
			fullbox_content.innerHTML = `<span class="green">No PGN loaded</span>`;
			this.show_fullbox();
			return;
		}

		let count = this.pgndata.count();

		if (this.pgn_choices_start >= count) {
			this.pgn_choices_start = Math.floor((count - 1) / interval) * interval;
		}
		if (this.pgn_choices_start < 0) {		// The most important thing, values < 0 will crash.
			this.pgn_choices_start = 0;
		}

		let lines = [];

		let max_ordinal_length = count.toString().length;

		let prevnextfoo = (count > interval) ?			// All these values get fixed on function entry if they're out-of-bounds. ids should be unique.
				`<span id="pgn_index_chooser_-99999999">Start </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start - 10000}"> <<<< </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start - 1000}"> <<< </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start - 100}"> << </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start + 100}"> >> </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start + 1000}"> >>> </span>|` +
				`<span id="pgn_index_chooser_${this.pgn_choices_start + 10000}"> >>>> </span>|` +
				`<span id="pgn_index_chooser_99999999"> End (${count}) </span>` +
				`&mdash; <span class="green">${SafeStringHTML(this.pgndata.source)}</span>`
			:
				`<span class="green">${SafeStringHTML(this.pgndata.source)}</span>`;

		lines.push(prevnextfoo);
		lines.push("<ul>");
		for (let n = this.pgn_choices_start; n < this.pgn_choices_start + interval; n++) {

			if (n < count) {

				let pad = n < 10 ? " " : "";

				let p = this.pgndata.getrecord(n);

				let s;

				let date = this.pgndata.show_dates ?												// Fixed width, so that the names stay aligned.
					`<span class="gray">${PGNStartString(p.tags).padEnd(16)}</span>  ` : "";

				if (this.pgndata.show_events) {			// Fork: studies and puzzles of Lichess. Tags are already HTML-escaped (PreParsePGN).
					let name = (p.tags.StudyName && p.tags.ChapterName) ? `${p.tags.StudyName}: ${p.tags.ChapterName}` : (p.tags.Event || "Unknown");
					s = `${pad}${n}. ${date}${name}`;
				} else if (p.tags.Result === "1-0") {
					s = `${pad}${n}. ${date}<span class="blue">${p.tags.White || "Unknown"}</span> - ${p.tags.Black || "Unknown"}`;
				} else if (p.tags.Result === "0-1") {
					s = `${pad}${n}. ${date}${p.tags.White || "Unknown"} - <span class="blue">${p.tags.Black || "Unknown"}</span>`;
				} else {
					s = `${pad}${n}. ${date}${p.tags.White || "Unknown"} - ${p.tags.Black || "Unknown"}`;
				}

				if (p.tags.Opening && p.tags.Opening !== "?") {
					s += `  <span class="gray">(${p.tags.Opening})</span>`;
				} else if (p.tags.Variant && p.tags.Variant.toLowerCase() !== "standard" && p.tags.Variant.toLowerCase() !== "from position") {
					s += `  <span class="gray">(${p.tags.Variant})</span>`;
				}

				lines.push(`<li class="pgnchooser" id="pgn_chooser_${n}">${s}</li>`);

			} else if (count > interval) {		// Pad the chooser with blank lines so the buttons at the bottom behave nicely. This is stupid though.

				lines.push(`<li><span class="darkgray">${n}.${n === count ? " [end]" : ""}</li>`);

			}
		}
		lines.push("</ul>");
		if (count > interval) {
			prevnextfoo = ReplaceAll(prevnextfoo, `span id="pgn_index_chooser_`, `span id="pgn_index_b_chooser_`);		// id should be unique per element.
			lines.push(prevnextfoo);
		}

		fullbox_content.innerHTML = lines.join("");
		this.show_fullbox(true);
	},

	show_sent_options: function() {

		let lines = [];

		lines.push(`<span class="yellow">${SafeStringHTML(this.engine.filepath) || "No engine loaded"}</span>`);
		lines.push("");

		for (let name of Object.keys(this.engine.sent_options)) {
			lines.push(`${SafeStringHTML(name)}<br>    <span class="green">${SafeStringHTML(this.engine.sent_options[name])}</span>`);
		}

		fullbox_content.innerHTML = lines.join("<br>");
		this.show_fullbox();
	},

	show_error_log: function() {
		fullbox_content.innerHTML = this.info_handler.error_log;
		this.show_fullbox();
	},

	parse_fullbox_config_item_value: function(item_name, raw) {

		raw = raw.trim();

		let defaults_has_item = Object.prototype.hasOwnProperty.call(config_io.defaults, item_name);
		let expected = defaults_has_item ? config_io.defaults[item_name] : config[item_name];

		if (Array.isArray(expected)) {
			try {
				let parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					return [parsed, null];
				}
				return [null, "Expected JSON array"];
			} catch (err) {
				return [null, "Expected JSON array"];
			}
		}

		if (typeof expected === "string") {
			return [raw, null];
		}

		if (typeof expected === "number") {
			let n = Number(raw);						// Note: Number("") === 0 for some reason.
			if (raw === "" || Number.isNaN(n)) {		// Therefore we check raw here.
				return [null, "Expected number"];
			}
			return [n, null];
		}

		if (typeof expected === "boolean") {
			let s = raw.toLowerCase();
			if (s === "true" || s === "1" || s === "yes" || s === "on") {
				return [true, null];
			}
			if (s === "false" || s === "0" || s === "no" || s === "off") {
				return [false, null];
			}
			return [null, `Expected boolean (true / false)`];
		}

		if (expected === null) {						// Null defaults are usually nullable strings.
			if (raw.toLowerCase() === "null") {
				return [null, null];
			}
			return [raw, null];
		}

		if (typeof expected === "object") {
			try {
				let parsed = JSON.parse(raw);
				if (parsed !== null && typeof parsed === "object" && Array.isArray(parsed) === false) {
					return [parsed, null];
				}
				return [null, "Expected JSON object"];
			} catch (err) {
				return [null, "Expected JSON object"];
			}
		}

		return [raw, null];
	},

	bad_lichess_token: function(value) {			// Fork: why this cannot be a token of Lichess, or null. fetch() refuses to send such a one.
		return /^\w*$/.test(value) ? null : "This is not a token of Lichess: it has a space, a line break or a character that none has. Copy it again.";
	},

	apply_fullbox_config_item_edit: function() {

		if (typeof this.fullbox_config_item !== "string") {
			return;
		}

		let textarea = document.getElementById("config_item_input");
		if (!textarea) {
			return;
		}

		let [value, err] = this.parse_fullbox_config_item_value(this.fullbox_config_item, textarea.value);

		if (this.fullbox_config_item === "lichess_token" && !err) {			// Fork
			err = this.bad_lichess_token(value);
		}

		if (err) {
			let errdiv = document.getElementById("config_item_error");
			if (errdiv) {
				errdiv.innerHTML = `<span class="red">${SafeStringHTML(err)}</span>`;
			}
			return;
		}

		config[this.fullbox_config_item] = value;
		if (this.fullbox_config_item === "lichess_token") {			// Fork: see send_ack_lichess_token().
			this.send_ack_lichess_token();
		}
		this.info_handler.must_draw_infobox();
		this.draw();
		this.hide_fullbox();
	},

	show_config_item_editor: function(item_name, web_link = null, web_text = "See web") {

		if (typeof item_name !== "string" || item_name === "") {
			return;
		}

		if (!Object.prototype.hasOwnProperty.call(config, item_name)) {
			fullbox_content.innerHTML =
				`<span class="red">Unknown config item: ${SafeStringHTML(item_name)}</span><br><br>` +
				`<span id="config_item_cancel" class="blue">Cancel</span>`;
			this.show_fullbox();
			return;
		}

		this.fullbox_config_item = item_name;
		this.fullbox_web_link = web_link;

		let current = config[item_name];
		let expected = Object.prototype.hasOwnProperty.call(config_io.defaults, item_name) ? config_io.defaults[item_name] : current;

		let expected_type = Array.isArray(expected) ? "array" : (expected === null ? "string or null" : typeof expected);
		let current_text = SafeStringHTML(stringify(current));

		let initial_input;
		if (typeof current === "string") {
			initial_input = current;
		} else if (current !== null && typeof current === "object") {
			try {
				initial_input = JSON.stringify(current, null, "\t");
			} catch (err) {
				initial_input = stringify(current);
			}
		} else {
			initial_input = stringify(current);
		}

		let lines = [];
		lines.push(`<div class="infoline">Editing: <span class="green">config.${SafeStringHTML(item_name)}</span></div>`);
		lines.push(`<div class="infoline">Current: <span class="green">${current_text}</span></div>`);
		if (web_link) {
			lines.push(`<div class="wrapped">${SafeStringHTML(web_text)}:</div>`);
			lines.push(`<div class="infoline"><span id="config_item_web_link" class="blue">${SafeStringHTML(web_link)}</span></div>`);
		}
		lines.push(`<textarea id="config_item_input" placeholder="Set the value here, then click 'Save'" rows="6"></textarea>`);
		lines.push(`<div class="infoline"><span id="config_item_save" class="blue">Save</span> | <span id="config_item_cancel" class="red">Cancel</span></div>`);
		lines.push(`<div id="config_item_error" class="infoline">&nbsp;</div>`);

		fullbox_content.innerHTML = lines.join("");
		this.show_fullbox();

		let textarea = document.getElementById("config_item_input");
		if (textarea) {
			textarea.value = initial_input;
			textarea.focus();
			textarea.select();
		}
	},

	show_fast_engine_chooser: function(refused = false) {		// Fork: refused, right after a try to remove the active engine.

		this.engine_choices = [];

		let divs = [];

		for (let filepath of this.known_engine_filepaths()) {		// Fork: not only the engines of engines.json

			let ac = (this.engine.filepath === filepath) ? ` <span class="blue">(active)</span>` : "";

			if (ac && refused) {			// Fork: said there, so that no line moves. A second right-click would remove the engine that has come under the mouse.
				ac = ` <span class="yellow">(active: load another one before removing it)</span>`;
			}

			let dirname = SafeStringHTML(path.dirname(filepath));
			let basename = SafeStringHTML(path.basename(filepath));

			let name = bundled_engines.name(filepath);
			let nm = name ? `<span class="gray">, ${SafeStringHTML(name)}</span>` : "";

			// Fork: the Elo and the recommended limit, on a line of their own: after a long name, they could be cut off.

			let limit = this.recommended_node_limit(filepath);
			let unit = bundled_engines.newentry(filepath).limit_by_time ? "ms" : "nodes";
			let figures = [this.engine_elo_string(filepath), limit ? `${CommaNum(limit)} ${unit} recommended` : ""].filter(s => s).join(", ");
			let fg = figures ? `<br><span class="gray">    ${figures}</span>` : "";

			divs.push(`<div class="enginechooser" id="engine_chooser_${this.engine_choices.length}"><span class="gray">${dirname}</span>` +
					  `<br>    ${basename}${nm}${ac}${fg}</div>`);

			this.engine_choices.push(filepath);					// After the above calc using length
		}

		if (divs.length === 0) {
			divs.push(`<div class="infoline" id="known_engines">No engines known yet.</div>`);
		} else {
			divs.unshift(`<div class="infoline green" id="known_engines">Click to load.<br>Right-click to remove from this list.</div>`);
		}

		// Fork...

		let removed = this.removed_engines();

		if (removed.length > 0) {
			let names = removed.map(o => o.name.split(",")[0]).join(", ");			// "Velvet 8.1.1", without "extra engine for Nibbler-NG"
			divs.push(`<div class="enginechooser" id="restore_engines"><span class="gray">Removed from this list: ${SafeStringHTML(names)}</span>` +
					  `<br>    Click here to show ${removed.length > 1 ? "them" : "it"} again</div>`);
		}

		this.engine_chooser_drawn = this.engine_choices.concat("", removed.map(o => o.filepath)).join("\n");

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();
		this.check_engine_files();
	},

	maybe_redraw_engine_chooser: function() {

		// Fork: as long as the box above is open, about once a second, an engine whose file is gone leaves its list, and an
		// engine whose file is there again, or was just installed, joins it.

		if (this.tick % 5 === 0 && document.getElementById("known_engines") !== null) {
			this.redraw_engine_chooser();
			if (fullbox.style.display === "block") {
				this.check_engine_files();
			}
		}
	},

	redraw_engine_chooser: function() {							// Only if the box shows, and if what it lists has changed.

		if (fullbox.style.display !== "block" || document.getElementById("known_engines") === null) {
			return;
		}

		if (this.known_engine_filepaths().concat("", this.removed_engines().map(o => o.filepath)).join("\n") !== this.engine_chooser_drawn) {
			this.show_fast_engine_chooser();
		}
	},

	// Fork: Engine > Install the extra engines... The main process holds what there is to know (see extra_engines.js and
	// main.js): the archive of extra engines that this Nibbler-NG names, its address, the folder it goes to, and what is
	// installed there. The box only shows it and waits for a click: nothing is asked of the network before. The download
	// runs in the main process, which reports through extra_engines_event(). Closing the box does not stop it, the entry
	// of the menu shows where it is.
	// Short lines: the box does not wrap text (white-space: pre) and hides what overflows.

	show_extra_engines_box: function(state) {

		if (!state) {
			return;
		}

		if (this.extra_engines && (state.running || this.extra_engines.unseen)) {
			this.extra_engines.state = state;				// The box comes back during a download, or after a failure
			this.extra_engines.unseen = false;				// that it did not show: keep what there is to show.
		} else {
			this.extra_engines = {state: state, stage: "idle"};
		}

		this.draw_extra_engines_box();
	},

	extra_engines_box_showing: function() {					// Whether the box on screen is this one.
		return fullbox.style.display === "block" && document.getElementById("extra_engines_status") !== null;
	},

	extra_engines_earlier_html: function() {

		// Windows: once the engines are next to Nibbler-NG, those that it put in the settings folder before, as it always did
		// up to 4.5.0, are of no more use to it. It never deletes them itself.

		let earlier = this.extra_engines.state.earlier;

		return earlier ? `<br>The engines installed earlier are still in the settings folder. You can delete this folder:<br>` +
						 `<span class="gray">    ${SafeStringHTML(earlier.dirpath)}</span>` : "";
	},

	extra_engines_status_html: function() {

		let o = this.extra_engines;
		let megabytes = n => Math.round(n / 1000000).toString();

		switch (o.stage) {

		case "download":
			return `<span class="yellow">Downloading: ${megabytes(o.done)} MB of ${megabytes(o.total)} MB ` +
				   `(${Math.floor(100 * o.done / o.total)} %)</span>`;
		case "check":
			return `<span class="yellow">Checking the SHA256 of the file received...</span>`;
		case "unpack":
			return `<span class="yellow">Unpacking: ${o.files} files</span>`;
		case "done":
			return `<span class="green">Done: ${o.files} files unpacked.</span><br>` +
				   `The engines are now in Engine > Choose known engine...<br>` +
				   `and in the box of Play > Play against an engine...${this.extra_engines_earlier_html()}`;
		case "failed":
			return `<span class="red">${SafeStringHTML(o.message).replace(/\. /g, ".<br>")}</span>${o.lost ? "" : "<br>Nothing was changed."}`;
		case "engine_running":
			return `<span class="red">The engine running now is one of the extra engines installed.<br>` +
				   `Choose another one first (Engine > Choose known engine...).</span>`;
		default:
			if (!o.state.installed && !o.state.earlier) {
				return "They are not installed yet.";
			}

			// Installed by this version of Nibbler-NG, or by another one. The names carry the versions of the engines.

			let installed = o.state.installed || o.state.earlier.installed;
			let same_archive = installed.sha256 === o.state.info.sha256;
			let same_versions = same_archive || (Array.isArray(installed.names) && installed.names.join("\n") === o.state.names.join("\n"));
			let by = typeof installed.version === "string" ? ` by Nibbler-NG ${SafeStringHTML(installed.version)}` : "";

			if (!o.state.installed) {
				let dirpath = `<span class="gray">    ${SafeStringHTML(o.state.earlier.dirpath)}</span>`;
				if (same_versions) {
					return `<span class="green">They are already in the settings folder</span>, in the same versions as above:<br>${dirpath}<br>` +
						   `There is no need to install them again: Nibbler-NG finds them there.`;
				}
				return `<span class="yellow">Other versions of these engines are in the settings folder</span>${by ? ", installed" + by : ""}:<br>${dirpath}<br>` +
					   `Nibbler-NG uses them until you install the versions above.`;
			}
			if (same_archive) {
				return `<span class="green">They are installed.</span> Installing again replaces them with the same files.${this.extra_engines_earlier_html()}`;
			}
			if (same_versions) {
				return `<span class="green">They are installed</span>${by}, in the same versions as above.<br>` +
					   `There is no need to install them again.${this.extra_engines_earlier_html()}`;
			}
			return `<span class="yellow">Other versions of these engines are installed</span>${by}.<br>` +
				   `Installing replaces them with the versions above.${this.extra_engines_earlier_html()}`;
		}
	},

	extra_engines_buttons_html: function() {

		switch (this.extra_engines.stage) {

		case "download":
		case "check":
		case "unpack":
			return `<span id="extra_engines_cancel" class="red">Cancel</span>`;
		case "done":
			return `<span id="extra_engines_close" class="blue">Close</span>`;
		case "failed":
			return `<span id="extra_engines_go" class="blue">Try again</span> | <span id="extra_engines_close" class="red">Close</span>`;
		default:
			return `<span id="extra_engines_go" class="blue">Download and install</span> | <span id="extra_engines_close" class="red">Cancel</span>`;
		}
	},

	draw_extra_engines_box: function() {

		let o = this.extra_engines;

		let names = o.state.names.map(s => `    ${SafeStringHTML(s)}`).join("<br>");

		let divs = [];

		divs.push(`<div class="infoline green">Install the extra engines</div>`);

		divs.push(`<div class="infoline">More engines to play against, each with an Elo setting:<br><span class="gray">${names}</span></div>`);

		divs.push(`<div class="infoline">One download of ${Math.round(o.state.info.size / 1000000)} MB, only when you click below, from:<br>` +
				  `<span class="gray">    ${SafeStringHTML(o.state.url)}</span></div>`);

		let refused = o.state.refused ? "<br>This is the settings folder: Nibbler-NG cannot write to its own folder." : "";

		divs.push(`<div class="infoline">Nibbler-NG checks the file against the SHA256 it came with, then unpacks it into:<br>` +
				  `<span class="gray">    ${SafeStringHTML(o.state.dirpath)}</span>${refused}</div>`);

		divs.push(`<div id="extra_engines_status" class="infoline">${this.extra_engines_status_html()}</div>`);

		divs.push(`<div id="extra_engines_buttons" class="infoline">${this.extra_engines_buttons_html()}</div>`);

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();
	},

	extra_engines_go: function() {

		let o = this.extra_engines;

		if (!o || ["download", "check", "unpack"].includes(o.stage)) {
			return;
		}

		// An engine that runs from the folder to replace would keep its files open (Windows refuses to move them).

		if (this.engine.filepath && this.engine.filepath.startsWith(o.state.dirpath + path.sep)) {
			o.stage = "engine_running";
			this.draw_extra_engines_box();
			return;
		}

		o.stage = "download";
		o.done = 0;
		o.total = o.state.info.size;
		this.draw_extra_engines_box();

		ipcRenderer.send("extra_engines_install");
	},

	extra_engines_event: function(msg) {

		// From the main process: {stage: "download", done, total}, {stage: "check"}, {stage: "unpack", files},
		// {stage: "done", files} or {stage: "failed", message, lost} (see replace() in work_folder.js for lost).

		let o = this.extra_engines;

		if (!o || typeof msg !== "object" || msg === null) {
			return;
		}

		let stage_changed = o.stage !== msg.stage;

		Object.assign(o, msg);

		if (msg.stage === "done") {
			o.state.installed = {file: o.state.info.file, sha256: o.state.info.sha256, version: o.state.version, names: o.state.names};
			config.removed_engines = config.removed_engines.filter(filepath => filepath.startsWith(o.state.dirpath + path.sep) === false);
		}

		if (this.extra_engines_box_showing() === false) {
			if (msg.stage === "done") {
				this.set_special_message("Extra engines installed", "green", 5000);
			} else if (msg.stage === "failed") {
				o.unseen = true;
				this.set_special_message("Extra engines not installed (see the Engine menu)", "red", 5000);
			}
			return;
		}

		if (stage_changed) {
			document.getElementById("extra_engines_buttons").innerHTML = this.extra_engines_buttons_html();
		}

		document.getElementById("extra_engines_status").innerHTML = this.extra_engines_status_html();
	},

	// Fork: Play > Mate puzzles > Install the puzzle database..., as the box of the extra engines above. The main process
	// holds what there is to know (see mate_puzzles.js and main.js): the package of mate puzzles of this Nibbler-NG, its
	// address, the folder it goes to, and what is installed there. The download runs in the main process, which reports
	// through mate_puzzles_event(), and enables Play > Mate puzzles > New puzzle and the levels once it is done.
	// Short lines: the box does not wrap text (white-space: pre) and hides what overflows.

	show_mate_puzzles_box: function(state) {

		if (!state) {
			return;
		}

		if (this.mate_puzzles && (state.running || this.mate_puzzles.unseen)) {
			this.mate_puzzles.state = state;				// The box comes back during a download, or after a failure
			this.mate_puzzles.unseen = false;				// that it did not show: keep what there is to show.
		} else {
			this.mate_puzzles = {state: state, stage: "idle"};
		}

		this.draw_mate_puzzles_box();
	},

	mate_puzzles_box_showing: function() {					// Whether the box on screen is this one.
		return fullbox.style.display === "block" && document.getElementById("mate_puzzles_status") !== null;
	},

	mate_puzzles_status_html: function() {

		let o = this.mate_puzzles;
		let megabytes = n => Math.round(n / 1000000).toString();

		switch (o.stage) {

		case "download":
			return `<span class="yellow">Downloading: ${megabytes(o.done)} MB of ${megabytes(o.total)} MB ` +
				   `(${Math.floor(100 * o.done / o.total)} %)</span>`;
		case "check":
			return `<span class="yellow">Checking the SHA256 of the file received...</span>`;
		case "unpack":
			return `<span class="yellow">Unpacking: ${o.files} files</span>`;
		case "done":
			return `<span class="green">Done: ${o.files} files unpacked.</span><br>` +
				   `Choose a level in Play > Mate puzzles, then New puzzle.`;
		case "failed":
			return `<span class="red">${SafeStringHTML(o.message).replace(/\. /g, ".<br>")}</span>${o.lost ? "" : "<br>Nothing was changed."}`;
		default:
			if (!o.state.installed) {
				return "They are not installed yet.";
			}
			if (o.state.installed.sha256 === o.state.info.sha256) {
				return `<span class="green">They are installed.</span> Installing again replaces them with the same files.`;
			}

			// Installed by another version of Nibbler-NG, from another dump of the database.

			let of = typeof o.state.installed.source_date === "string" ? ` (database of ${SafeStringHTML(o.state.installed.source_date)})` : "";
			let by = typeof o.state.installed.version === "string" ? ` by Nibbler-NG ${SafeStringHTML(o.state.installed.version)}` : "";

			return `<span class="yellow">Other puzzles are installed</span>${of}${by}.<br>` +
				   `Installing replaces them with those above.`;
		}
	},

	mate_puzzles_buttons_html: function() {

		switch (this.mate_puzzles.stage) {

		case "download":
		case "check":
		case "unpack":
			return `<span id="mate_puzzles_cancel" class="red">Cancel</span>`;
		case "done":
			return `<span id="mate_puzzles_close" class="blue">Close</span>`;
		case "failed":
			return `<span id="mate_puzzles_go" class="blue">Try again</span> | <span id="mate_puzzles_close" class="red">Close</span>`;
		default:
			return `<span id="mate_puzzles_go" class="blue">Download and install</span> | <span id="mate_puzzles_close" class="red">Cancel</span>`;
		}
	},

	draw_mate_puzzles_box: function() {

		let o = this.mate_puzzles;

		let divs = [];

		divs.push(`<div class="infoline green">Install the puzzle database</div>`);

		divs.push(`<div class="infoline">The puzzles of Play > Mate puzzles: the mates in 1 to 5 or more<br>` +
				  `of the puzzle database of Lichess,<br>` +
				  `<span class="gray">    as of ${SafeStringHTML(o.state.info.source_date)}</span></div>`);

		divs.push(`<div class="infoline">One download of ${Math.round(o.state.info.size / 1000000)} MB, only when you click below, from:<br>` +
				  `<span class="gray">    ${SafeStringHTML(o.state.url)}</span></div>`);

		divs.push(`<div class="infoline">Nibbler-NG checks the file against the SHA256 it came with, then unpacks it into:<br>` +
				  `<span class="gray">    ${SafeStringHTML(o.state.dirpath)}</span></div>`);

		divs.push(`<div id="mate_puzzles_status" class="infoline">${this.mate_puzzles_status_html()}</div>`);

		divs.push(`<div id="mate_puzzles_buttons" class="infoline">${this.mate_puzzles_buttons_html()}</div>`);

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();
	},

	mate_puzzles_go: function() {

		let o = this.mate_puzzles;

		if (!o || ["download", "check", "unpack"].includes(o.stage)) {
			return;
		}

		o.stage = "download";
		o.done = 0;
		o.total = o.state.info.size;
		this.draw_mate_puzzles_box();

		ipcRenderer.send("mate_puzzles_install");
	},

	mate_puzzles_event: function(msg) {

		// From the main process: {stage: "download", done, total}, {stage: "check"}, {stage: "unpack", files},
		// {stage: "done", files} or {stage: "failed", message, lost} (see replace() in work_folder.js for lost).

		let o = this.mate_puzzles;

		if (!o || typeof msg !== "object" || msg === null) {
			return;
		}

		let stage_changed = o.stage !== msg.stage;

		Object.assign(o, msg);

		if (msg.stage === "done") {
			o.state.installed = {file: o.state.file, sha256: o.state.info.sha256, version: o.state.version, source_date: o.state.info.source_date};
		}

		if (this.mate_puzzles_box_showing() === false) {
			if (msg.stage === "done") {
				this.set_special_message("Mate puzzles installed", "green", 5000);
			} else if (msg.stage === "failed") {
				o.unseen = true;
				this.set_special_message("Mate puzzles not installed (see Play > Mate puzzles)", "red", 5000);
			}
			return;
		}

		if (stage_changed) {
			document.getElementById("mate_puzzles_buttons").innerHTML = this.mate_puzzles_buttons_html();
		}

		document.getElementById("mate_puzzles_status").innerHTML = this.mate_puzzles_status_html();
	},

	show_node_limit_box: function(special_flag) {		// Fork: called by the menu: Engine > Limit - normal > Other value..., for example.

		if (!this.engine.filepath) {
			this.set_special_message("No engine is running: choose one first.", "yellow");
			return;
		}

		// Like any box, this one stops the engine. Once it is answered, what was going on goes on, as it does when the other
		// values of the menu are chosen. Not the evaluation for the AI analysis, which is over, nor an analysis locked to a
		// position that is no longer on the board. If the box shows already, for the other limit perhaps, it has stopped it before.

		let again = fullbox.style.display === "block" && document.getElementById("node_limit_cancel") !== null && this.node_limit_chooser_path === this.engine.filepath;
		let locked_elsewhere = config.behaviour === "analysis_locked" && this.leela_lock_node !== this.tree.node;
		let resume = this.ai_run || locked_elsewhere ? null : config.behaviour;

		if (again) {
			resume = this.node_limit_chooser_resume;
		}

		this.show_node_limit_chooser(null, special_flag ? "special" : "normal");
		this.node_limit_chooser_resume = resume;
	},

	show_node_limit_chooser: function(filepath, menu) {

		// Shown by engine_start() when it has just made a new entry in engineconfig, which has a node limit of 1, and
		// (fork) by show_next_node_limit_chooser(), with the path of an engine that came with Nibbler, not running yet.
		// Closing the box without a click (Escape, or a search starting) just leaves that limit as it is.
		// Fork: shown by the menu as well, for the engine that runs: menu is then "normal" or "special", the limit to change.

		this.node_limit_chooser_path = filepath || this.engine.filepath;
		this.node_limit_chooser_menu = menu || null;
		this.node_limit_chooser_resume = null;

		let dirname = SafeStringHTML(path.dirname(this.node_limit_chooser_path));
		let basename = SafeStringHTML(path.basename(this.node_limit_chooser_path));

		let name = bundled_engines.name(this.node_limit_chooser_path);		// Fork: the name of an engine that came with Nibbler
		let nm = name ? `<span class="gray">, ${SafeStringHTML(name)}</span>` : "";

		// Fork: the limit is a time if the entry of the engine says so (Engine > Limit by time instead of nodes, or an engine
		// that ignores a limit in nodes, such as Arasan).

		let entry = engineconfig[this.node_limit_chooser_path];
		let by_time = entry.limit_by_time;
		let special = menu === "special";

		let title = `${by_time ? "Time limit in ms" : "Node limit"} for this ${menu ? "" : "new "}engine${special ? ", playing or evaluating" : ""}`;

		let divs = [];

		divs.push(`<div class="infoline green">${title}:<br><span class="gray">${dirname}</span>` +
				  `<br>    ${basename}${nm}</div>`);

		let lines = ["Click a value, or type another one below."];

		if (special) {
			lines.push("It applies to each move, and to each position evaluated.");
			lines.push("A game at a chosen Elo or Skill Level has its own limit.");
		} else {
			lines.push("Unlimited means that a search never stops by itself.");
		}

		if (!menu) {
			lines.push("Closing this box (Escape) keeps 1: a search stops at once.");
			lines.push("You can change it at any time in Engine > Limit - normal.");
		}

		divs.push(`<div class="infoline">${lines.join("<br>")}</div>`);

		let values = special ? [1, 100, 500, 1000, 10000, 100000, 1000000, 10000000] : [1, 1000, 10000, 100000, 1000000, 10000000, 0];
		let recommended = this.recommended_node_limit(this.node_limit_chooser_path, special);

		for (let n of values) {													// 0 is Unlimited
			if (by_time && n > 100000) {										// 100 seconds
				continue;
			}
			divs.push(`<div class="enginechooser" id="node_limit_chooser_${n}">${n > 0 ? CommaNum(n) : "Unlimited"}` +
					  `${n === recommended ? ` <span class="gray">(recommended)</span>` : ""}</div>`);
		}

		divs.push(`<div class="infoline">Other value: <input id="node_limit_input" type="text" value=""> <span id="node_limit_set" class="blue">Set</span>` +
				  `${menu ? ` | <span id="node_limit_cancel" class="red">Cancel</span>` : ""}</div>`);
		divs.push(`<div id="node_limit_message" class="infoline">&nbsp;</div>`);

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();

		let input = document.getElementById("node_limit_input");
		let now = special ? entry.search_nodes_special : entry.search_nodes;

		if (menu && typeof now === "number" && now >= 1) {
			input.value = now.toString();						// Without commas, which would be wrong once a digit is added.
		}

		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter") {
				this.apply_node_limit_input();
			}
		});
		input.focus();
		input.select();
		fullbox.scrollTop = 0;									// The title first, even if the window is too small for the whole box.
	},

	recommended_node_limit: function(filepath, special) {

		// Fork: the limit that Nibbler-NG recommends for an engine, or null. For analysis, it is in the file of the engines that
		// come with Nibbler-NG, so any other engine has none: its speed is not known. When the engine that runs plays or
		// evaluates a line, it is what Nibbler-NG gives it when it is new (see receive_misc()). In both cases, only if that is a
		// time or a number of nodes as the limit of the engine is now.

		let entry = bundled_engines.newentry(filepath);

		if (engineconfig[filepath] && engineconfig[filepath].limit_by_time !== entry.limit_by_time) {
			return null;
		}

		if (!special) {
			return bundled_engines.recommended(filepath);
		}

		if (!this.engine.ever_received_uciok) {
			return null;
		}

		return this.engine.leelaish || entry.options["MultiPV"] ? entry.search_nodes_special : 10000000;
	},

	apply_node_limit_input: function() {

		// Fork: the value typed in that box, as 20000, 20,000, 20.000 or 20 000.

		let s = document.getElementById("node_limit_input").value.trim();
		let n = /^(\d+|\d{1,3}([\s,.]\d{3})+)$/.test(s) ? parseInt(s.replace(/[\s,.]/g, ""), 10) : NaN;

		if (n >= 1 && n <= 1000000000) {
			this.apply_node_limit_chooser(n);
		} else {
			let message = document.getElementById("node_limit_message");
			message.innerHTML = `<span class="red">Please enter a whole number from 1 to 1,000,000,000.</span>`;
			message.scrollIntoView({block: "nearest"});
		}
	},

	apply_node_limit_chooser: function(n) {				// The value clicked or typed in the box, 0 for Unlimited.

		let special = this.node_limit_chooser_menu === "special";
		let resume = null;

		if (this.engine.filepath === this.node_limit_chooser_path) {	// The box is for the running engine
			this.set_node_limit_generic(n, special);					// 0 (Unlimited) becomes null
			resume = this.node_limit_chooser_resume;
		} else if (engineconfig[this.node_limit_chooser_path]) {		// Fork: an engine not running, such as one that came with Nibbler
			engineconfig[this.node_limit_chooser_path][special ? "search_nodes_special" : "search_nodes"] = n > 0 ? n : null;
		}
		let back_to_play_box = this.play_box_return;					// Fork: read before the box is hidden, which forgets it
		this.save_config();												// Fork: the answer is written at once, not only at quit,
		this.save_engineconfig();										// before the next box makes the entry of the next engine
		this.show_next_node_limit_chooser();							// Fork: the next box of the first start, if any, else hides this one
		if (back_to_play_box && fullbox.style.display !== "block") {
			this.draw_play_box();										// Fork: the engine was chosen in Play > Play against an engine...
		} else if (resume && fullbox.style.display !== "block") {
			this.set_behaviour(resume);									// Fork: see show_node_limit_box()
		}
	},

	show_next_node_limit_chooser: function() {

		// Fork: on the first start, the node limit of the engines that came with Nibbler and are not running is asked in
		// turn, one box per engine (see start_bundled_engine()). A click in a box shows the next one; closing a box
		// without a click ends the sequence (see hide_fullbox()). The entry is made when its box shows, as engine_start()
		// does for a new engine, so that closing the box keeps 1, as the box says. The box of the bundled book comes next,
		// then, on Windows, that of the shortcuts (see next_startup_box()).

		while (this.node_limit_queue.length > 0) {
			let filepath = this.node_limit_queue.shift();
			if (!engineconfig[filepath]) {
				engineconfig[filepath] = bundled_engines.newentry(filepath);
				console.log(`Creating new entry in engineconfig for ${filepath}`);
				this.show_node_limit_chooser(filepath);
				return;
			}
		}

		if (this.bundled_book_question) {
			this.show_bundled_book_box();
			return;
		}

		this.next_startup_box();
	},

	show_bundled_book_box: function() {

		// Fork: a box of the first start, after the node limit boxes, if any (see show_next_node_limit_chooser() and
		// 99_start.js): whether to use the opening book that comes with Nibbler-NG. Yes loads it and checks Play > Reload book
		// at startup. No, or closing the box (Escape), leaves Nibbler-NG without a book. Play > Use the bundled book loads it
		// at any time. Short lines: the box does not wrap text (white-space: pre) and hides what overflows.

		this.bundled_book_question = false;

		let divs = [];

		divs.push(`<div class="infoline green">Opening book</div>`);

		divs.push(`<div class="infoline">Nibbler-NG comes with the opening book of GNU Chess, in the public domain.<br>` +
				  `When the engine plays (Play > Play against an engine..., Play this colour or Start<br>` +
				  `self-play), it plays the moves of the book first, up to Play > Book depth limit.<br>` +
				  `Display > Book frequency arrows shows them.</div>`);

		divs.push(`<div class="infoline">Use it? It will then be loaded at each start (Play > Reload book at startup).<br>` +
				  `You can change this at any time in the Play menu.</div>`);

		divs.push(`<div class="enginechooser" id="bundled_book_yes">Use this book</div>`);
		divs.push(`<div class="enginechooser" id="bundled_book_no">No book</div>`);

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();
	},

	next_startup_box: function() {

		// Fork: ends a box of the start (a node limit, the bundled book), then shows the box of the shortcuts if it waits for
		// them (see shortcuts_box()). hide_fullbox() alone forgets it, as closing a box (Escape) ends the boxes of the start.

		let question = this.shortcuts_question;
		this.hide_fullbox();

		if (question) {
			this.shortcuts_question = question;
			this.show_shortcuts_box();
		}
	},

	shortcuts_box: function(other, exe, others) {

		// Fork: called by the main process at startup, on Windows only (see shortcuts_at_startup() in main.js). other is ""
		// when the shortcuts were never offered, else the copy of Nibbler-NG that they open in place of exe, this one. others
		// is the number of other shortcuts to Nibbler-NG that they would replace. A box of the first start goes first, if one
		// is open: this box follows the last of them (see next_startup_box()).

		this.shortcuts_question = [other, exe, others];

		if (fullbox.style.display !== "block") {
			this.show_shortcuts_box();
		}
	},

	show_shortcuts_box: function() {

		// Fork: the box of the shortcuts (see windows_shortcuts.js). Its answer is no from the moment it shows, which is what
		// closing it (Escape) means: Nibbler-NG then never asks again, and the first choice makes it yes. Short lines: the
		// box does not wrap text (white-space: pre) and hides what overflows.

		let [other, exe, others] = this.shortcuts_question;
		this.shortcuts_question = null;

		config.windows_shortcuts = "no";
		this.save_config();

		let divs = [];

		divs.push(`<div class="infoline green">Shortcuts</div>`);

		if (!other) {
			divs.push(`<div class="infoline">Add Nibbler-NG to the Start menu and to the desktop?<br>` +
					  `The Start menu gets a folder Nibbler-NG, with Nibbler-NG and a link to its website.<br>` +
					  `The shortcuts open this copy of Nibbler-NG:<br>` +
					  `<span class="gray">    ${SafeStringHTML(exe)}</span></div>`);
			if (others > 0) {
				divs.push(`<div class="infoline">Your ${others === 1 ? "other shortcut" : others + " other shortcuts"} to Nibbler-NG ` +
						  `then ${others === 1 ? "goes" : "go"} to the Recycle Bin.</div>`);
			}
			divs.push(`<div class="infoline">You can also do it later: File > Add to Start menu and desktop.</div>`);
			divs.push(`<div class="enginechooser" id="shortcuts_yes_all">Add the shortcuts</div>`);
			divs.push(`<div class="enginechooser" id="shortcuts_no">No shortcuts</div>`);
		} else {
			divs.push(`<div class="infoline">The shortcuts of Nibbler-NG open another copy:<br>` +
					  `<span class="gray">    ${SafeStringHTML(other)}</span><br>` +
					  `Make them open this one?<br>` +
					  `<span class="gray">    ${SafeStringHTML(exe)}</span></div>`);
			divs.push(`<div class="infoline">If not, Nibbler-NG leaves them alone from now on.<br>` +
					  `File > Add to Start menu and desktop makes them again at any time.</div>`);
			divs.push(`<div class="enginechooser" id="shortcuts_yes_existing">Open this copy</div>`);
			divs.push(`<div class="enginechooser" id="shortcuts_no">Leave them as they are</div>`);
		}

		fullbox_content.innerHTML = divs.join("");
		this.show_fullbox();
	},

	add_shortcuts: function() {						// Fork: File > Add to Start menu and desktop (Windows only).
		config.windows_shortcuts = "yes";
		this.save_config();
		ipcRenderer.send("make_shortcuts", false);
	},

	shortcuts_made: function(failed, existing_only, removed) {

		// Fork: the answer of the main process, once it has written the shortcuts (see windows_shortcuts.make()), and moved the
		// others to the Recycle Bin: removed says how many.

		if (failed.length > 0) {
			alert(`These shortcuts could not be written:\n\n${failed.join("\n")}`);
		} else if (existing_only) {
			this.set_special_message("The shortcuts now open this copy of Nibbler-NG.", "blue", 5000);
		} else if (removed > 0) {
			let others = removed === 1 ? "another" : `${removed} others`;
			this.set_special_message(`Shortcuts added, ${others} moved to the Recycle Bin.`, "blue", 5000);
		} else {
			this.set_special_message("Shortcuts added to the Start menu and the desktop.", "blue", 5000);
		}
	},

	// ---------------------------------------------------------------------------------------------------------------------
	// Showing and hiding things...

	show_promotiontable: function(partial_move) {

		let pieces = this.tree.node.board.active === "w" ? ["Q", "R", "B", "N"] : ["q", "r", "b", "n"];

		for (let piece of pieces) {
			let td = document.getElementsByClassName("promotion_" + piece.toLowerCase())[0];		// Our 4 TDs each have a unique class.
			td.id = "promotion_chooser_" + partial_move + piece.toLowerCase();						// We store the actual move in the id.
			td.width = config.square_size;
			td.height = config.square_size;
			td.style["background-image"] = images[piece].string_for_bg_style;
		}

		promotiontable.style.display = "block";
	},

	hide_promotiontable: function() {
		promotiontable.style.display = "none";
	},

	show_fullbox: function(keep_place) {		// Fork: keep_place is for the list of the games, which comes back where it was left.
		this.set_behaviour("halt");
		this.hide_promotiontable();
		this.play_box_return = false;			// Fork: set again by play_box_switch_engine(), for the box it has just opened
		fenbox.blur();							// Fork: behind the box, what is typed there would not show, and Enter would load it
		fenbox.tabIndex = -1;					// Fork: nor does the Tab key go there
		if (fullbox.style.display !== "block") {
			fullbox.style.display = "block";
			if (!keep_place) {
				fullbox.scrollTop = 0;			// Fork: the box before this one may have been left scrolled
			}
		}
	},

	hide_fullbox: function() {
		this.fullbox_config_item = null;
		this.fullbox_web_link = null;
		this.node_limit_queue = [];				// Fork: closing a box ends the node limit boxes of the first start
		this.bundled_book_question = false;		// Fork: and the box of the bundled book that follows them
		this.shortcuts_question = null;			// Fork: and the box of the shortcuts, which then shows at the next start
		this.lichess_games_type = null;
		this.play_box_return = false;			// Fork: the box of Play > Play against an engine... does not come back
		fenbox.tabIndex = 0;
		fullbox.style.display = "none";
	},

	box_guard: function(what) {

		// Fork: for a game, or a list, that Lichess or a file takes some time to give. Called when it is asked for, returns the
		// function that opens it once it is there, given the function that does so. What opens closes any box. But if the user
		// has opened since then one where something is set up or typed (see box_open() in 99_start.js), that would be lost: it
		// waits until this box is closed, and if the game has been replaced by then, or what File > Game information... says of it,
		// it does not open at all, since it would replace the new one. If the box was there when it was asked for, it does close it.
		// what names it in the message. And it would end a game against an engine started since then, so the question is asked, as
		// in play_game_guard().

		let over_box = box_open();

		return (fn) => {

			let open = () => {
				if (this.play_game_leave_ok()) {
					fn();
				} else {
					this.set_special_message(`Not opened, since the game against the engine goes on: ${what}.`, "yellow", 10000);
				}
			};

			if (over_box || !box_open()) {
				open();
				return;
			}

			let root = this.tree.root;
			let tags = JSON.stringify(root.tags);

			let wait = () => {
				if (fullbox.style.display === "block") {		// That box, or the next one.
					setTimeout(wait, 100);
				} else if (this.tree.root === root && JSON.stringify(root.tags) === tags) {
					open();
				} else {
					this.set_special_message(`Not opened, since the game on the board has changed meanwhile: ${what}.`, "yellow", 10000);
				}
			};

			wait();
		};
	},

	escape: function() {					// Set things into a clean state.
		this.hide_fullbox();
		this.hide_promotiontable();
		if (this.active_square) {
			this.set_active_square(null);
			if (config.click_spotlight) {
				this.draw_canvas_arrows();
			}
		}
	},
};

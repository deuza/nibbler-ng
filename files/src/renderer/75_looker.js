"use strict";

// Rate limit strategy - thanks to Sopel:
//
// .running holds the item in-flight.
// .pending holds a single item to send after.
//
// Note: Don't store the retrieved info in the node.table, because the logic
// there is already a bit convoluted with __touched, __ghost and whatnot (sadly).
//
// Note: format of entries in the DB is {type: "foo", moves: {}}
// where moves is a map of string --> object

function NewLooker() {
	let looker = Object.create(null);
	looker.running = null;
	looker.pending = null;
	looker.all_dbs = Object.create(null);
	looker.bans = Object.create(null);			// db --> time of last ban. Fork: after 3 failures in a row only, see failed().
	looker.refused_token = config.lichess_token ? null : "";	// Fork: the API token that Lichess last refused, "" for none sent. See query_api().
	looker.failures = 0;						// Fork: how many requests have failed in a row. See failed().
	looker.held = () => false;					// Fork: replaced by NewHub(). While true, nothing is asked nor looked up.
	looker.paused = () => false;				// Fork: replaced by NewHub(). While true, nothing is asked: Lichess has answered 429.
	Object.assign(looker, looker_props);
	return looker;
}

let looker_props = {

	clear_queue: function() {
		this.running = null;
		this.pending = null;
	},

	add_to_queue: function(node) {				// Fork: takes the node, not its board, to look at the positions before it.

		let board = node.board;

		if (!config.looker_api || !board.normalchess) {
			return;
		}

		if (this.held()) {						// Fork: see NewLooker().
			return;
		}

		if (this.exhausted(config.looker_api, node)) {
			return;
		}

		// Is there a reason the test for whether we've already looked up this
		// position isn't done here, but is done later at query_api()? I forget.

		let query = {							// Since queries are objects, different queries can always be told apart.
			board: board,
			db_name: config.looker_api
		};

		if (!this.running) {
			this.send_query(query);
		} else {
			this.pending = query;
		}
	},

	send_query: function(query) {

		this.running = query;

		// It is ESSENTIAL that every call to send_query() eventually generates a call to query_complete()
		// so that the item gets removed from the queue. While we don't really need to use promises, doing
		// it as follows lets me just have a single place where query_complete() is called. I guess.

		this.query_api(query).catch(error => {
			console.log("Query failed:", error);
		}).finally(() => {
			this.query_complete(query);
		});
	},

	query_complete: function(query) {

		if (this.running !== query) {			// Possible if clear_queue() was called.
			return;
		}

		let next_query = this.pending;

		this.running = null;
		this.pending = null;

		if (next_query) {
			this.send_query(next_query);
		}
	},

	exhausted: function(db_name, node) {

		// Fork: true once the database has had no move for 3 positions of the line that leads to this one, with no position
		// after them where it had some. Lichess then has nothing more to say about the line (a transposition back into its
		// games is the rare exception), so there is no point in asking: the requests stop where the database runs out, at
		// move 5 or at move 40. The positions never asked about (those skipped here, or those of a game loaded then jumped
		// through) are passed over, so a line that was never asked about at all is asked.

		let db = this.get_db(db_name);
		if (!db) {
			return false;
		}

		let empty = 0;
		for (let n = node.parent; n; n = n.parent) {
			let entry = db[n.board.fen(false, true)];
			if (!entry) {
				continue;
			}
			if (Object.keys(entry.moves).length > 0) {
				return false;
			}
			empty++;
			if (empty >= 3) {
				return true;
			}
		}
		return false;
	},

	get_db: function(db_name) {					// Creates it if needed.

		if (typeof db_name !== "string") {
			return null;
		}

		if (!this.all_dbs[db_name]) {
			this.all_dbs[db_name] = Object.create(null);
		}

		return this.all_dbs[db_name];
	},

	new_entry: function(db_name, board) {		// Creates a new (empty) entry in the database (to be populated elsewhere) and returns it.

		let entry = {
			type: db_name,
			moves: {},
		};

		let db = this.get_db(db_name);
		db[board.fen(false, true)] = entry;
		return entry;
	},

	lookup: function(db_name, board) {

		// Return the full entry for a position. When repeatedly called with the same params, this should
		// return the same object (unless it changes of course). Returns null if not available.

		if (this.held()) {						// Fork: see NewLooker(). The infobox sorts the moves by these figures.
			return null;
		}

		let db = this.get_db(db_name);
		if (db) {								// Remember get_db() can return null.
			let ret = db[board.fen(false, true)];
			if (ret) {
				return ret;
			}
		}
		return null;							// I guess we tend to like null over undefined. (Bad habit?)
	},

	set_ban: function(db_name) {
		this.bans[db_name] = performance.now();
	},

	failed: function(db_name) {

		// Fork: called when a request fails for a reason that query_api() does not deal with itself, as it does a 429 or a
		// 401: Lichess out of reach, or any other HTTP error. Such a request leaves no entry, so that each position asks
		// again, one request a position, for nothing. After 3 of them in a row, nothing more is asked of that explorer for
		// a minute.

		this.failures++;

		if (this.failures >= 3) {
			this.failures = 0;
			this.set_ban(db_name);
			hub.set_special_message("Opening explorer: 3 requests failed, paused for a minute.", "red", 5000);
		}
	},

	query_api(query) {		// Returns a promise, which is solely used by the caller to attach some cleanup catch/finally()

		if (this.held()) {														// Fork: see NewLooker(). This one was waiting behind another.
			return Promise.resolve();											// Consider this case a satisfactory result.
		}

		if (this.lookup(query.db_name, query.board)) {							// We already have a result for this board.
			return Promise.resolve();											// Consider this case a satisfactory result.
		}

		if (this.bans[query.db_name]) {
			if (performance.now() - this.bans[query.db_name] < 60000) {			// No requests within 1 minute of the ban.
				return Promise.resolve();										// Consider this case a satisfactory result.
			}
		}

		if (this.paused()) {													// Fork: see hub.lichess_pause().
			return Promise.resolve();											// Consider this case a satisfactory result.
		}

		// Fork: when Lichess refuses the API token, or the lack of one (401), it would refuse it for every position: one
		// request a position, for nothing, as long as the explorer is ticked. So nothing more is asked until the token
		// changes, or until an explorer is chosen again (see hub.set_looker_api()). An application that starts without a
		// token takes this refusal for granted (see NewLooker()): it asks nothing, and says nothing about the token.

		let token = typeof config.lichess_token === "string" ? config.lichess_token : "";

		if (this.refused_token === token) {
			return Promise.resolve();											// Consider this case a satisfactory result.
		}

		let friendly_fen = query.board.fen(true, true);
		let fen_for_web = ReplaceAll(friendly_fen, " ", "%20");

		let url;

		if (query.db_name === "lichess_masters") {
			url = `https://explorer.lichess.org/masters?topGames=0&fen=${fen_for_web}`;
		} else if (query.db_name === "lichess_plebs") {
			url = `https://explorer.lichess.org/lichess?variant=standard&topGames=0&recentGames=0&fen=${fen_for_web}`;
		} else {
			return Promise.reject(new Error("Bad db_name"));
		}

		let fetch_options = {
			headers: {"User-Agent": "Nibbler"}
		};

		if ((query.db_name === "lichess_masters" || query.db_name === "lichess_plebs") && config.lichess_token) {
			fetch_options.headers["Authorization"] = `Bearer ${config.lichess_token}`;
		}

		return fetch(url, fetch_options).catch(error => {						// Fork: Lichess out of reach
			this.failed(query.db_name);
			throw error;
		}).then(response => {
			if (response.status === 429) {										// rate limit hit
				hub.lichess_ban_time = performance.now();						// Fork: for all that asks Lichess, see hub.lichess_pause().
				hub.set_special_message("429 Too Many Requests", "red", 5000);	// relies on hub being in script/global scope, which it is
				throw new Error("rate limited");
			}
			if (response.status === 401) {										// Fork: token refused, or needed and not set (see above)
				this.refused_token = token;
				hub.set_special_message(token ? "Lichess rejected the API token: opening explorer stopped." :
												"Lichess asks for an API token: opening explorer stopped.", "red", 5000);
				throw new Error("token refused");
			}
			if (!response.ok) {													// ok means status in range 200-299
				this.failed(query.db_name);										// Fork
				throw new Error("response.ok was false");
			}
			this.failures = 0;													// Fork: see failed()
			return response.json();
		}).then(raw_object => {
			this.handle_response_object(query, raw_object);
		});
	},

	handle_response_object: function(query, raw_object) {

		let board = query.board;
		let o = this.new_entry(query.db_name, board);

		// If the raw_object is invalid, now's the time to return - after the empty object
		// has been stored in the database, so we don't do this lookup again.

		if (typeof raw_object !== "object" || raw_object === null || Array.isArray(raw_object.moves) === false) {
			return;			// This can happen e.g. if the position is checkmate.
		}

		// Our Lichess moves need to know the total number of games so they can return valid stats.
		// While the total is available as raw_object.white + raw_object.black + raw_object.draws,
		// it's probably better to sum up the items that we're given.

		let lichess_position_total = 0;

		if (query.db_name === "lichess_masters" || query.db_name === "lichess_plebs") {
			for (let raw_item of raw_object.moves) {
				lichess_position_total += raw_item.white + raw_item.black + raw_item.draws;
			}
		}

		// Now add moves to the entry...

		for (let raw_item of raw_object.moves) {

			let move = raw_item.uci;
			move = board.c960_castling_converter(move);

			if (query.db_name === "lichess_masters" || query.db_name === "lichess_plebs") {
				o.moves[move] = new_lichess_move(board, raw_item, lichess_position_total);
			}
		}

		// Note that even if we get no info, we still leave the empty object o in the database,
		// and this allows us to know that we've done this search already.
	},
};


// Below are some functions which use the info a server sends about a single move to create our
// own object containing just what we need (and with a prototype containing some useful methods).


function new_lichess_move(board, raw_item, position_total) {		// The object with info about a single move in a lichess object.
	let ret = Object.create(lichess_move_props);
	ret.active = board.active;
	ret.white = raw_item.white;
	ret.black = raw_item.black;
	ret.draws = raw_item.draws;
	ret.total = raw_item.white + raw_item.draws + raw_item.black;
	ret.position_total = position_total;
	return ret;
}

let lichess_move_props = {

	text: function(pov) {								// pov can be null for current

		let actual_pov = pov ? pov : this.active;
		let wins = actual_pov === "w" ? this.white : this.black;
		let ev = (wins + (this.draws / 2)) / this.total;

		let win_string = (ev * 100).toFixed(1);
		let weight_string = (100 * this.total / this.position_total).toFixed(0);

		return `API win: <span class="blue">${win_string}%</span> freq: <span class="blue">${weight_string}%</span> [${NString(this.total)}]`;
	},

	sort_score: function() {
		return this.total;
	},
};


"use strict";

// Fork: the box of Lichess > Import this game to Lichess...
//
// The game displayed gets a page on Lichess, which anyone can open: POST /api/import takes a PGN and answers with the ID of
// the game. The box shows everything that will be sent, and nothing leaves before the user clicks. With the API token, the
// game goes to the account of the token, which alone can delete it. Without an account, nobody ever can.
//
// What comes from Lichess has its page already, and is not sent again: the box gives the address of that page. So a chapter
// of a private study stays private. Once its moves have changed, it is another game, which can be sent like one begun in
// Nibbler-NG.
//
// The first functions know nothing of the box: they read the game and return text.

const LICHESS_IMPORT_MAX_PLIES = 600;			// Lichess keeps no more of an imported game (Analysis.MAX_PLIES in lila).
const LICHESS_IMPORT_UNSURE = "This game may be public already. Send it again, unchanged, to find out: " +
	"Lichess makes no second page for a game that it has.";

function GameNodes(root) {

	// The nodes of the game, root first: the main line, up to the position where the user resigned, if it goes on after it.
	// Moves tried there since are not those of the game (see hub.resign_play_game()).

	let nodes = AiAnalysisMainLine(root);
	let i = nodes.indexOf(root.resigned_node);

	return i === -1 ? nodes : nodes.slice(0, i + 1);
}

function GameLine(root, max_plies = Infinity) {

	// The first position and the moves of the game, in a string: two games are the same if they have the same one.

	let moves = GameNodes(root).slice(1, max_plies + 1).map(node => node.move);

	return [root.board.fen(false, true), ...moves].join(" ");
}

function GameOver(root) {

	// How the last position of the game ends it, or "": a checkmate, a stalemate, or too few pieces left to give mate. Not a
	// third repetition nor the 50-move rule, which give a draw only if a player claims it: a game that stops there may have
	// been won on time, and then its Result tag says so.

	let reason = GameNodes(root).pop().terminal_reason();

	return ["Checkmate", "Stalemate", "Insufficient Material"].includes(reason) ? reason : "";
}

function GameHasSetup(root) {					// Whether the game starts from another position than the usual one.
	return root.board.fen(true) !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
}

function LichessImportTag(root, name) {			// What the PGN says there, or "". The tags are kept ready for HTML.
	return UnsafeStringHTML(root.tags[name]) || "";
}

function LichessImportChapter(root) {

	// The page of the chapter of a Lichess study, or of the game of a broadcast, that the game comes from, or null. It has a
	// tag of its own in what Lichess exports now, one for each. That of a chapter was in the Site before, and that of the game
	// of a broadcast is there as well.

	for (let name of ["ChapterURL", "GameURL", "Site"]) {
		let s = LichessImportTag(root, name);
		if (/^https:\/\/lichess\.org\/(study\/\w{8}\/\w{8}|broadcast\/[\w\/-]+)$/.test(s)) {
			return s;
		}
	}

	return null;
}

function LichessImportPage(root) {

	// What Lichess has already, if it needs no request to be known, as {title, text, url, note}, or null. That is a puzzle,
	// a chapter of a study, a game of a broadcast, or a game of the list of those that a user has imported, which Lichess gives
	// without their IDs. It gives no address either for the games of the user's own broadcasts, which come with their studies
	// (see download_lichess_games() for the tags that name the user).

	let site = LichessImportTag(root, "Site");
	let chapter = LichessImportChapter(root);
	let username = LichessImportTag(root, "LichessImportOf");
	let broadcaster = LichessImportTag(root, "LichessBroadcastOf");

	if (/^https:\/\/lichess\.org\/training\/\w+$/.test(site)) {
		return {
			title: "This is a Lichess puzzle, not a game",
			text: "Its page:",
			url: site,
			note: "Only a game can be imported.",
		};
	}

	if (root.loaded_line !== GameLine(root)) {
		return null;
	}

	if (chapter && chapter.includes("/study/")) {
		return {
			title: "This is a chapter of a Lichess study",
			text: "Its page:",
			url: chapter,
			note: "It is not imported: an imported game is public, and this study may be private.\nIf you change its moves, it becomes a new game.",
		};
	}

	if (chapter || /^[\w-]+$/.test(broadcaster)) {
		return {
			title: "This is a game of a Lichess broadcast",
			text: chapter ? "Its page:" : "It is in one of the broadcasts of this account:",
			url: chapter || `https://lichess.org/broadcast/by/${broadcaster}`,
			note: "It is not imported: an imported game is public, and this broadcast may be private.\nIf you change its moves, it becomes a new game.",
		};
	}

	if (/^[\w-]+$/.test(username)) {
		return {
			title: "This game is already on Lichess",
			text: "It is one of the games imported there:",
			url: `https://lichess.org/@/${username}/imported`,
			note: "It is not imported again. If you change its moves, it becomes a new game.",
		};
	}

	return null;
}

function LichessImportID(root) {

	// The ID of the game on Lichess, or null. Its GameId tag comes first: Lichess writes it for every game, while the Site of
	// a game imported there is the one of the PGN. It is saved with the game, unless its moves have changed (see pgn_tags()),
	// and then the Site alone tells. The Site must be an address: LichessGameID() reads any word of 8 letters as an ID, and
	// "Budapest" is one.

	let site = LichessImportTag(root, "Site");
	let id = LichessGameID(LichessImportTag(root, "GameId")) || (site.includes("lichess.org/") ? LichessGameID(site) : null);

	// A game imported from here has the ID that Lichess gave it, unless it is again the one that was loaded with another ID.

	if (root.lichess_import_id && (!id || root.loaded_line !== GameLine(root))) {
		return root.lichess_import_id;
	}

	return id;
}

function LichessImportResult(root) {

	// The result of the game, as AiAnalysisResult() gives it, unless the Result tag names a winner and the last position does
	// not end the game by itself (see GameOver()). A draw that a player has to claim counts if the moves have changed since the
	// game was loaded: the winner is then that of another game.

	let tag = root.tags.Result;
	let reason = GameNodes(root).pop().terminal_reason();

	return (tag === "1-0" || tag === "0-1") && (!reason || won_before_the_claim(root, reason)) ? tag : AiAnalysisResult(root);
}

function LichessImportFields(root, record) {

	// What the box shows when it opens, from the tags of the game. record is that of a game played against an engine (see
	// hub.play_record()), else null. What a tag does not say is left empty.

	let tag = (name) => {
		let s = LichessImportTag(root, name);
		return /^[?.]*$/.test(s) ? "" : s;									// "?", "????.??.??"
	};

	let fields = {
		white: tag("White") === "White" ? "" : tag("White"),				// The names of a game that has none (see NewRoot()).
		black: tag("Black") === "Black" ? "" : tag("Black"),
		white_elo: /^\d+$/.test(tag("WhiteElo")) ? tag("WhiteElo") : "",
		black_elo: /^\d+$/.test(tag("BlackElo")) ? tag("BlackElo") : "",
		event: tag("Event"),
		site: tag("Site"),
		round: tag("Round"),
		date: tag("Date"),
		result: LichessImportResult(root),
	};

	if (record) {

		let side = record.colour === "w" ? "black" : "white";				// That of the engine.
		let strength = record.strength;

		if (player_unnamed(root, side === "white" ? "White" : "Black")) {
			fields[side] = record.opponent;
			if (strength && strength.kind === "maia") {
				fields[side] = "Maia";
			}
			if (strength && strength.kind === "skill") {
				fields[side] += `, Skill Level ${strength.value}`;
			} else if (strength && !record.then) {
				fields[`${side}_elo`] = strength.value.toString();
			}
			if (record.then) {
				fields[side] += `, then ${record.then}`;		// Another engine went on with the game, at full strength.
			}
		}
	}

	return fields;
}

function LichessImportNewFields(root) {

	// The same for a game whose moves have changed since it was loaded. It is a new game, of today: its players, its result
	// and the rest were those of the other one. So a draw that a player has to claim is a draw here, while AiAnalysisResult()
	// would leave it to the winner that the Result tag names.

	let reason = root.get_end().terminal_reason();

	return {
		white: "",
		black: "",
		white_elo: "",
		black_elo: "",
		event: "",
		site: `${package_json.productName} ${package_json.version}`,
		round: "",
		date: DateString(new Date()),
		result: reason === "Checkmate" ? AiAnalysisResult(root) : reason ? "1/2-1/2" : "*",
	};
}

function LichessImportTermination(root, b) {

	// How the game ended, in the words that Lichess knows, or "" if nothing says so: Lichess then only gives the winner.
	// "Normal" is for a checkmate or a draw on the board and, with a winner, for a resignation.

	if (GameOver(root) || (b.result === "1/2-1/2" && GameNodes(root).pop().terminal_reason())) {
		return "Normal";
	}

	if (b.changed || b.result === "*" || b.result !== root.tags.Result) {
		return "";
	}

	if (b.resigned) {
		return "Normal";
	}

	let s = LichessImportTag(root, "Termination").toLowerCase();

	for (let known of ["Normal", "Time forfeit", "Abandoned", "Rules infraction"]) {
		if (s === known.toLowerCase()) {
			return known;
		}
	}

	return s.includes("won on time") ? "Time forfeit" : "";
}

function LichessTagLines(root, tags) {

	// The tags of a PGN for Lichess, from a list of [name, value]: those that have a value, and the first position if it is not
	// the usual one.

	if (GameHasSetup(root)) {
		tags = tags.concat([["Variant", root.board.normalchess ? "" : "Chess960"], ["FEN", root.board.fen(true)], ["SetUp", "1"]]);
	}

	return tags.filter(([name, value]) => value).map(([name, value]) => `[${name} "${SafeStringPGN(value)}"]`).join("\n");
}

function LichessMaybeDone(err) {

	// Whether Lichess may have done what it was asked, though hub.lichess_fetch() failed with this error: no answer came, or it
	// was that of a server in trouble, or it cannot be read. A 4xx is a refusal: nothing was done.

	return !(err.status >= 400 && err.status < 500);
}

function LichessUsername() {					// A promise for the name of the account that the API token belongs to.
	return hub.lichess_fetch("https://lichess.org/api/account", "application/json", true).then(text => {
		return hub.lichess_parse(text, false, o => typeof o.username === "string")[0].username;
	});
}

function LichessImportPGN(root, b) {

	// The PGN that is sent, from the fields of the box: the seven usual tags, those that Lichess reads as well, and the moves of
	// the game alone, on one line, as Lichess writes it. The same game always gives the same text, which Lichess recognises: it
	// then answers with the game it has, instead of making another one.

	let tags = [
		["Event", b.event || "?"], ["Site", b.site || "?"], ["Date", b.date || "????.??.??"], ["Round", b.round || "?"],
		["White", b.white || "?"], ["Black", b.black || "?"], ["Result", b.result],
		["WhiteElo", b.white_elo], ["BlackElo", b.black_elo], ["Termination", LichessImportTermination(root, b)],
	];

	let tokens = [];
	let nodes = GameNodes(root);

	for (let i = 0; i < nodes.length - 1; i++) {
		let board = nodes[i].board;
		if (i === 0 || board.active === "w") {
			tokens.push(board.next_number_string());
		}
		tokens.push(board.nice_string(nodes[i + 1].move));
	}

	tokens.push(b.result);

	return LichessTagLines(root, tags) + "\n\n" + tokens.join(" ") + "\n";
}

// ---------------------------------------------------------------------------------------------------------------------
// The box...

const lichess_import = {

	box: null,					// What the box shows: the fields of LichessImportFields(), and what goes with them (see start()).

	showing: function() {
		return fullbox.style.display === "block" && document.getElementById("import_cancel") !== null;
	},

	open: function() {									// Called by the menu, through hub.show_lichess_import_box().

		let root = hub.tree.root;
		let refusal = root.children.length === 0 ? "There is no game to import: the main line has no move." : hub.lichess_refusal();

		if (refusal) {
			alert(refusal);
			return;
		}

		let page = LichessImportPage(root);
		let id = LichessImportID(root);

		if (page) {
			this.draw_page(page);
		} else if (id) {
			this.compare(root, id);
		} else {
			this.start(root, LichessImportChapter(root));
		}
	},

	compare: function(root, id) {

		// Whether the game has changed is asked of Lichess, which gives its moves to anyone: it may have been changed and saved
		// in Nibbler-NG, then opened again. Nothing is published by this, and the token is not sent. The answer is never taken
		// from the cache: Lichess lets it be kept for a day, and the game may have been deleted since.

		let b = {};
		let url = `https://lichess.org/${id}`;
		let line = GameLine(root, LICHESS_IMPORT_MAX_PLIES);			// Lichess has cut a longer game there.

		this.box = b;

		fullbox_content.innerHTML = `<div class="wrapped">` +
			`<div class="infoline green">Import this game to Lichess</div>` +
			`<div class="infoline">Asking Lichess for the moves of ${url}...</div>` +
			`<div class="infoline"><span id="import_cancel" class="red">Cancel</span></div></div>`;

		hub.show_fullbox();
		hub.lichess_start("Asking Lichess for the moves of the game...");

		hub.lichess_fetch(`https://lichess.org/game/export/${id}?pgnInJson=true&clocks=false&evals=false`, "application/json", false, {cache: "no-store"}).then(text => {

			let game = hub.lichess_parse(text, false)[0];

			if (LichessGameInProgress(game)) {
				throw new Error("This game is still being played on Lichess.");
			}

			let original;

			try {
				original = LoadPGNRecord(PreParsePGN(Buffer.from(game.pgn)));
			} catch (err) {
				throw new Error("Lichess sent a reply that Nibbler-NG cannot read.");
			}

			let same = GameLine(original, LICHESS_IMPORT_MAX_PLIES) === line;
			DestroyTree(original);
			return same;

		}).catch(err => {

			if (err.status === 404) {					// Deleted there: the game has no page any more, and can have a new one.
				return null;
			}

			throw err;

		}).then(same => {

			hub.lichess_end();

			if (this.box !== b || !this.showing()) {	// Closed, or opened again on another game.
				return;
			}

			if (same) {
				this.draw_page({
					title: "This game is already on Lichess",
					text: "Its page:",
					url: url,
					note: "It is not imported again. If you change its moves, it becomes a new game.",
				});
			} else {
				this.start(root, same === null ? null : url);
			}

		}).catch(err => {

			hub.lichess_end();

			if (this.box === b && this.showing()) {
				hub.hide_fullbox();
				alert(err.message);
			}
		});
	},

	start: function(root, origin) {

		// Opens the box on a game that Lichess does not have. origin is the page that it had there before its moves changed, or
		// null. A game begun in Nibbler-NG keeps its players, even if it goes on after it was imported.

		let record = hub.play_record(root);
		let loaded = typeof root.loaded_line === "string";
		let changed = loaded && (origin !== null || root.loaded_line !== GameLine(root));
		let sent = root.lichess_import_sent;											// What left, if no clear answer came back (see send()).

		this.box = Object.assign({
			root: root,
			origin: origin,
			changed: changed,
			resigned: record !== null && Boolean(root.resigned_node),					// Else the box of File > Game information... gave the result.
			user_side: record && player_unnamed(root, record.colour === "w" ? "White" : "Black") ? (record.colour === "w" ? "white" : "black") : null,
			account: config.lichess_token ? true : false,
			username: "",
			unsure: false,
		}, changed ? LichessImportNewFields(root) : LichessImportFields(root, record), sent && sent.line === GameLine(root) ? sent : {});

		if (!config.lichess_token) {
			this.name_user("");
		}

		this.draw();
		this.fetch_account();
	},

	name_user: function(username) {

		// In a game against an engine, the user is given the name of the Lichess account, or else the one that the box of
		// Play > AI game analysis... has saved. A name that is there already stays.

		let key = this.box.user_side;

		if (key && this.box[key].trim() === "") {
			this.box[key] = username || (typeof config.ai_player_name === "string" ? config.ai_player_name : "");
			let input = document.getElementById(`import_${key}`);
			if (input) {
				input.value = this.box[key];
			}
		}
	},

	fetch_account: function() {

		// With a token, the box names the account that the game will go to. The box is not drawn again for that: the field in
		// which the user is typing would lose the cursor.

		let b = this.box;

		if (!b.account) {
			return;
		}

		hub.lichess_start("Asking Lichess for the name of your account...");

		LichessUsername().then(username => ({username, message: ""}), err => ({username: "", message: err.message})).then(o => {

			hub.lichess_end();

			if (this.box !== b || !this.showing()) {
				return;
			}

			b.username = o.username;
			this.read();
			this.name_user(o.username);

			document.getElementById("import_username").textContent = this.username_text();
			document.getElementById("import_message").innerHTML = this.message_html(o.message, "red");
		});
	},

	token_changed: function() {

		// Called by hub.send_ack_lichess_token(). Without a token, the game would belong to nobody, while the box says that the
		// user will be able to delete it: the box changes at once, and nothing leaves before another click.

		let b = this.box;

		if (b && b.account && !config.lichess_token) {
			this.update(b, () => {
				b.account = false;
			}, "The API token is gone: this game can only be sent without an account.", "yellow");
		}
	},

	username_text: function() {
		return this.box.username ? `, ${this.box.username}` : "";
	},

	message_html: function(message, colour) {
		return message ? `<span class="${colour}">${SafeStringHTML(message)}</span>` : "&nbsp;";
	},

	update: function(b, fn, message, colour) {

		// Changes the box and draws it again, with what the user has typed meanwhile, unless it is closed or shows another game.
		// Returns whether it did.

		if (this.box !== b || !this.showing()) {
			return false;
		}

		this.read();
		fn();
		this.draw(message, colour);
		return true;
	},

	read: function() {									// The fields of the box, into this.box.
		for (let input of document.querySelectorAll(".import_input")) {
			this.box[input.id.slice("import_".length)] = input.value;
		}
	},

	draw: function(message = "", colour = "red") {

		// The text wraps, unlike that of most boxes (see .wrapped in nibbler.css): the warnings must be read whole.

		let b = this.box;
		let root = b.root;

		let field = (key, cls) => `<input id="import_${key}" class="ai_input import_input ${cls}" type="text" spellcheck="false" value="${SafeStringHTML(b[key])}">`;
		let choice = (id, label, chosen) => chosen ? `<span class="green">[${label}]</span>` : `<span id="${id}" class="blue">${label}</span>`;

		let divs = [];

		divs.push(`<div class="infoline green">Import this game to Lichess</div>`);

		if (b.changed) {
			divs.push(`<div class="infoline yellow">The moves are no longer those of ${b.origin || "the game that was loaded"}: this is a new game.\n` +
				`The names of the players are left out. Type them below only if they did play these moves.</div>`);
		}

		divs.push(`<div class="infoline">Lichess gives it a page that anyone can open. Everything that is sent is shown below,\n` +
			`with the moves of the main line: no comment, no variation, no evaluation.</div>`);

		divs.push(`<div class="infoline">White   ${field("white", "import_long")}  <span class="nobr">Elo ${field("white_elo", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Black   ${field("black", "import_long")}  <span class="nobr">Elo ${field("black_elo", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Event   ${field("event", "import_long")}  <span class="nobr">Round ${field("round", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Site    ${field("site", "import_long")}</div>`);
		divs.push(`<div class="infoline">Date    ${field("date", "import_long")}</div>`);

		let reason = GameOver(root);
		let termination = LichessImportTermination(root, b);

		if (termination) {
			termination = `  <span class="nobr">Termination <span class="gray">${termination}</span></span>`;
		}

		if (reason) {
			divs.push(`<div class="infoline">Result  ${b.result} <span class="gray">(${reason})</span>${termination}</div>`);
		} else {
			let results = [["w", "1-0", "1-0"], ["b", "0-1", "0-1"], ["d", "1/2-1/2", "1/2-1/2"], ["n", "*", "not finished"]];
			divs.push(`<div class="infoline">Result  ${results.map(([id, s, label]) => choice(`import_result_${id}`, label, b.result === s)).join(" | ")}${termination}</div>`);
		}

		let end = GameNodes(root).pop();
		let plies = end.depth;
		let moves = Math.ceil((plies + (root.board.active === "b" ? 1 : 0)) / 2);
		let notes = [];

		if (GameHasSetup(root)) {
			notes.push(root.board.normalchess ? "from a position set up" : "from a Chess960 position");
		}
		if (!hub.tree.node.is_main_line()) {
			notes.push("the variation on the board is not sent");
		}
		if (end.children.length > 0) {
			notes.push("those played since you resigned are not sent");
		}

		divs.push(`<div class="infoline">Moves   ${moves}${notes.length > 0 ? ` <span class="gray">(${notes.join(", ")})</span>` : ""}</div>`);

		if (plies > LICHESS_IMPORT_MAX_PLIES) {
			divs.push(`<div class="infoline yellow">Lichess only keeps the first ${LICHESS_IMPORT_MAX_PLIES / 2} moves of a game.</div>`);
		}

		if (config.lichess_token) {
			divs.push(`<div class="infoline">Import  ${choice("import_account_y", `with my Lichess account<span id="import_username">${SafeStringHTML(this.username_text())}</span>`, b.account)} | ` +
				`${choice("import_account_n", "without an account", !b.account)}</div>`);
		}

		divs.push(`<div class="infoline"><span class="yellow">The game will be public${b.account ?
			", and its page will name your account. You alone will be able to delete it, there." :
			". Without an account, nobody will ever be able to delete it, not even you."}</span>\n` +
			`<span class="gray">To keep it private, use Lichess > Send this game to a private study... instead.</span></div>`);

		if (b.unsure) {
			divs.push(`<div class="infoline yellow">${LICHESS_IMPORT_UNSURE}</div>`);
		}

		divs.push(`<div class="infoline"><span id="import_send" class="blue">Make this game public on Lichess</span> | <span id="import_cancel" class="red">Cancel</span></div>`);
		divs.push(`<div id="import_message" class="infoline">${this.message_html(message, colour)}</div>`);

		fullbox_content.innerHTML = `<div class="wrapped">${divs.join("")}</div>`;
		hub.show_fullbox();
	},

	draw_page: function(page) {							// What Lichess has already is not sent again: the box gives its page.

		this.box = page;

		fullbox_content.innerHTML = `<div class="wrapped">` +
			`<div class="infoline green">${page.title}</div>` +
			`<div class="infoline">${page.text} <span id="import_page" class="blue">${SafeStringHTML(page.url)}</span></div>` +
			`<div class="infoline gray">${page.note}</div>` +
			`<div class="infoline"><span id="import_page_2" class="blue">Open the page</span> | <span id="import_copy" class="blue">Copy its address</span> | ` +
			`<span id="import_cancel" class="red">Close</span></div></div>`;

		hub.show_fullbox();
	},

	mousedown: function(event) {						// Called by hub.fullbox_click(). Returns whether the click was for this box.

		if (!this.showing()) {
			return false;
		}

		if (event.button === 2) {
			return true;
		}

		if (EventPathString(event, "import_cancel") !== null) {
			hub.hide_fullbox();
			return true;
		}

		if (EventPathString(event, "import_page") !== null) {
			ipcRenderer.send("web_link", this.box.url);
			hub.hide_fullbox();
			return true;
		}

		if (EventPathString(event, "import_copy") !== null) {
			clipboard_write(this.box.url);
			hub.hide_fullbox();
			hub.set_special_message(`Copied: ${this.box.url}`, "blue", 3000);
			return true;
		}

		if (EventPathString(event, "import_send") !== null) {
			this.send();
			return true;
		}

		let result = EventPathString(event, "import_result_");

		if (result !== null) {
			this.update(this.box, () => {
				this.box.result = {w: "1-0", b: "0-1", d: "1/2-1/2", n: "*"}[result];
			});
			return true;
		}

		let account = EventPathString(event, "import_account_");

		if (account !== null) {
			this.update(this.box, () => {
				this.box.account = account === "y";
			});
			return true;
		}

		return true;
	},

	send: function() {

		let b = this.box;
		let refusal = hub.lichess_refusal();				// Also what a second click meets, while the first one is being sent.

		if (refusal) {
			this.update(b, () => {}, refusal, "yellow");
			return;
		}

		if (b.account && !config.lichess_token) {			// Never without the account that the box promises.
			this.token_changed();
			return;
		}

		this.read();

		let sent = {line: GameLine(b.root), result: b.result, unsure: true};		// Kept if no clear answer comes back.

		if (!b.account) {
			sent.account = false;
		}

		for (let key of ["white", "black", "white_elo", "black_elo", "event", "site", "round", "date"]) {
			sent[key] = b[key] = b[key].trim();
		}

		if (!/^\d*$/.test(b.white_elo) || !/^\d*$/.test(b.black_elo)) {
			this.draw("An Elo is a whole number. Leave it empty if you do not know it.");
			return;
		}

		let options = {method: "POST", body: new URLSearchParams({pgn: LichessImportPGN(b.root, b)})};

		hub.lichess_start("Sending the game to Lichess...");
		this.draw("Sending the game to Lichess...", "blue");

		// Once sent, the game is public whatever happens here: its page opens even if the box was closed meanwhile.

		hub.lichess_fetch("https://lichess.org/api/import", "application/json", b.account, options).then(text => {

			let id = hub.lichess_parse(text, false, o => typeof o.id === "string" && /^[A-Za-z0-9]{8}$/.test(o.id))[0].id;

			hub.lichess_end();

			b.root.lichess_import_id = id;				// Not to be sent again (see LichessImportID()).

			if (this.box === b && this.showing()) {
				hub.hide_fullbox();
			}

			ipcRenderer.send("web_link", `https://lichess.org/${id}`);
			hub.set_special_message(`The game is on Lichess: https://lichess.org/${id}`, "green", 10000);

		}).catch(err => {

			hub.lichess_end();

			let message = err.message;

			if (LichessMaybeDone(err)) {				// The box says so, and does again if it is closed, then opened on the same game.
				b.unsure = true;
				b.root.lichess_import_sent = sent;
				message += `\n${LICHESS_IMPORT_UNSURE}`;
			}

			if (!this.update(b, () => {}, err.message)) {
				alert(message);
			}
		});
	},
};

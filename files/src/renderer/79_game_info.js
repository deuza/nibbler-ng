"use strict";

// Fork: the box of File > Game information...
//
// What the PGN of the game says besides its moves: the players, their Elo, the event, the round, the site, the date, the opening
// and the result. The box shows what would be saved now, and the opening that the moves give if the PGN has none. What the user
// changes there goes into the tags of the game on the board, hence into the PGN that is saved, and into what the boxes of the menu
// Lichess and of Play > AI game analysis... say of the game. Only Lichess > Import this game to Lichess... does without it if the
// moves of a game that was loaded have changed (see LichessImportNewFields()).

const GAME_INFO_UNKNOWN = {		// The fields, and what the PGN says when one is left empty: the standard has "?", and no Elo nor opening at all.
	White: "?", WhiteElo: "", Black: "?", BlackElo: "", Event: "?", Round: "?", Site: "?", Date: "????.??.??", ECO: "", Opening: "",
};

const game_info = {

	box: null,					// {root, shown, fields, opening}: the game, what its PGN said when the box opened, what the box says now, and
								// the opening that the moves give, {ECO, Opening}.

	showing: function() {
		return fullbox.style.display === "block" && document.getElementById("gameinfo_cancel") !== null;
	},

	open: function() {									// Called by the menu, through hub.show_game_info_box().

		let root = hub.tree.root;
		let tags = pgn_tags(root);
		let shown = {Result: standard_result(tags.Result) || "*"};

		for (let name of Object.keys(GAME_INFO_UNKNOWN)) {
			let s = tags[name] || "";
			let unknown = /^[?.]*$/.test(s) || (s === name && ["White", "Black"].includes(name));		// See NewRoot().
			shown[name] = unknown ? "" : s;
		}

		let fields = Object.assign({}, shown);
		let opening = openings.find(root) || {ECO: "", Opening: ""};

		for (let name of Object.keys(opening)) {
			if (!shown[name] && !tag_typed(root, name)) {		// Else the user has emptied it.
				fields[name] = opening[name];
			}
		}

		this.box = {root: root, shown: shown, fields: fields, opening: opening};
		this.draw();
	},

	read: function() {									// The fields of the box, into this.box.
		for (let input of document.querySelectorAll(".gameinfo_input")) {
			let s = input.value.trim();
			this.box.fields[input.id.slice("gameinfo_".length)] = /^[?.]*$/.test(s) ? "" : s;		// Unknown, as in open().
		}
	},

	draw: function() {

		let fields = this.box.fields;
		let field = (name, cls) => `<input id="gameinfo_${name}" class="ai_input gameinfo_input ${cls}" type="text" spellcheck="false" value="${SafeStringHTML(fields[name])}">`;

		let divs = [];

		divs.push(`<div class="infoline green">Game information</div>`);
		divs.push(`<div class="infoline">This is what the PGN of the game will say, besides its moves. Leave empty what you do not know.</div>`);
		divs.push(`<div class="infoline">White   ${field("White", "import_long")}  <span class="nobr">Elo ${field("WhiteElo", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Black   ${field("Black", "import_long")}  <span class="nobr">Elo ${field("BlackElo", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Event   ${field("Event", "import_long")}  <span class="nobr">Round ${field("Round", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Site    ${field("Site", "import_long")}</div>`);
		divs.push(`<div class="infoline">Date    ${field("Date", "import_long")}</div>`);
		divs.push(`<div class="infoline">Opening ${field("Opening", "import_long")}  <span class="nobr">ECO ${field("ECO", "import_short")}</span></div>`);
		divs.push(`<div class="infoline">Result  <span id="gameinfo_results">${this.results_html()}</span></div>`);
		divs.push(`<div class="infoline"><span id="gameinfo_apply" class="blue">Apply</span> | <span id="gameinfo_cancel" class="red">Cancel</span></div>`);
		divs.push(`<div id="gameinfo_message" class="infoline">&nbsp;</div>`);

		fullbox_content.innerHTML = `<div class="wrapped">${divs.join("")}</div>`;
		hub.show_fullbox();

		for (let input of document.querySelectorAll(".gameinfo_input")) {
			input.addEventListener("keydown", (event) => {
				if (event.key === "Enter") {
					this.apply();
				}
			});
		}

		this.focus("White");
	},

	results_html: function() {

		// Only the results that the PGN would have: the last position may give it, a checkmate for example.

		let {root, fields} = this.box;
		let choice = (id, label, chosen) => chosen ? `<span class="green">[${label}]</span>` : `<span id="${id}" class="blue">${label}</span>`;

		let results = [["w", "1-0", "1-0"], ["b", "0-1", "0-1"], ["d", "1/2-1/2", "1/2-1/2"], ["n", "*", "not finished"]];
		let choices = results.filter(([id, s]) => pgn_result(root, s) === s).map(([id, s, label]) => choice(`gameinfo_result_${id}`, label, fields.Result === s));
		let reason = GameNodes(root).pop().terminal_reason();

		return `${choices.join(" | ")}${reason ? ` <span class="gray">(${reason})</span>` : ""}`;
	},

	focus: function(name) {
		let input = document.getElementById(`gameinfo_${name}`);
		input.focus();
		input.select();
	},

	refuse: function(name, message) {					// The field to correct gets the keyboard.
		let div = document.getElementById("gameinfo_message");
		div.innerHTML = `<span class="red">${message}</span>`;
		this.focus(name);
		div.scrollIntoView({block: "nearest"});
	},

	mousedown: function(event) {						// Called by hub.fullbox_click(). Returns whether the click was for this box.

		if (!this.showing()) {
			return false;
		}

		if (event.button === 2) {
			return true;
		}

		if (EventPathString(event, "gameinfo_cancel") !== null) {
			hub.hide_fullbox();
			return true;
		}

		if (EventPathString(event, "gameinfo_apply") !== null) {
			this.apply();
			return true;
		}

		let result = EventPathString(event, "gameinfo_result_");

		if (result !== null) {
			this.box.fields.Result = {w: "1-0", b: "0-1", d: "1/2-1/2", n: "*"}[result];
			document.getElementById("gameinfo_results").innerHTML = this.results_html();
		}

		return true;
	},

	apply: function() {									// Returns false if the box refuses what it says, and stays.

		this.read();

		// What the file says may not pass the checks: they are for what has changed. So has an opening that came from the moves, and
		// that the user has emptied.

		let {root, shown, fields, opening} = this.box;
		let emptied = name => opening[name] && !fields[name] && !tag_typed(root, name);
		let changed = Object.keys(fields).filter(name => fields[name] !== shown[name] || emptied(name));

		let wrong_elo = changed.find(name => name.endsWith("Elo") && !/^\d*$/.test(fields[name]));

		if (wrong_elo) {
			this.refuse(wrong_elo, `The Elo of ${wrong_elo.slice(0, 5)} must be a whole number. Leave it empty if you do not know it.`);
			return false;
		}

		if (changed.includes("Date") && fields.Date && !/^[\d?]{4}\.(0[1-9]|1[0-2]|\?\?)\.(0[1-9]|[12]\d|3[01]|\?\?)$/.test(fields.Date)) {
			this.refuse("Date", "A date is written 2027.01.31, with ? for what you do not know: 2027.01.?? or 2027.??.??");
			return false;
		}

		hub.hide_fullbox();

		if (changed.length === 0) {
			return true;
		}

		// Only what has changed is written: the players of a game against an engine are not in its tags (see pgn_players()), and
		// another engine, or the user with the other colour, may still go on with it. The name and the Elo of a player go together.

		let players = ["White", "Black"].filter(name => changed.includes(name) || changed.includes(`${name}Elo`));

		for (let name of Object.keys(GAME_INFO_UNKNOWN)) {
			if (changed.includes(name) || (fields[name] && players.includes(name.slice(0, 5)))) {
				root.tags[name] = SafeStringHTML(fields[name] || GAME_INFO_UNKNOWN[name]);
			}
		}

		// An opening that comes from the moves still does once others are played. One that the user has typed stays.

		for (let name of Object.keys(opening).filter(name => changed.includes(name))) {
			root.typed_tags = (root.typed_tags || []).filter(s => s !== name);
			if (fields[name] && fields[name] === opening[name]) {
				delete root.tags[name];
				root.pgn_opening = true;
			} else {
				root.typed_tags.push(name);
			}
		}

		// A result that changes is no longer the one that the file explains, nor that of Play > Resign: the moves played since then
		// are part of the game. Unless they end it with another result, which would take the place of this one.

		if (changed.includes("Result")) {
			let resigned = root.resigned_node;
			root.tags.Result = fields.Result;
			delete root.tags.Termination;
			delete root.resigned_node;
			if (resigned && pgn_result(root) !== fields.Result) {
				root.resigned_node = resigned;
			}
		}

		// The name that the user has in a game against an engine is the one of the next games too, as with the box of Play > AI
		// game analysis..., unless that box was told not to remember it.

		let record = hub.play_record(root);
		let user = record ? (record.colour === "w" ? "White" : "Black") : null;

		if (user && changed.includes(user) && fields[user] && config.ai_remember !== false) {
			config.ai_player_name = fields[user];
			hub.save_config();
		}

		hub.send_title();
		hub.set_special_message("Game information changed: save the game to keep it", "green", 5000);
		return true;
	},
};

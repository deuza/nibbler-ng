"use strict";

// Fork: the box of Lichess > Send this game to a private study...
//
// The game displayed becomes a chapter of a study of the user on Lichess, with its variations and the statistics that File >
// PGN saved statistics adds to a PGN: POST /api/study/{id}/import-pgn. Lichess shows those as comments, but drops the [%eval]
// commands. Only the members of a private study can open it.
//
// The study is a new one, which is created private (POST /api/study), or one that the user has. The list that Lichess gives
// does not say who can open those: Lichess is first asked for the study without the token, and if it gives it, the study is
// not private and nothing is sent.
//
// All this needs the permission study:write, which Lichess can't add to an existing token (see show_lichess_token_box()).

const LICHESS_STUDY_MAX_LENGTH = 100000;		// Lichess takes no longer PGN (StudyPgnImport in lila)...
const LICHESS_STUDY_MAX_NODES = 3000;			// ...and no more half-moves, those of the variations included (Chapter.maxNodes).
const LICHESS_CHAPTER_NAME_LENGTH = 80;			// It keeps no more characters of the name of a chapter (Chapter.fixName).

function LichessStudyPGN(root, fields) {

	// The PGN that is sent: the tags that a chapter keeps, then the moves as File > Save this game... writes them. fields
	// comes from LichessImportFields(), which gives their names to the players of a game against an engine.

	let tags = [
		["Event", fields.event], ["Site", fields.site], ["Date", fields.date], ["Round", fields.round],
		["White", fields.white], ["Black", fields.black], ["Result", fields.result],
		["WhiteElo", fields.white_elo], ["BlackElo", fields.black_elo],
	];

	for (let name of ["WhiteTitle", "BlackTitle", "WhiteTeam", "BlackTeam", "WhiteFideId", "BlackFideId", "TimeControl", "Termination", "Board"]) {
		if (name !== "Termination" || !moves_changed(root)) {		// That of another game, as in the saved PGN.
			tags.push([name, LichessImportTag(root, name)]);
		}
	}

	let movetext = make_movetext(root, fields.result);

	// On one line: Lichess would show the line breaks that fall in a comment.

	return LichessTagLines(root, tags) + "\n\n" + movetext.replace(/\n/g, " ") + "\n";
}

// ---------------------------------------------------------------------------------------------------------------------
// The box...

const lichess_study = {

	box: null,					// What the box shows (see open()).

	showing: function() {
		return fullbox.style.display === "block" && document.getElementById("study_cancel") !== null;
	},

	open: function() {									// Called by the menu, through hub.show_lichess_study_box().

		let root = hub.tree.root;
		let refusal = root.children.length === 0 ? "There is no game to send: the main line has no move." : hub.lichess_refusal();

		if (refusal) {
			alert(refusal);
			return;
		}

		if (!config.lichess_token) {
			hub.show_lichess_token_box("study");
			return;
		}

		let record = hub.play_record(root);

		let b = {
			root: root,
			fields: LichessImportFields(root, record),
			studies: [],								// Those of the user, as Lichess gives them: the last one to change comes first.
			id: config.lichess_study_id,				// The study chosen, or "" for a new one: what the list shows as well if the study is gone.
			created: "",								// That of the study created from this box, which has no game yet.
			name: package_json.productName,				// Of a new study.
			chapter: "",								// Its name. Lichess finds one if it is left empty.
		};

		this.box = b;

		fullbox_content.innerHTML = `<div class="wrapped">` +
			`<div class="infoline green">Send this game to a private study</div>` +
			`<div class="infoline">Asking Lichess for your studies...</div>` +
			`<div class="infoline"><span id="study_cancel" class="red">Cancel</span></div></div>`;

		hub.show_fullbox();
		hub.lichess_start("Asking Lichess for your studies...");

		// Who the token belongs to, and its permissions: {"the token": {"userId": "x", "scopes": "study:read,study:write"}}. The
		// token itself is null there if Lichess does not know it.

		hub.lichess_fetch("https://lichess.org/api/token/test", "application/json", false, {method: "POST", body: config.lichess_token}).then(text => {

			let token = Object.values(hub.lichess_parse(text, false, () => true)[0])[0];

			if (!token) {
				throw new Error("Lichess rejected the API token.");
			}

			let scopes = String(token.scopes).split(",");

			if (!scopes.includes("study:read") || !scopes.includes("study:write")) {
				let err = new Error("The Lichess API token does not have the permission that this command needs.");
				err.missing_scope = true;
				throw err;
			}

			return hub.lichess_fetch(`https://lichess.org/api/study/by/${encodeURIComponent(token.userId)}`, "application/x-ndjson", true);

		}).then(text => {

			b.studies = hub.lichess_parse(text, true, o => /^\w{8}$/.test(o.id) && typeof o.name === "string");

			return record ? LichessUsername() : "";

		}).then(username => {

			hub.lichess_end();

			if (this.box !== b || !this.showing()) {	// Closed, or opened again.
				return;
			}

			if (record && player_unnamed(root, record.colour === "w" ? "White" : "Black")) {
				b.fields[record.colour === "w" ? "white" : "black"] = username;
			}

			b.chapter = ([b.fields.white, b.fields.black].filter(s => s).join(" - ") || b.fields.event).slice(0, LICHESS_CHAPTER_NAME_LENGTH);

			this.draw();

		}).catch(err => {

			hub.lichess_end();

			if (this.box !== b || !this.showing()) {
				return;
			}

			if (err.missing_scope) {
				hub.show_lichess_token_box("study");
			} else {
				hub.hide_fullbox();
				alert(err.message);
			}
		});
	},

	update: function(b, message, colour, id = null) {

		// Draws the box again, with what the user has typed meanwhile, unless it is closed or shows another game. Returns whether
		// it did. id is that of the study to choose, or null to leave the one that the user chose.

		if (this.box !== b || !this.showing()) {
			return false;
		}

		this.read();

		if (id !== null) {
			b.id = id;
		}

		this.draw(message, colour);
		return true;
	},

	read: function() {									// The fields of the box, into this.box.
		for (let key of ["id", "name", "chapter"]) {
			this.box[key] = document.getElementById(`study_${key}`).value;
		}
	},

	draw: function(message = "", colour = "red") {

		// The text wraps, as in the box of Import this game to Lichess...

		let b = this.box;

		let option = (id, name) => `<option value="${id}"${id === b.id ? " selected" : ""}>${SafeStringHTML(name)}</option>`;
		let field = (key, max) => `<input id="study_${key}" class="ai_input import_long" type="text" spellcheck="false" maxlength="${max}" value="${SafeStringHTML(b[key])}">`;

		let nodes = get_ordered_nodes(b.root);
		let moves = Math.ceil((b.root.get_end().depth + (b.root.board.active === "b" ? 1 : 0)) / 2);
		let variations = nodes.filter(o => o === "(").length;

		fullbox_content.innerHTML = `<div class="wrapped">` +
			`<div class="infoline green">Send this game to a private study</div>` +
			`<div class="infoline">The game becomes a chapter of a private study on Lichess, with its variations. Only you, and\n` +
			`the people you invite there, can open a private study.\n` +
			`<span class="gray">Lichess shows the statistics of File > PGN saved statistics as comments, except Evaluation,\n` +
			`which it leaves out.</span></div>` +
			`<div class="infoline">Study    <select id="study_id" class="ai_input import_long">${option("", "A new private study")}${b.studies.map(o => option(o.id, o.name)).join("")}</select></div>` +
			`<div id="study_new" class="infoline">Name     ${field("name", 100)}</div>` +
			`<div class="infoline">Chapter  ${field("chapter", LICHESS_CHAPTER_NAME_LENGTH)}</div>` +
			`<div class="infoline">Moves    ${moves}${variations > 0 ? ` <span class="gray">(${variations} variation${variations === 1 ? "" : "s"})</span>` : ""}</div>` +
			`<div class="infoline"><span id="study_send" class="blue">Send to this study</span> | <span id="study_cancel" class="red">Cancel</span></div>` +
			`<div id="study_message" class="infoline">${message ? `<span class="${colour}">${SafeStringHTML(message)}</span>` : "&nbsp;"}</div></div>`;

		let select = document.getElementById("study_id");
		let show_name = () => document.getElementById("study_new").style.display = select.value === "" ? "block" : "none";		// That of a new study.

		select.addEventListener("change", show_name);
		show_name();

		hub.show_fullbox();
	},

	mousedown: function(event) {						// Called by hub.fullbox_click(). Returns whether the click was for this box.

		if (!this.showing()) {
			return false;
		}

		if (event.button === 2) {
			return true;
		}

		if (EventPathString(event, "study_cancel") !== null) {
			hub.hide_fullbox();
		} else if (EventPathString(event, "study_send") !== null) {
			this.send();
		}

		return true;
	},

	create: function(b) {

		// A promise for the ID of a new study, which is private. The other settings are those that Lichess gives by default.

		let name = b.name.trim();
		let form = {name: name, visibility: "private", computer: "everyone", explorer: "everyone", cloneable: "everyone", shareable: "everyone", chat: "member"};

		return hub.lichess_fetch("https://lichess.org/api/study", "application/json", true, {method: "POST", body: new URLSearchParams(form)}).then(text => {

			let id = hub.lichess_parse(text, false, o => /^\w{8}$/.test(o.id))[0].id;

			// The box shows it at once. If the game can't be sent now, a second try will not create another study.

			b.created = id;
			b.studies.unshift({id: id, name: name});
			this.update(b, "Sending the game to your study...", "blue", id);

			return id;
		});
	},

	check: function(id) {

		// A promise for the same ID, once the study is known to be private: Lichess then answers 401 to whoever is not signed in,
		// and 200 or 403 for the other studies. The answer is never taken from the cache, as the user may just have changed that.

		let not_private = () => {
			throw new Error("This study is not private: nothing was sent. Choose another one, or make it \"Invite only\" on Lichess.");
		};

		return hub.lichess_fetch(`https://lichess.org/api/study/${id}.pgn`, "application/json", false, {cache: "no-store"}).then(not_private, err => {
			if (err.status === 401) {
				return id;
			}
			if (err.status === 403) {
				not_private();
			}
			throw err;
		});
	},

	send: function() {

		let b = this.box;
		let refusal = hub.lichess_refusal();				// Also what a second click meets, while the first one is being sent.

		if (refusal) {
			this.update(b, refusal, "yellow");
			return;
		}

		this.read();

		if (b.id === "" && b.name.trim().length < 2) {
			this.draw("Give the new study a name of 2 characters or more.");
			return;
		}

		let form = {pgn: LichessStudyPGN(b.root, b.fields), orientation: config.flip ? "black" : "white"};
		let count = get_ordered_nodes(b.root).filter(o => typeof o !== "string").length - 1;		// The root is not a move.

		if (form.pgn.length > LICHESS_STUDY_MAX_LENGTH || count > LICHESS_STUDY_MAX_NODES) {
			this.draw(`This game is too long for a study. Lichess takes ${LICHESS_STUDY_MAX_NODES} half-moves, variations included, and ${LICHESS_STUDY_MAX_LENGTH} characters.\n` +
				`With fewer statistics in File > PGN saved statistics, it gets shorter.`);
			return;
		}

		if (b.chapter.trim()) {
			form.name = b.chapter.trim();
		}

		hub.lichess_start("Sending the game to your study...");
		this.draw("Sending the game to your study...", "blue");

		let study;

		// What Lichess may have done if no clear answer comes back (see LichessMaybeDone()). Nothing, as long as it only checks.

		let unsure = b.id === "" ? "The study may have been created all the same. To find out, close this box, then open it again: it lists your studies." : "";

		(b.id === "" ? this.create(b) : this.check(b.id)).then(id => {

			unsure = "";

			if (this.box !== b || !this.showing()) {		// Closed before the game left.
				return null;
			}

			study = id;

			if (study === b.created) {						// Its only chapter is empty: this one takes its place.
				form.initial = "true";
				form.sticky = "true";
			}

			unsure = "The game may be in this study all the same. Look there before you send it again, or it may be there twice.";

			return hub.lichess_fetch(`https://lichess.org/api/study/${study}/import-pgn`, "application/json", true, {method: "POST", body: new URLSearchParams(form)});

		}).then(text => {

			if (text === null) {
				hub.lichess_end();
				if (b.created) {							// By this click, or an earlier one: say what stays on Lichess.
					hub.set_special_message("The game was not sent: the box was closed. The new study is empty.", "yellow", 10000);
				}
				return;
			}

			let reply = hub.lichess_parse(text, false, o => Array.isArray(o.chapters) && o.chapters.every(c => c && /^\w{8}$/.test(c.id)))[0];

			unsure = "";

			if (reply.chapters.length === 0) {
				throw new Error(reply.error ? `Lichess refused the game: ${reply.error}` : "Lichess refused the game.");
			}

			hub.lichess_end();

			config.lichess_study_id = study;				// The one that the box will show next time.

			if (this.box === b && this.showing()) {
				hub.hide_fullbox();
			}

			ipcRenderer.send("web_link", `https://lichess.org/study/${study}/${reply.chapters[0].id}`);
			hub.set_special_message("The game is in your Lichess study.", "green", 10000);

		}).catch(err => {

			hub.lichess_end();

			let message = err.message;

			if (unsure && LichessMaybeDone(err)) {
				message += `\n${unsure}`;
			}

			if (err.missing_scope && this.box === b && this.showing()) {
				hub.show_lichess_token_box("study");
			} else if (!this.update(b, message)) {
				alert(message);
			}
		});
	},
};

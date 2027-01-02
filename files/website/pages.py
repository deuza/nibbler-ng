# What the website holds, and where: build.py reads this file. A new section of the documentation goes on a page here,
# and build.py stops if one is on no page.

site = "https://www.nibbler-ng.net"
repository = "https://github.com/deuza/nibbler-ng"

languages = ["en", "fr"]

# The folders of the two versions of the site: its home page, then its manual.

home_folder = {"en": "", "fr": "fr/"}
manual_folder = {"en": "manual/", "fr": "fr/manuel/"}

# The documentation of the repository, which the manual is made of.

docs = {
	"README":		{"en": "README.md",		"fr": "README.fr.md"},
	"ENGINES":		{"en": "ENGINES.md",	"fr": "ENGINES.fr.md"},
	"TECHNICAL":	{"en": "TECHNICAL.md",	"fr": "TECHNICAL.fr.md"},
}

# The manual, in three parts. A part: its name, which also gives it its colours in site.css, its title, the document
# that its sections come from, and its pages. A page: the name of its file, its title, and its sections, by the anchors
# that their English headings have on GitHub (the two versions of a document have the same headings in the same order, so
# the French ones follow).
#
#	- a title of None is the heading of the first section that has not lost it;
#	- a section whose anchor starts with "-" loses its heading, and one that starts with "README#" comes from there;
#	- "menus" is no section: it is the menus of Nibbler-NG and their shortcuts, read from its sources.

parts = [
	{
		"name": "user",
		"title": {"en": "User manual", "fr": "Manuel de l'utilisateur"},
		"doc": "README",
		"pages": [
			({"en": "installation", "fr": "installation"}, None, [
				"installation",
				"updating-nibbler-ng",
				"your-lichess-api-token-optional",
			]),
			({"en": "first-steps", "fr": "premiers-pas"}, None, [
				"-using-nibbler-ng",
				"first-steps",
			]),
			({"en": "what-it-can-do", "fr": "ce-qu-il-sait-faire"}, None, [
				"what-nibbler-ng-can-do",
				"tips",
			]),
			({"en": "set-up-a-position", "fr": "creer-une-position"}, None, [
				"set-up-a-position",
			]),
			({"en": "play-against-an-engine", "fr": "jouer-contre-un-moteur"}, None, [
				"play-against-an-engine",
			]),
			({"en": "mate-puzzles", "fr": "problemes-de-mat"}, None, [
				"mate-puzzles",
			]),
			({"en": "ai-game-analysis", "fr": "analyse-par-ia"}, None, [
				"ai-game-analysis",
			]),
			({"en": "lichess", "fr": "lichess"}, None, [
				"lichess",
				"load-my-lichess-games",
				"load-lichess-game-from-clipboard",
				"import-this-game-to-lichess",
				"send-this-game-to-a-private-study",
				"puzzle-of-the-day",
				"opening-explorer-and-frequency-arrows",
			]),
			({"en": "opening-books", "fr": "livres-d-ouverture"}, {"en": "Opening books", "fr": "Bibliothèques d'ouvertures"}, [
				"opening-book-included",
				"to-download-yourself",
				"other-opening-books",
			]),
			({"en": "pieces-and-boards", "fr": "pieces-et-plateaux"}, None, [
				"pieces-and-boards",
			]),
			({"en": "options", "fr": "options"}, {"en": "Options and defaults", "fr": "Options et réglages par défaut"}, [
				"optional-features",
				"evaluation-bar",
				"board-coordinates",
				"evaluation-during-a-game-against-an-engine",
				"evaluations-kept-in-the-pgn-eval",
				"opening-and-eco-code-in-the-pgn",
				"opening-book-reloaded-at-startup",
				"check-for-a-new-version",
				"safe-defaults",
			]),
			({"en": "menus-and-shortcuts", "fr": "menus-et-raccourcis"}, {"en": "Menus and keyboard shortcuts", "fr": "Menus et raccourcis clavier"}, "menus"),
			({"en": "uninstalling", "fr": "desinstaller"}, None, [
				"uninstalling-nibbler-ng",
			]),
			({"en": "credits", "fr": "credits"}, None, [
				"credits",
			]),
		],
	},
	{
		"name": "engines",
		"title": {"en": "Engines", "fr": "Moteurs"},
		"doc": "ENGINES",
		"pages": [
			({"en": "engines-at-a-glance", "fr": "moteurs-en-bref"}, {"en": "Engines at a glance", "fr": "Les moteurs en bref"}, [
				"-README#engines",
				"-at-a-glance",
			]),
			({"en": "engines-included", "fr": "moteurs-fournis"}, None, [
				"engines-included",
			]),
			({"en": "lc0-and-maia-on-linux", "fr": "lc0-et-maia-sous-linux"}, None, [
				"lc0-and-maia-on-linux",
			]),
			({"en": "engines-on-macos", "fr": "moteurs-sous-macos"}, {"en": "Engines on macOS", "fr": "Les moteurs sous macOS"}, [
				"-macos",
			]),
			({"en": "extra-engines", "fr": "moteurs-en-plus"}, None, [
				"extra-engines",
			]),
			({"en": "maia-networks", "fr": "reseaux-maia"}, None, [
				"maia-networks-included",
			]),
			({"en": "setting-up-an-engine", "fr": "regler-un-moteur"}, None, [
				"setting-up-an-engine",
			]),
			({"en": "to-download-yourself", "fr": "a-telecharger-vous-meme"}, None, [
				"to-download-yourself",
				"other-engines",
				"networks-and-builds-of-lc0",
				"syzygy-tablebases",
			]),
			({"en": "going-further", "fr": "pour-aller-plus-loin"}, None, [
				"going-further",
				"lc0",
				"stockfish",
				"on-another-computer",
			]),
		],
	},
	{
		"name": "advanced",
		"title": {"en": "Advanced users", "fr": "Utilisateurs avancés"},
		"doc": "TECHNICAL",
		"pages": [
			({"en": "settings-files", "fr": "fichiers-de-reglages"}, None, [
				"settings-files",
				"keeping-the-settings-of-nibbler",
			]),
			({"en": "what-leaves-your-machine", "fr": "ce-qui-sort-de-votre-machine"}, None, [
				"what-leaves-your-machine",
				"check-for-a-new-version",
			]),
			({"en": "lichess-in-detail", "fr": "lichess-en-detail"}, {"en": "Lichess in detail", "fr": "Lichess en détail"}, [
				"-lichess",
				"the-lichess-api-token",
				"load-my-lichess-games",
				"load-lichess-game-from-clipboard",
				"import-this-game-to-lichess",
				"send-this-game-to-a-private-study",
				"puzzle-of-the-day",
				"opening-explorer",
				"error-messages",
			]),
			({"en": "playing-in-detail", "fr": "jouer-en-detail"}, {"en": "Positions, games, puzzles and AI in detail", "fr": "Positions, parties, problèmes et IA en détail"}, [
				"set-up-a-position",
				"play-against-an-engine",
				"mate-puzzles",
				"ai-game-analysis",
			]),
			({"en": "engines-in-detail", "fr": "moteurs-en-detail"}, {"en": "Engines in detail", "fr": "Les moteurs en détail"}, [
				"engines-included",
				"extra-engines",
			]),
			({"en": "pgn-in-detail", "fr": "pgn-en-detail"}, {"en": "PGN in detail", "fr": "Le PGN en détail"}, [
				"evaluations-in-the-pgn",
				"the-site-of-a-game",
				"the-tags-of-a-saved-game",
				"pgn-export-fixes",
				"pgn-reading-fixes",
			]),
			({"en": "book-pieces-and-boards-in-detail", "fr": "livre-pieces-et-plateaux-en-detail"}, {"en": "Book, pieces and boards in detail", "fr": "Bibliothèque, pièces et plateaux en détail"}, [
				"opening-book-included",
				"pieces-and-boards-included",
			]),
			({"en": "installation-in-detail", "fr": "installation-en-detail"}, {"en": "Installation in detail", "fr": "L'installation en détail"}, [
				"installation-scripts",
				"shortcuts-on-windows",
				"the-icon",
				"a-current-electron",
			]),
			({"en": "verifying-a-release", "fr": "verifier-une-version"}, None, [
				"verifying-a-release",
			]),
			({"en": "build-it-yourself", "fr": "construire-votre-version"}, None, [
				"build-it-yourself",
				"1-the-tools",
				"2-the-sources",
				"3-the-build",
				"4-the-comparison",
				"5-for-the-maintainer-of-a-fork",
			]),
			({"en": "running-from-the-sources", "fr": "lancer-depuis-les-sources"}, {"en": "Running from the sources and testing a change", "fr": "Lancer depuis les sources et essayer une modification"}, [
				"running-from-the-sources",
				"testing-a-change",
			]),
			({"en": "the-website", "fr": "le-site-web"}, None, [
				"the-website",
			]),
		],
	},
]

# The description of a page, which the search engines show, is the beginning of its text. These pages have their own, because
# their text does not begin by saying what the page is about.

descriptions = {
	"first-steps": {
		"en": "The first launch of Nibbler-NG, step by step: the node limits, the opening book, the language of the menus, then a first game to analyse and to play.",
		"fr": "Le premier lancement de Nibbler-NG, étape par étape : les limites de nœuds, la bibliothèque d'ouvertures, la langue des menus, puis une première partie.",
	},
	"options": {
		"en": "The options of Nibbler-NG and their default values: the evaluation bar, the coordinates, the evaluations kept in the PGN, the check for a new version.",
		"fr": "Les options de Nibbler-NG et leurs valeurs par défaut : barre d'évaluation, coordonnées, évaluations conservées dans le PGN, recherche d'une nouvelle version.",
	},
	"what-leaves-your-machine": {
		"en": "Every request that Nibbler-NG sends: when it leaves, where it goes, and what it contains.",
		"fr": "Toutes les requêtes que Nibbler-NG envoie : quand elles partent, vers quel site, et ce qu'elles contiennent.",
	},
}

# The sections that are on no page, since the site has its own contents. The text under the title of README.md opens the
# manual, and those of the two other documents say what they hold.

left_out = {
	"README": ["nibbler-the-next-generation", "contents"],
	"ENGINES": ["nibbler-ng-engines", "contents"],
	"TECHNICAL": ["nibbler-ng-technical-details", "contents"],
}

# What the documentation says because it is several files of a repository, and what the site says instead: a regular
# expression and its replacement, over the Markdown. None of them reaches the names of files in code (`README.md`).

wording = {
	"en": [
		(r"\) in ENGINES\.md\b", ") in the part on engines"),
		(r"\) in TECHNICAL\.md\b", ") in the part for advanced users"),
		(r"(?m)^\[ENGINES\.md\]", "[The part on engines]"),
		(r"\[ENGINES\.md\]", "[the part on engines]"),
		(r"\[TECHNICAL\.md\]", "[the part for advanced users]"),
		(r"\b([Tt]he) \[README\]", r"\1 [user manual]"),
		(r"\b([Tt]he) README\b(?! and ENGINES)", r"\1 user manual"),
		(r"\bthis repository\b", "the repository"),
	],
	"fr": [
		(r"\) dans ENGINES\.fr\.md\b", ") dans la partie sur les moteurs"),
		(r"\) dans TECHNICAL\.fr\.md\b", ") dans la partie pour les utilisateurs avancés"),
		(r"(?m)^\[ENGINES\.fr\.md\]", "[La partie sur les moteurs]"),
		(r"\[ENGINES\.fr\.md\]", "[la partie sur les moteurs]"),
		(r"\[TECHNICAL\.fr\.md\]", "[la partie pour les utilisateurs avancés]"),
		(r"\b([Ll]e) \[README\]", r"\1 [manuel de l'utilisateur]"),
		(r"\b([Ll]e|[Dd]u) README\b(?! et ENGINES)", r"\1 manuel de l'utilisateur"),
		(r"\bde ce dépôt\b", "du dépôt"),
		(r"\bce dépôt\b", "le dépôt"),
	],
}

# Sentences that only make sense in the documents: each of them must be there, once, or build.py stops.

cuts = {
	"en": {
		"README": [
			"**English** | [Français](README.fr.md) | Website: [www.nibbler-ng.net](https://www.nibbler-ng.net)",
			" What each engine is, how to install it and set it up, what you can add, and where to learn more about Lc0 and Stockfish: [ENGINES.md](ENGINES.md).",
		],
	},
	"fr": {
		"README": [
			"[English](README.md) | **Français** | Site web : [www.nibbler-ng.net](https://www.nibbler-ng.net/fr/)",
			" Ce qu'est chaque moteur, comment l'installer et le régler, ce que vous pouvez ajouter, et où en savoir plus sur Lc0 et Stockfish : [ENGINES.fr.md](ENGINES.fr.md).",
		],
	},
}

# The paragraph of README.md that presents the three documents: the contents of the manual take its place.

presentation = {"en": "This README explains", "fr": "Ce README explique"}

# What the home page says and the documentation too. If README.md changes on one of these points, build.py stops until this
# list follows. Change home.en.html and home.fr.html with it: build.py looks for these commands there, not for these sentences.

facts = {
	"en": [
		"nearly two million",
		"from mate in 1 to mate in 5 or more",
		"16 piece sets and 24 boards from Lichess",
		"The Language menu offers 18 languages",
		"Windows 10 or later, macOS 13 (Ventura) or later, or Linux",
		"Lc0 and Stockfish on Windows, Stockfish on Linux",
		"click More info, then Run anyway",
		"On Ubuntu 24.04 or later, install Nibbler-NG with `install_linux.sh`",
		"run `sudo apt install curl` first",
		"On a Mac with Apple Silicon, install [Homebrew]",
		"the nearest of the nine networks plays",
		"`brew install stockfish lc0 fairy-stockfish`",
		"149,694 positions and 180,358 moves",
		"`curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_linux.sh`, then `bash install_linux.sh`",
		"`curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, then `bash install_mac.sh`",
	],
	"fr": [
		"près de deux millions",
		"du mat en 1 au mat en 5 ou plus",
		"16 jeux de pièces et 24 plateaux de Lichess",
		"Le menu Langue (Language en anglais) propose 18 langues",
		"Windows 10 ou plus récent, macOS 13 (Ventura) ou plus récent, ou Linux",
		"Lc0 et Stockfish sous Windows, Stockfish sous Linux",
		"cliquez sur Informations complémentaires, puis sur Exécuter quand même",
		"Sous Ubuntu 24.04 ou plus récent, installez Nibbler-NG avec `install_linux.sh`",
		"lancez d'abord `sudo apt install curl`",
		"Sur un Mac à puce Apple Silicon, installez [Homebrew]",
		"c'est le plus proche des neuf réseaux qui joue",
		"`brew install stockfish lc0 fairy-stockfish`",
		"149 694 positions et 180 358 coups",
		"`curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_linux.sh`, puis `bash install_linux.sh`",
		"`curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, puis `bash install_mac.sh`",
	],
}

# The words of the site itself.

words = {
	"en": {
		"language": "English",
		"manual": "Manual",
		"manual_title": "The manual",
		"download": "Download",
		"source": "Source code",
		"contents": "Contents",
		"close": "Close",
		"all_pages": "All the pages of the manual",
		"on_this_page": "On this page",
		"previous": "Previous",
		"next": "Next",
		"link_here": "Link to this section",
		"full_size": "Open this picture at full size",
		"origin": "This page is taken from {}, in the Nibbler-NG repository.",
		"origin_menus": "This page is generated from the source code of Nibbler-NG.",
		"menus_intro": "All the menus of Nibbler-NG, entry by entry. On macOS, a first menu, named Nibbler-NG, has About and Quit too. Ctrl/Cmd stands for the Ctrl key on Windows and Linux, and for the Cmd key on macOS. On a MacBook, hold fn for F1 to F12, and press fn with the Left or Right arrow for Home or End. macOS keeps fn with F11 for itself, to show the desktop: use Play > Start self-play instead. The space bar, which is in no menu, starts and stops the analysis.",
		"shortcuts": "Keyboard shortcuts",
		"shortcut": "Shortcut",
		"entry": "Menu entry",
		"all_menus": "All the menus",
		"windows_only": "Windows only",
		"not_macos": "Windows and Linux",
		"elo_from_to": "{} to {}",
		"questions": "Questions, bug reports and suggestions:",
		"licence": "Nibbler-NG is free software, under the GPL-3.0 licence.",
		"no_tracker": "This site has no cookies, no scripts and no trackers.",
		"changelog": "Version history",
		"not_found": "Kernel ate this page.",
		"not_found_text": "This page does not exist, or no longer exists.",
		"home": "Home page",
	},
	"fr": {
		"language": "Français",
		"manual": "Manuel",
		"manual_title": "Le manuel",
		"download": "Télécharger",
		"source": "Code source",
		"contents": "Sommaire",
		"close": "Fermer",
		"all_pages": "Toutes les pages du manuel",
		"on_this_page": "Sur cette page",
		"previous": "Précédent",
		"next": "Suivant",
		"link_here": "Lien vers cette section",
		"full_size": "Ouvrir cette image en taille réelle",
		"origin": "Cette page est tirée du fichier {}, dans le dépôt de Nibbler-NG.",
		"origin_menus": "Cette page est générée à partir des sources de Nibbler-NG.",
		"menus_note": "Les noms de menus sont ceux des menus en français (Language > Français, puis relancez Nibbler-NG).",
		"menus_intro": "Tous les menus de Nibbler-NG, entrée par entrée. Sous macOS, un premier menu, nommé Nibbler-NG, contient aussi À propos et Quitter. Ctrl/Cmd désigne la touche Ctrl sous Windows et Linux, et la touche Cmd sous macOS. Sur un MacBook, maintenez la touche fn enfoncée pour F1 à F12, et appuyez sur fn avec la flèche gauche ou droite pour Home ou End. macOS garde fn avec F11 pour afficher le bureau : passez par Jouer > Démarrer auto-jeu. La barre d'espace, qui n'est dans aucun menu, lance et arrête l'analyse.",
		"shortcuts": "Raccourcis clavier",
		"shortcut": "Raccourci",
		"entry": "Entrée de menu",
		"all_menus": "Tous les menus",
		"windows_only": "Windows seulement",
		"not_macos": "Windows et Linux",
		"elo_from_to": "{} à {}",
		"questions": "Questions, signalements de bogues et suggestions :",
		"licence": "Nibbler-NG est un logiciel libre, sous licence GPL-3.0.",
		"no_tracker": "Ce site n'a ni cookie, ni script, ni pisteur.",
		"changelog": "Historique des versions",
		"not_found": "Kernel a mangé cette page.",
		"not_found_text": "Il n'y a rien à cette adresse, ou plus rien.",
		"home": "Page d'accueil",
	},
}

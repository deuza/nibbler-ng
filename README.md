[![License: GPL v3](https://img.shields.io/badge/license-GPL_v3-blue.svg?style=plastic)](https://www.gnu.org/licenses/gpl-3.0.html)
![Hack The Planet](https://img.shields.io/badge/hack-the--planet-black?style=plastic&logo=Debian&logoColor=white)
![Built With Love](https://img.shields.io/badge/built%20with-%E2%9D%A4%20by%20DeuZa-red?style=plastic)

![GitHub release](https://img.shields.io/github/v/release/deuza/nibbler-ng?label=release&style=plastic)
[![GitHub last commit](https://img.shields.io/github/last-commit/deuza/nibbler-ng?style=plastic)](https://github.com/deuza/nibbler-ng/commits/main)
![GitHub commit activity](https://img.shields.io/github/commit-activity/t/deuza/nibbler-ng?style=plastic)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/deuza/nibbler-ng?style=plastic)

![Electron](https://img.shields.io/badge/Electron-45.8.2-47848F?style=plastic&logo=electron&logoColor=white)
[![Lc0](https://img.shields.io/badge/Lc0-0.32.1-blue?style=plastic)](https://lczero.org)
[![Stockfish](https://img.shields.io/badge/Stockfish-19-blue?style=plastic)](https://stockfishchess.org)
[![Lichess](https://img.shields.io/badge/Lichess-API-000000?style=plastic&logo=lichess&logoColor=white)](https://lichess.org)
![shellcheck](https://img.shields.io/badge/shellcheck-clean-brightgreen?style=plastic)

# Nibbler: The Next Generation

**English** | [Français](README.fr.md) | Website: [www.nibbler-ng.net](https://www.nibbler-ng.net)

Nibbler-NG is a real-time analysis GUI for chess engines: an engine runs in the background, and Nibbler-NG constantly shows its analysis of the current position. It is ready to use from the first launch: it comes with [Leela Chess Zero](https://lczero.org/) (Lc0) and [Stockfish](https://stockfishchess.org/) on Windows, with Stockfish on Linux, and it uses the engines of Homebrew on macOS. It also includes an opening book, and its default settings are easy on a modest computer. You can add any other UCI engine, such as Rodent IV, Texel or Berserk (see [Other engines](ENGINES.md#other-engines) in ENGINES.md). You can load and analyse games, make the engine focus on chosen moves, play against it at the strength you choose, let it play against itself, and solve mate puzzles from [Lichess](https://lichess.org/).

![Lc0 analysing the Opera Game, with the evaluation bar and the coordinates switched on](files/misc/screenshots/en/analysis.png)

*Lc0 0.32.1, with the network 791556, analysing the Opera Game (Morphy, Paris 1858) after 8...c6: its first choice, 9. Bg5, is the move that Morphy played. The evaluation bar and the coordinates are switched on, and the graph was filled from the `[%eval]` comments of the PGN file.*

This README explains how to install and use Nibbler-NG. Its engines, both the included ones and those you add, are described in [ENGINES.md](ENGINES.md). Its technical details (the settings files, Electron, what leaves your machine, the Lichess API token, the details of the Lichess commands and their error messages, the check for a new version, the PGN, playing against an engine, the mate puzzles, how Nibbler-NG finds and installs its engines, the included opening book, the installation scripts, verifying a release, building one, running from the sources, testing a change, the website) are in [TECHNICAL.md](TECHNICAL.md).

## Contents

* [Installation](#installation)
  * [Your Lichess API token (optional)](#your-lichess-api-token-optional)
  * [Uninstalling Nibbler-NG](#uninstalling-nibbler-ng)
* [Using Nibbler-NG](#using-nibbler-ng)
  * [First steps](#first-steps)
  * [What Nibbler-NG can do](#what-nibbler-ng-can-do)
  * [Play against an engine](#play-against-an-engine)
  * [Mate puzzles](#mate-puzzles)
  * [AI game analysis](#ai-game-analysis)
  * [Pieces and boards](#pieces-and-boards)
  * [Tips](#tips)
* [To download yourself](#to-download-yourself)
  * [Other opening books](#other-opening-books)
* [Optional features](#optional-features)
  * [Evaluation bar](#evaluation-bar)
  * [Board coordinates](#board-coordinates)
  * [Evaluations kept in the PGN (`[%eval]`)](#evaluations-kept-in-the-pgn-eval)
  * [Opening book reloaded at startup](#opening-book-reloaded-at-startup)
  * [Check for a new version](#check-for-a-new-version)
* [Lichess](#lichess)
  * [Load my Lichess games](#load-my-lichess-games)
  * [Load Lichess game from clipboard](#load-lichess-game-from-clipboard)
  * [Puzzle of the day](#puzzle-of-the-day)
  * [Opening explorer and frequency arrows](#opening-explorer-and-frequency-arrows)
* [Safe defaults](#safe-defaults)
* [Engines](#engines)
* [Opening book included](#opening-book-included)
* [Credits](#credits)

## Installation

The archives are attached to each release, in the [Releases](https://github.com/deuza/nibbler-ng/releases/latest) section of this repository. For version 4.4.0:

* **Windows**: `nibbler-ng-4.4.0-windows.zip`. Extract it anywhere and run `nibbler-ng.exe`. Next to it, `Nibbler-NG on GitHub.url` opens the page of this repository in your browser. On first launch, Nibbler-NG offers to add itself to the Start menu and to the desktop (see "First steps").
* **Linux**: `nibbler-ng-4.4.0-linux.tar.gz`. Extract it with `tar -xzf nibbler-ng-4.4.0-linux.tar.gz` and run `nibbler-ng-4.4.0-linux/nibbler-ng`. Alternatively, the script `install.sh`, also attached to each release, downloads the latest release and installs it with a menu entry, either for all users of the computer (in `/opt/nibbler-ng`, with `sudo`) or for you only (in `~/.local/share/nibbler-ng`): `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install.sh`, then `bash install.sh`. Run it, and Nibbler-NG, from your own account, not as root (see [Installation scripts](TECHNICAL.md#installation-scripts)).
* **macOS**: there is no prebuilt application, because macOS blocks unsigned applications downloaded from the internet. The script `install_mac.sh`, attached to each release, builds `Nibbler-NG.app` on your Mac from the sources of the release and from the official Electron, then puts it, with a link to this repository, either in `/Applications/Nibbler-NG` for all users of the Mac, with `sudo`, or in `~/Applications/Nibbler-NG` for you only. In the Terminal: `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, then `bash install_mac.sh` (see [Installation scripts](TECHNICAL.md#installation-scripts)).

The Windows and Linux archives also contain an `engines` folder, next to the executable: Lc0 and Stockfish on Windows, Stockfish on Linux. On macOS, `install_mac.sh` installs no engine: install [Homebrew](https://brew.sh/), then run `brew install stockfish lc0 fairy-stockfish` in the Terminal, and Nibbler-NG will use them (see [macOS](ENGINES.md#macos) in ENGINES.md). On Linux, `install_lc0.sh` builds Lc0 on your computer, if you want it. See [Engines included](ENGINES.md#engines-included) in ENGINES.md. On Windows and Linux, Nibbler-NG can also install four more engines to play against, if you want them: see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md.

On every system, macOS included, Nibbler-NG can also install a database of mate puzzles, if you want it: see "Mate puzzles".

Nibbler-NG is built on Electron 45.8.2, a version that is still supported, and needs a 64-bit system: Windows 10 or later, macOS 13 (Ventura) or later, or Linux. The Windows and Linux archives are built for x64 processors. See [A current Electron](TECHNICAL.md#a-current-electron).

Each release comes with the checksums of its archives and of its two installation scripts, signed with the maintainer's OpenPGP key ([Verifying a release](TECHNICAL.md#verifying-a-release)), and you can rebuild identical archives from the sources ([Build it yourself](TECHNICAL.md#build-it-yourself)).

### Your Lichess API token (optional)

Load my Lichess games needs a personal Lichess API token, and the Lichess opening explorer will probably not work without one (see "Lichess"). If you use neither, skip this step. Otherwise, create the token on Lichess with one of these two links:

* [Token without permission](https://lichess.org/account/oauth/token/create?description=Nibbler-NG), for your games and the opening explorer
* [Token with the two permissions already ticked](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read), for Studies and Puzzles as well

Copy it, paste it into Lichess > Create or set the API token..., then click Save. Keep it as secret as a password. All the details: [The Lichess API token](TECHNICAL.md#the-lichess-api-token).

### Uninstalling Nibbler-NG

Nibbler-NG has no uninstaller and needs none: it is made of two folders and, on Windows, of its shortcuts if you let it create them. One is the folder it was installed in. The other is the settings folder of your account, which holds your settings, your Lichess API token if you saved one, the extra engines if you installed them (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md), the mate puzzles if you installed them (see "Mate puzzles") and, on Linux, the Lc0 that `install_lc0.sh` built. Close Nibbler-NG, then delete both.

* **Windows.** Delete the folder that you extracted the archive into, `nibbler-ng-4.4.0-windows`, and any shortcut you made to it. If Nibbler-NG created its shortcuts, delete `Nibbler-NG` from the desktop and the `Nibbler-NG` folder of the Start menu: to find it, type `%APPDATA%\Microsoft\Windows\Start Menu\Programs` in the address bar of File Explorer. Then type `%APPDATA%` in the same address bar and delete the `Nibbler-NG` folder there. As far as Windows is concerned, Nibbler-NG was never installed: it is not in the list of installed applications.
* **Linux, archive extracted by hand.** Delete its folder, `nibbler-ng-4.4.0-linux`, then the settings folder: `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install.sh` for all users.** `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`, then, for each user, `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install.sh` for you only.** `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg ~/.config/Nibbler-NG`.
* **macOS.** Move the `Nibbler-NG` folder from `/Applications`, or from `~/Applications`, to the Trash. Then, in the Finder, choose Go > Go to Folder..., type `~/Library/Application Support`, and move the `Nibbler-NG` folder there to the Trash. macOS may also keep a small preferences file for the application, which can go to the Trash too: `~/Library/Preferences/com.deuza.nibbler-ng.plist`.
* **A shared computer.** Each account that has started Nibbler-NG has its own settings folder: each user deletes theirs.
* **What does not belong to Nibbler-NG stays**: the networks, tablebases and books you downloaded yourself, the PGN files you saved, the Homebrew engines on macOS (`brew uninstall lc0 stockfish fairy-stockfish` removes them) and, on Linux, the packages that root installed for `install_lc0.sh`. A Lichess API token stays valid on Lichess: delete it there too, in the list of your tokens (`https://lichess.org/account/oauth/token`).
* **To keep your settings** for another time, copy `config.json` and `engines.json` out of the settings folder before you delete it.

## Using Nibbler-NG

The menu names below are those of the English menus, which are the default.

### First steps

1. **Set the node limits.** On first launch, Nibbler-NG starts one of its engines, or a Homebrew engine on macOS, then asks for the node limit of each of them, one box per engine (see [Engines included](ENGINES.md#engines-included) in ENGINES.md). With Unlimited, the analysis runs until you stop it. With a number of nodes, it stops by itself. You can change this later in Engine > Limit - normal.

   ![The box that asks for the node limit of Stockfish, on first launch](files/misc/screenshots/first-start-node-limit.png)

2. **Choose whether to use the opening book.** After the node limits, Nibbler-NG offers its opening book (see "Opening book included"). Use this book loads it now and every time Nibbler-NG starts. With No book, it is not loaded, but Play > Use the bundled book can load it later.

   ![The box that offers the included opening book, on first launch](files/misc/screenshots/first-start-book.png)

3. **On Windows, choose whether to add the shortcuts.** Nibbler-NG then offers to add itself to the desktop and to the Start menu, in a `Nibbler-NG` folder that also contains a link to its GitHub page. Add the shortcuts creates them, for your account only, without administrator rights. With No shortcuts, none is created, but File > Add to Start menu and desktop can create them at any time. When they are created, your other shortcuts to Nibbler-NG, on the desktop and in the Start menu, go to the Recycle Bin, and a Nibbler-NG icon pinned to the taskbar opens this copy too. If Nibbler-NG already has its settings, it asks once, the next time it starts. The shortcuts open the copy of Nibbler-NG that created them: when you start another copy, such as a new version extracted into its own folder, Nibbler-NG offers to make them open that one. Details: [Shortcuts on Windows](TECHNICAL.md#shortcuts-on-windows).
4. **Choose the language.** The menus are in English at first. The Language menu offers 18 languages: choose yours, then restart Nibbler-NG, as it asks you to.
5. **Load a game.** Use File > Open PGN... (Ctrl/Cmd+O), drop a PGN file on the window, or copy a PGN or a FEN and use File > Load FEN / PGN from clipboard (Ctrl/Cmd+Shift+V). A file with several games opens as a list: click a game to load it, and Tree > Show PGN games list (Ctrl/Cmd+P) shows the list again. Games can also come straight from Lichess: see "Lichess".

   ![The list of the games of a PGN file](files/misc/screenshots/en/pgn-games-list.png)

6. **Analyse.** Analysis > Go (Ctrl/Cmd+G) starts the analysis, which follows you as you move through the game. Analysis > Halt (Ctrl/Cmd+H) stops it. Analysis > Go and lock engine (Ctrl/Cmd+Shift+G) keeps the engine on the position it is analysing, and Analysis > Return to locked position brings you back to it.
7. **Move through the game.** The Left and Right arrow keys go back and forward, Up and Down to the previous and next variation, Home and End to the start of the game and the end of the line. Clicking a move in the move list takes you to it. To play a move, drag the piece, or click it and then the square it goes to: a move that differs from the game starts a variation.
8. **Play against the engine.** Play > Play against an engine... starts a new game against it: you choose its strength and your colour (see "Play against an engine"). From any position, Play > Play this colour (F9) makes the engine play the side to move, and you play the other one. Play > Start self-play (F11) lets it play both sides. Play > Halt stops the engine. It plays each move once it reaches the limit set in Engine > Limit - auto-eval / play, except in a game at a chosen strength.

   ![The Play menu, open on Play against an engine...](files/misc/screenshots/en/menu-play.png)

9. **Save.** File > Save this game... (Ctrl/Cmd+S) saves the game, with its variations, to a PGN file. The first time, Nibbler-NG shows a warning instead: only the current game is saved, and saving over an existing file replaces it, with all the games it holds. Once you have read the warning, Dev > Permanently enable save lets you save. File > Write PGN to clipboard (Ctrl/Cmd+K) copies the game. A game started in Nibbler-NG is written with `[Site "Nibbler-NG 4.4.0"]`, which includes the version, and a game that you opened keeps its own Site. Details: [The Site of a game](TECHNICAL.md#the-site-of-a-game).

### What Nibbler-NG can do

* **Live analysis.** The engine's best moves are drawn on the board as arrows, and their evaluations and lines appear in the panel on the right, the infobox. The evaluation bar, next to the board, and a graph follow the evaluation through the game. Analysis > Forget all analysis (Ctrl/Cmd+.) clears everything the engine has computed.
* **Statistics.** Display > Infobox stats shows, for each move and as far as the engine reports them: centipawns (Ctrl/Cmd+T), nodes (N), depth, policy (P), static evaluation (V), evaluation (Q), uncertainty (U), search priority (S), moves left (M) and win / draw / loss (WDL). Analysis > Winrate POV, Analysis > Centipawn POV and Analysis > Win / draw / loss POV choose whose point of view they are given from. Analysis > Write infobox to clipboard copies the panel.
* **Focus on chosen moves.** Analysis > Show focus (searchmoves) buttons lets you pick one or more moves for the engine to concentrate on (the UCI `searchmoves` command), useful when it neglects a move you care about. Analysis > Invert focus (Ctrl/Cmd+I) swaps the chosen moves and the others, and Analysis > Clear focus clears the selection.

  ![The infobox of Lc0 focused on one move, with the statistics shown](files/misc/screenshots/infobox-stats.png)

* **Automatic analysis.** Analysis > Auto-evaluate line (F12) evaluates the current position, then moves to the next one, up to the end of the line. Analysis > Auto-evaluate line, backwards (Shift+F12) goes the other way. The limit for each position is the one set in Engine > Limit - auto-eval / play.
* **The engine's choices.** Tree > Play engine choice plays its first to fourth choice (F1 to F4). Analysis > PV clicks sets what clicking a line in the infobox does: nothing, go to its position, or add it to the game as a variation.
* **Games and variations.** PGN files, PGN or FEN from the clipboard, variations of any depth, and Chess960 (File > New 960 game, if the engine supports it). The Tree menu returns to the main line (Ctrl/Cmd+R), promotes a variation to the main line (Ctrl/Cmd+L) or by one level (Ctrl/Cmd+Up), and deletes the current move with what follows it (Ctrl/Cmd+Backspace) or the other lines. The list of a file with several games shows them in pages of 100. A saved game keeps the engine's evaluations (`[%eval]`), which reappear on the graph and the evaluation bar when you open it again.
* **Playing.** Play > Play against an engine... starts a new game against the engine, at the strength you choose: an Elo for Stockfish, for the other engines that have an Elo setting and for Maia, which runs on Lc0, or a Skill Level for an engine that only has that (see "Play against an engine"). Play > Resign, just below it, resigns that game. Play > Play this colour (F9) and Play > Start self-play (F11) start from any position. With Lc0, Play > Temperature and Play > Temp Decay Moves make its moves less predictable, at some cost to their quality, without changing the analysis. Play > Mate puzzles offers puzzles taken from Lichess, from mate in 1 to mate in 5 or more, or at a mystery level (see "Mate puzzles"). Play > AI game analysis... turns a finished game into a prompt to paste into an AI chat (see "AI game analysis").
* **Engines.** Lc0 and Stockfish come with Nibbler-NG (see [Engines included](ENGINES.md#engines-included) in ENGINES.md), and any other UCI engine works too: choose its executable with Engine > Choose engine... Nibbler-NG asks for the node limit of each new engine (see "Safe defaults"). Engine > Choose known engine... switches between those you have used, each with its own settings (see [Setting up an engine](ENGINES.md#setting-up-an-engine) in ENGINES.md). For Lc0, choose its network in Engine > Weights, unless Lc0 already finds one by itself. Engine > Custom scripts sends commands of your own to the engine, and Engine > Restart engine restarts it.
* **Tablebases and books.** Engine > Choose Syzygy path... (several folders can be selected at once). The GNU Chess opening book comes with Nibbler-NG (see "Opening book included"), and Play > Use Polyglot book... and Play > Use PGN book... load others. A book is used up to Play > Book depth limit, and Display > Book frequency arrows draws its moves. Play > Reload book at startup loads the last book again every time Nibbler-NG starts.
* **Display.** Display > Flip board (Ctrl/Cmd+F), the coordinates of the board (Display > Coordinates), the type of the arrows (Display > Arrowhead type, F5 to F8) and the moves that get one (Display > Arrow filter (Lc0) and Display > Arrow filter (others)), only the arrows of the piece you click (Display > Piece-click spotlight), the move actually played (Display > Always show actual move (if known)), the pieces and the board, among those of Lichess that come with Nibbler-NG (Display > Pieces and Display > Background, see "Pieces and boards"), your own pieces (Display > Pieces > Choose pieces folder...: SVG or PNG files named like `Q.png` or `wQ.svg` for a white queen and `_Q.png` or `bQ.svg` for a black one) and your own background (Display > Background > Choose background image...). A pieces folder with an image that cannot be read is refused (`Some of the pieces in that folder could not be loaded.`), and the pieces stay as they were.
* **Sizes.** The Sizes menu sets the board (416 to 1280 pixels), the fonts of the infobox and of the move list, the arrows and the graph (0 hides it). Finer values go in `config.json` (see [Settings files](TECHNICAL.md#settings-files)).
* **Lichess.** The Lichess menu gathers everything that uses Lichess. Load my Lichess games loads your Lichess games, studies and puzzles. Load Lichess game from clipboard loads a single game from its address. Puzzle of the day loads the Lichess puzzle of the day, with the game it comes from: Nibbler-NG judges your moves as Lichess does, with no engine until the end, and Show the solution reveals the answer. Results (masters) and Results (players) add the results of the Lichess opening explorer to each move in the infobox, for master games or for games by all players. The moves that the engine has not searched yet are sorted by these figures. The requests stop by themselves once the database runs out of games (see "Lichess").
* **Languages.** The Language menu offers 18 languages. The menus are fully translated into each of them. The messages and boxes are in English in every language, except the message shown after a change of language and the questions asked before you leave or resign a game against an engine.

  ![The Play menu in German (Partie), open on Mate puzzles (Mattaufgaben)](files/misc/screenshots/menu-mate-puzzles-de.png)

* **Updates.** At startup, Nibbler-NG asks GitHub whether a new release is out, and if so offers to open its page (see "Check for a new version"). It never downloads or installs anything on its own: it only downloads the extra engines and the mate puzzles, when you ask for them (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md, and "Mate puzzles").
* **Settings.** Your choices are kept between sessions. Dev > Show config.json and Dev > Show engines.json open the folder where they are saved, described in [Settings files](TECHNICAL.md#settings-files).
* **Logs.** Dev > Show log shows the messages of the engine and of Nibbler-NG. Dev > Logging > Use logfile... writes the exchanges with the engine to a file.

### Play against an engine

Play > Play against an engine... opens a box with three choices to make, then starts a new game:

![The box of Play against an engine, with Stockfish and an Elo of 1500](files/misc/screenshots/en/play-box.png)

1. **Which engine.** The box names the engine that is running. Below it are the other engines that Nibbler-NG knows, those of Engine > Choose known engine...: click one to play against it instead, and the box comes back when that engine is ready. When one of them is Lc0, the list starts with one more line, `Maia`: click it to play against the Maia networks, which run on that Lc0 (see [Maia networks included](ENGINES.md#maia-networks-included) in ENGINES.md).

   ![The same box after a click on Maia](files/misc/screenshots/en/play-box-maia.png)

2. **How strong.** With an engine that has an Elo setting, such as Stockfish, type an Elo: the box gives the lowest and the highest that this engine accepts, 1320 and 3190 for Stockfish 19. With Maia, type an Elo in the same way, from 1100 to 1900: the nearest of the nine networks plays. For an engine that has a Skill Level but no Elo setting, the box asks for that level instead, with the engine's own bounds. Any other engine, Lc0 itself included, plays at full strength, and the box says so.
3. **Your colour.** Click White, Black or Random: the game starts at once, on a new board seen from your side. Cancel, or the Escape key, closes the box without starting a game.

Good to know:

* **During the game.** The status bar shows the strength of the engine in blue, such as `Elo 1500`, `Maia 1300` for the Maia network that plays, or `Skill Level 5`. At a chosen Elo or Skill Level, the engine has one second per move, whatever its limits, and Maia answers at once. If an opening book is loaded, the engine first plays from the book (see "Opening book included").

  ![A game against Stockfish at an Elo of 1500, with the strength in the status bar](files/misc/screenshots/en/play-game.png)

* **At a human pace.** The engine does not reply instantly: each of its moves, book moves included, appears half a second to a second and a half after yours, a delay drawn at random for each move. An engine that takes longer is not slowed down further.
* **Wait your turn.** While it is the engine's turn, clicking or dragging on the board does nothing, and the status bar says `Wait for the engine's move.`
* **The analysis stays hidden.** During the game, the evaluation bar only shows its stripes, no arrows are drawn, whether they come from the engine, the book or Lichess, and the infobox and the graph stay empty. Clicking one of your pieces still shows where it can go (Display > Piece-click spotlight): its arrows all look the same, red with a `?`, as in a position that the engine has not looked at. Everything comes back as soon as the game is over or you leave it.
* **Engine settings.** Changing Engine > MultiPV, Engine > Threads, Engine > Hash or the other settings of the engine does not end the game: they are sent to the engine before its next move.
* **The end of the game.** When the game ends on the board, the status bar says how, with the result from your point of view: `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, or for a draw, `Stalemate: draw, 1/2-1/2` for example. The message stays as long as the final position is on the board. Your side is the one that the engine does not play: if Play > Play this colour (F9) gave it your colour along the way, yours is now the other one, both for this result and for the colour that Play > AI game analysis... then suggests.
* **Leaving the game.** Before anything that would end the game, Nibbler-NG asks for confirmation, in a system box with the buttons OK and Cancel, or their names in the language of your system: `Leave the game against the engine?` This applies to moving through the game (arrow keys, Tree menu, a click in the moves or on the graph, the mouse wheel), starting a new game, opening another game or position (File menu, Play > Mate puzzles > New puzzle, the FEN under the board, a file dropped on the window, Lichess), Analysis > Go, Analysis > Halt, Play > Halt, Play > Start self-play, choosing another engine and restarting the engine. OK leaves the game: the engine stops, and its analysis is shown again. Cancel, or the Escape key, resumes the game where it was. Once the game is over, nothing is asked.
* **Resigning.** Play > Resign, just below Play > Play against an engine..., is only available during the game, and asks for confirmation in the same kind of box: `Resign the game?` If you click OK, you lose, `0-1` if you play White, `1-0` if you play Black, and the status bar says so, `You resigned: 0-1` for example. The engine stops, its analysis is shown again, and the game is over for good: Play > Play this colour (F9) then makes the engine play at full strength, with its analysis shown. The moves and the position on the board stay as they are, as after a checkmate. If you then save the game (File > Save this game...), it carries the result, as the PGN standard records a resignation: `[Result "0-1"]`, and `0-1` after the last move. Cancel, or the Escape key, resumes the game.
* **Only for the game.** The chosen strength is never saved in the settings of the engine. Before anything else that makes the engine search, such as Analysis > Go or Play > Start self-play, Nibbler-NG restores its full strength: an analysis never comes from a weakened engine.
* **Taking a move back.** Once you have left the game, the arrow keys work as usual. Play > Play this colour (F9) makes the engine take over the side to move, at the same strength as before, and hides its analysis again. That strength lasts until another game is opened or started, or until you resign. A game that you start with Play > Play this colour alone, without this box, shows the analysis and never asks for confirmation.
* **An Elo is a rough guide.** Each engine has its own scale: the same number does not make two engines equally strong, and it is not comparable to a human rating. Experiment, and keep the number that suits you for each engine.
* **Other engines.** With any engine that has the two usual settings for this, `UCI_LimitStrength` and `UCI_Elo`, the box asks for an Elo, within that engine's own bounds. On Windows and Linux, Nibbler-NG can install four of them: Arasan, Fairy-Stockfish, Gaia and Velvet (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md). The box also asks for an Elo with Maia-3, which you can install yourself, and for a level with an engine that only has a `Skill Level`. To add any other engine, see [Other engines](ENGINES.md#other-engines) in ENGINES.md.
* **To go further.** Nibbler-NG keeps this simple: no player profile, no clock, no rating. For a complete playing and training program, with many engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **More details**, on what is sent to the engine and when, the time per move, the pace of its moves and the limits: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

### Mate puzzles

Play > Mate puzzles gives you positions where you have to find the mate. They are the puzzles of the Lichess puzzle database that end in mate: nearly two million, taken from games played on Lichess, from mate in 1 to mate in 5 or more.

1. **Install the database, once.** Play > Mate puzzles > Install the puzzle database... opens a box that says what will be downloaded, from where, and into which folder: about 70 MB, from the GitHub release of your version of Nibbler-NG, into its settings folder, where the database takes up about 160 MB. Nothing is downloaded until you click Download and install. Until then, New puzzle and the levels are greyed out. It works on Windows, Linux and macOS, with or without an engine.

   ![The box of Play > Mate puzzles > Install the puzzle database..., before the download](files/misc/screenshots/en/mate-install-box.png)

   ![The same box once the database is installed](files/misc/screenshots/en/mate-install-done.png)

2. **Choose a level.** Tick Mate in 1, Mate in 2, Mate in 3, Mate in 4, Mate in 5 or more, or Mystery level. Mate in 1 is ticked by default, and Nibbler-NG remembers your choice.

   ![Play > Mate puzzles, with Mate in 2 ticked](files/misc/screenshots/en/menu-mate-puzzles.png)

3. **New puzzle.** Play > Mate puzzles > New puzzle loads a random puzzle of that level. The game starts just before your opponent's last move, which comes first in the move list: the board opens after it, seen from your side, and it is your turn. The status bar gives the level and the side to play, for example "Mate in 2, White to play.". Choose New puzzle again to get another one.

   ![A mate in 2: Black to play, after the opponent's last move](files/misc/screenshots/en/mate-puzzle.png)

4. **Find the mate.** Play your moves on the board, as for the puzzle of the day (see "Puzzle of the day"). After a correct move, the status bar says "Correct, keep going." and your opponent replies. After a wrong one, it says "Not the move, try again." and the move is taken back. After the mate, it says "Puzzle solved!". Any move that gives checkmate solves the puzzle, even if it is not the one Lichess expects. As on Lichess, no engine helps you until the end.

   ![The same puzzle, solved in two moves](files/misc/screenshots/en/mate-puzzle-solved.png)

Good to know:

* **Mystery level.** Nibbler-NG first draws one of the five levels, all equally likely, and the status bar says "Mate in ?". You find out how long the mate was at the end: "Puzzle solved! It was a mate in 3.", or "It was a mate in 3." if you show the solution. With Mate in 5 or more, the length of the mate is also given at the end.
* **Giving up.** Play > Mate puzzles > Show the solution works like Lichess > Puzzle of the day > Show the solution: the solution is added from the position of the puzzle, and the right arrow plays it move by move. Either entry works for both kinds of puzzles.
* **The puzzle on Lichess.** Once you have solved the puzzle or shown its solution, Play > Mate puzzles > See the puzzle on Lichess opens its Lichess page in your browser. Until then, the entry is greyed out. It works for the puzzle of the day too.
* **The game.** A puzzle replaces the open game, without confirmation. Its header gives the Lichess ID of the puzzle, its level and its Lichess rating, which the mystery level only reveals at the end. Once the puzzle is over, it is an ordinary game: you can analyse it, or save it.
* **No history.** Nibbler-NG keeps neither a history nor a score of your puzzles: no file is written while you play them.
* **A new version of Nibbler-NG.** Each release comes with the Lichess puzzle database as it was at the time. The puzzles you have installed keep working after an update. To get the new ones, install the database again: the box says which one you have.
* **More details**, on the database, the download and its checks, and how the puzzles are picked: [Mate puzzles](TECHNICAL.md#mate-puzzles) in TECHNICAL.md.

### AI game analysis

Play > AI game analysis... turns a finished game into a prompt for an AI chat, such as Claude, ChatGPT, Copilot, Gemini or Le Chat: instructions that ask it to act as a chess coach, then the game in PGN, then the engine's figures for each move. Nibbler-NG copies the prompt to the clipboard, and you paste it into the AI of your choice. Nibbler-NG itself sends nothing to any AI.

1. **A finished game.** The game must end in checkmate or a draw, or have a result: a game that you resigned (Play > Resign), or a PGN that gives one, such as a game from Lichess. It must also start from the usual position: a game that starts from another one (a FEN, a puzzle, Chess960) is refused. If your game does not qualify, a message says why.
2. **The box.** It asks, in English like the other boxes:
   * your name and your approximate Elo, both optional. Your Lichess name is the best choice: with a Lichess API token, the field already contains the name of your account.
   * your colour: White, Black, or Neither, to have both sides commented on. After a game started with Play > Play against an engine..., your colour is already selected, as it is when the saved name is one of the players of the game.
   * whether Nibbler-NG remembers your name and Elo on this computer, Yes by default. With No, it forgets them.
   * the language of the answer, that of the menus by default, and whether the AI addresses you informally (tu, du) or formally (vous, Sie).
   * a question of your own, optional, which the AI answers at the end.
   * whether the running engine evaluates the whole game first, and its limit for each position: 1,000,000 nodes by default, or a number of seconds.
3. **The evaluation.** With Yes, Nibbler-NG goes back to the start of the game and evaluates each position, as Analysis > Auto-evaluate line does. Stockfish and similar engines then search a single line (MultiPV 1), which is faster, and your MultiPV is restored afterwards. Lc0 and the engines of its family are not accepted here, because they are too slow without a GPU: load Stockfish first, or answer No. Analysis > Halt, moving through the game, or playing a move on the board stops the evaluation, and nothing is copied. With No, the prompt uses the evaluations already available, those of an earlier analysis or the `[%eval]` of a PGN. A move is then judged only if the positions before and after it are both evaluated: the other moves are marked `not judged`, and the AI is told that they may hide errors. After a game started with Play > Play against an engine..., the engine has only searched on its own turns, so none of your moves is judged: answer Yes.
4. **The prompt.** A final box says that the prompt is in the clipboard, how many moves were evaluated, how many of your moves were judged if not all of them were, and which of your moves are weak. Copy again copies the prompt once more.

Good to know:

* **What the prompt contains.** For each move: its evaluation, whether it is an inaccuracy, a mistake or a blunder and what it cost, whether the reply punished it, the engine's better line and the position (FEN) before the move, and whether it was in the opening book. Then when each side castled, when the queens left the board, when the endgame began, and from which move the winner kept a decisive advantage. The more facts the AI gets, the less it makes up.
* **The name of the opening.** With a Lichess API token, Nibbler-NG asks the Lichess opening explorer for it, one position per second, during the evaluation. If a request fails along the way, the name found so far is kept, and the final box says that it may be incomplete. Without a token, the AI is told to describe the first moves rather than invent a name. A game from Lichess has its opening in its PGN already.
* **No clock.** A game played in Nibbler-NG has no clock, and the prompt says so. For a game from Lichess, the time control is given, but not the clock of each move.
* **An AI can still be wrong.** Check what it says against the board. The prompt asks it to use only the engine's figures and to check its PGN, but not every AI follows these instructions equally well.
* **More details**, on the figures, the thresholds and what is requested from Lichess: [AI game analysis](TECHNICAL.md#ai-game-analysis) in TECHNICAL.md.

### Pieces and boards

Besides its own pieces and its grey board, Nibbler-NG comes with 16 piece sets and 24 boards from Lichess, listed in Display > Pieces and Display > Background.

* **Pieces.** Display > Pieces lists the 16 sets under the names their authors gave them, the same in every language: Cburnett, Celtic, Chessnut, Fantasy, Firi, Kiwen-suwi, Letter, Merida, Mpchess, Papercut, Pirouetti, Pixel, Rhosgfx, Shapes, Spatial and Totoy. Default brings back the pieces of Nibbler-NG.
* **Boards.** Display > Background offers five two-colour boards (Brown, Blue, Green, Purple and Khaki), then 19 image boards: wood, maple, marble, metal, leather, canvas and others. Default brings back the grey board.
* **One click is enough.** The pieces or the board change at once, their menu entry is ticked, and Nibbler-NG remembers them for the next time.

  ![Display > Pieces, with Cburnett ticked, on the board Wood 4](files/misc/screenshots/en/menu-pieces.png)

* **Your own pieces and images.** Display > Pieces > Choose pieces folder... takes a folder of your own: SVG or PNG files named like `Q.png` for a white queen and `_Q.png` for a black one, or as Lichess names them, `wQ.svg` and `bQ.svg`, so that a Lichess piece set works as is. Display > Background > Choose background image... takes an image of the whole board. No menu entry is then ticked. Choosing a set or a board in the menu, or Default, replaces them.
* **A new installation.** Nibbler-NG remembers the name of the set and of the board, not where their files are, so it finds them again in the folder of a new installation.
* **Licences.** The sets and the boards are all under free licences, chosen by their authors: [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included) in TECHNICAL.md lists them, and says how to check the files.

### Tips

* An engine loses part of what it has computed when the position changes. Display > Draw PV on mouseover (Ctrl/Cmd+D) lets you hover over a line in the panel on the right to see it played on the board without changing the position being analysed. You may want to halt the engine while you look, so that the lines do not change under your cursor.

## To download yourself

Nibbler-NG comes with everything it needs to analyse and to play. The following work with it too, but you download them yourself.

Other engines, networks for Lc0 and Syzygy tablebases: see [To download yourself](ENGINES.md#to-download-yourself) in ENGINES.md.

### Other opening books

Play > Use Polyglot book... loads any book in the Polyglot format (`.bin`), such as the freeware books on the [Polyglot opening books](https://rebel13.nl/download/polyglot.html) page of the ProDeo engine's website, which also offers POLY, a tool to build them. Play > Use PGN book... builds a book from a PGN file of up to about 20 MB (Dev > Hacks and kludges > Accept any file size lifts the limit). For a larger collection, such as a month of the [Lichess Elite Database](https://database.nikonoel.fr/), which gathers games by the strongest Lichess players, build a Polyglot book with `polyglot`, available as a package in Debian and Ubuntu: `polyglot make-book -pgn games.pgn -bin book.bin -max-ply 20`.

## Optional features

Each one is a menu checkbox, and your choice is kept: you can switch it on or off at any time.

| Feature | Where to switch it on or off | By default |
| --- | --- | --- |
| Evaluation bar | Display > Evaluation bar | on |
| Board coordinates | Display > Coordinates | on |
| `[%eval]` in saved PGN, read back on load | File > PGN saved statistics > Evaluation | on |
| Check for a new version | File > Check for a new version at startup | on |
| Opening book reloaded at startup | Play > Reload book at startup | off, or on if you accept the included book on first launch |

### Evaluation bar

A vertical bar on the left of the board shows the evaluation of the current position. It is the same value as on the graph, so it follows the engine while it searches, and it also shows the evaluations read from a PGN file. White's share fills the bar from the bottom, or from the top when the board is flipped. A position with no evaluation yet shows grey stripes. The width of the bar follows the size of the squares.

### Board coordinates

Files are written along the bottom edge and ranks up the left edge, in the corner of the squares: 16 discreet labels, coloured to stay readable on light and dark squares. They follow the board when it is flipped, and they are drawn above the pieces and the highlights, so they look the same whoever is to move. They never get in the way of dragging a piece.

### Evaluations kept in the PGN (`[%eval]`)

The entry File > PGN saved statistics > Evaluation, checked by default, keeps the evaluation of each saved move in the PGN file, as a `[%eval]` command, like those Lichess writes in its exports. When you open the file again, the evaluations reappear on the graph and the evaluation bar, without running the engine. As soon as the engine analyses a position again, its own evaluation takes over. When this entry is unchecked, Nibbler-NG writes no `[%eval]` command and ignores those of the files it opens. The other entries of that menu, such as EV and Centipawns, write the statistics of the engine as text, which Nibbler-NG does not read back. Details: [Evaluations in the PGN](TECHNICAL.md#evaluations-in-the-pgn).

![The graph filled from a PGN file, with the engine halted](files/misc/screenshots/en/pgn-eval.png)

*The engine is halted: the graph comes from the `[%eval]` comments of the file, which Stockfish 19 wrote with Analysis > Auto-evaluate line.*

### Opening book reloaded at startup

Nibbler-NG forgets the opening book every time it closes. With this option, the last book that loaded successfully, Polyglot or PGN, is loaded again at startup. If you accept the included book on first launch, this option is switched on with it. Each loading is recorded in the log, and if the file has been moved or deleted, Nibbler-NG says so in red and stops trying.

![Log messages when the included book is reloaded, and when a book file is missing](files/misc/screenshots/book-reload.png)

### Check for a new version

At startup, Nibbler-NG asks GitHub which release of Nibbler-NG is the latest. If it is newer than yours, a box says so and offers Open the download page, which opens the page of that release in your browser, or Later. Nothing is downloaded or installed. Without an Internet connection, or if GitHub does not answer, nothing is shown. To stop this request, untick File > Check for a new version at startup. Details: [Check for a new version](TECHNICAL.md#check-for-a-new-version).

![The box that says that a new version is out](files/misc/screenshots/new-version.png)

*For this screenshot, Nibbler-NG 4.2.0 was told that version 4.3.0 was out.*

## Lichess

The Lichess menu, between Play and Dev, gathers everything that uses Lichess, except the mate puzzles, which are in the Play menu. Nibbler-NG uses Lichess in seven places.

| Function | Where | Lichess API token | Contacts Lichess |
| --- | --- | --- | --- |
| Load my Lichess games | Lichess > Load my Lichess games > All, Rated, Wins, Losses, Draws, Bookmarked, Imported, Studies, Puzzles | required, with one permission for Studies and another for Puzzles | when you run the command |
| Load Lichess game from clipboard | Lichess > Load Lichess game from clipboard | not needed | when you run the command |
| Puzzle of the day | Lichess > Puzzle of the day > Load the puzzle of the day, Show the solution | not needed | when you load the puzzle |
| Mate puzzles (see "Mate puzzles") | Play > Mate puzzles | not needed | never: the puzzles come from the release of Nibbler-NG on GitHub, and See the puzzle on Lichess opens the page in your browser |
| Opening explorer | Lichess > Results (masters), Results (players) | sent if you have one, and Nibbler-NG warns that it likely will not work without | at startup and at every new position, once you have ticked one, until the database runs out, or until Lichess refuses the token |
| Lichess frequency arrows | Lichess > Lichess frequency arrows (Ctrl/Cmd+E) | none of its own | no request of its own: it draws the results of the explorer |
| Revoke the token | Lichess > Revoke the token on Lichess | the token itself, to revoke it | when you run the command |

They share one setting, the Lichess API token: to create it, see [Your Lichess API token](#your-lichess-api-token-optional), in "Installation", or run Lichess > Create or set the API token.... To remove it, Lichess > Delete the token from this computer only erases it here, and Lichess still accepts it until you delete it on Lichess. Lichess > Revoke the token on Lichess asks Lichess to revoke it, then erases it here too. Both ask for confirmation, and are greyed out while no token is set. What each function sends to Lichess, and the error messages, are described in [TECHNICAL.md](TECHNICAL.md#lichess).

### Load my Lichess games

Lichess > Load my Lichess games is a submenu with nine entries: the seven types of games shown in the tabs of a Lichess profile (All, Rated, Wins, Losses, Draws, Bookmarked and Imported), then Studies and Puzzles. All of them need the token: without one, Nibbler-NG says so and sends nothing.

1. For games and puzzles, Nibbler-NG asks how many to load. The box suggests 100: type any whole number, 1 or more, then click Load or press Enter. Anything else is refused, with a message in red under the box. Cancel closes the box and sends nothing. Studies does not ask: you get every chapter of all your studies.
2. Nibbler-NG asks Lichess who the token belongs to, then requests the games, the chapters or the puzzles of that account.
3. It shows them in a list, each line starting with a date, in the time zone of your computer. Click a line to load it. Until the list arrives, the status bar says "Loading games from Lichess..." (or studies, or puzzles).

![The list of the games of a Lichess account](files/misc/screenshots/en/lichess-games.png)

*The account "Nibbler Fan" was made up for this screenshot: its games are famous games, played from 1851 to 1925.*

What you get:

* **Games**: at most as many as you asked for, most recent first, without the clock times or the Lichess analysis. Only the usual time controls and Chess960 are kept, and never a game in progress, since Lichess forbids outside help during a game.
* **Studies**: every chapter of your studies, public, unlisted or private, with its variations. The list shows the study and the chapter. A chapter analysed by the Lichess computer comes with its evaluations, which appear on the graph if the `[%eval]` option is on.
* **Puzzles**: the last puzzles you played, most recent first. Each one opens at the position where you had to play, with the solution as its main line, and the list shows its ID, its rating, and whether you solved it (solved) or not (failed).
* **The game you have open is not touched** until you click a line in the list, but the list of a PGN file opened earlier is replaced as soon as the new one appears. If the list has only one line, that game is loaded at once and replaces the open one, without confirmation.

What each entry requests from Lichess, its filters and how fast Lichess sends the games are described in [Load my Lichess games](TECHNICAL.md#load-my-lichess-games).

### Load Lichess game from clipboard

Copy the address of a Lichess game, or its ID of 8 letters or digits, then run Lichess > Load Lichess game from clipboard. The game is loaded at once, with no list, at its first position. It replaces the open game, without confirmation, and the engine is halted. The token is never sent, and a game that is still being played is refused. For the accepted forms, see [Load Lichess game from clipboard](TECHNICAL.md#load-lichess-game-from-clipboard).

### Puzzle of the day

Lichess > Puzzle of the day > Load the puzzle of the day loads the Lichess puzzle of the day, without a token: you get the game it comes from, with its players, up to the position of the puzzle, where the board opens. This game replaces the open one, without confirmation, and the engine is halted. The solution is kept aside: neither the move list nor the arrow keys give it away.

![A Lichess puzzle of the day, at the position where you have to play](files/misc/screenshots/en/puzzle.png)

Play your moves on the board, as on Lichess. After a correct move, the status bar says "Correct, keep going." in green, and Nibbler-NG plays the reply half a second later. After a wrong move, it says "Not the move, try again." in red, and the move is taken back half a second later, but it stays in the move list. After the last move of the solution, or any move that gives checkmate, it says "Puzzle solved!". As on Lichess, no engine helps you in the meantime: Analysis > Go and the other commands that start the engine are refused, with "Solve the puzzle first, or show its solution." in yellow, and the opening explorer sends no request and shows nothing. Once the puzzle is solved, or its solution shown, the engine is available again and your moves are no longer judged.

![The same puzzle after a correct move and the reply](files/misc/screenshots/en/puzzle-correct.png)

To give up, run Lichess > Puzzle of the day > Show the solution. The solution is added from the position of the puzzle, as the main line, and the board goes back there: the right arrow then plays it move by move. Your attempts stay in the move list, as variations, and the correct moves you had already found are kept. Show the solution sends nothing to Lichess. Once the puzzle is over, Play > Mate puzzles > See the puzzle on Lichess opens its Lichess page in your browser. Details: [Puzzle of the day](TECHNICAL.md#puzzle-of-the-day).

### Opening explorer and frequency arrows

Lichess > Results (masters) and Lichess > Results (players) switch on the Lichess opening explorer, for master games or for games by all Lichess players. Only one of them can be ticked at a time, and clicking the ticked one switches the explorer off, which is the default. With the explorer on, each move in the infobox has a line such as `API win: 54.2% freq: 31% [12.3k]`: the score of the move (wins plus half the draws), how often it is played, and the number of games. Lichess > Lichess frequency arrows (Ctrl/Cmd+E) draws these frequencies as arrows instead of the engine's. Along a line, Nibbler-NG stops asking once the database has had no move for three positions, whether at move 5 or at move 40. If you go back up the line, it asks again. If Lichess refuses your token, or asks for one, the status bar says so in red, and Nibbler-NG asks nothing more until you set another token or tick an explorer again. Details: [Opening explorer](TECHNICAL.md#opening-explorer).

![The results of master games after 1. e4, as lines in the infobox and as arrows](files/misc/screenshots/en/online-api.png)

*Results (masters) after 1. e4, with Lichess > Lichess frequency arrows switched on.*

## Safe defaults

These two are not features to switch on: they are the settings that a new installation, or a new engine, starts with. The values you already have are not changed.

**A new engine does not start an endless search.** A new engine starts with a limit of 1 node, so that its first search stops at once instead of using the processor until you halt it. Nibbler-NG asks for the limit as soon as you add the engine (Engine > Choose engine...), and on first launch for each of its engines (see [Engines included](ENGINES.md#engines-included) in ENGINES.md): click a value, or Unlimited for a search that never stops by itself. Your choice is saved at once. If you close the box without choosing (Escape), the limit stays at 1. You can change it at any time in Engine > Limit - normal. An engine already listed in `engines.json` keeps its limit.

**Hardware acceleration of the interface is off on a new installation**, so that Nibbler-NG runs on modest machines out of the box: the window is drawn without hardware acceleration (the engines are not affected). To use it, untick Dev > Disable hardware acceleration for GUI and restart Nibbler-NG.

## Engines

The Windows archive contains Lc0 and Stockfish, and the Linux archive Stockfish. On Linux, `install_lc0.sh` can also build Lc0 on your computer, if you want it. On macOS, Nibbler-NG uses Lc0 and Stockfish from Homebrew. On Windows and Linux, Engine > Install the extra engines... adds four engines to play against, at the Elo you choose. On macOS, Homebrew has one of them, Fairy-Stockfish, which Nibbler-NG finds too. And with the nine Maia networks included in Nibbler-NG, Lc0 plays like Lichess players rated 1100 to 1900. What each engine is, how to install it and set it up, what you can add, and where to learn more about Lc0 and Stockfish: [ENGINES.md](ENGINES.md).

![Engine > Choose known engine..., with six engines](files/misc/screenshots/en/known-engines.png)

*On Linux: the included Stockfish, the Lc0 built by `install_lc0.sh` and the four extra engines.*

## Opening book included

Nibbler-NG comes with the opening book of [GNU Chess](https://www.gnu.org/software/chess/), a Polyglot book in the public domain. On first launch, after the node limits of the engines, a box offers it. Use this book loads it at once and switches on Play > Reload book at startup, so that it is loaded every time Nibbler-NG starts. With No book, or Escape, it is not loaded.

* **What it is for.** The book is used when the engine plays. With Play > Play against an engine..., Play > Play this colour (F9) or Play > Start self-play (F11), as long as the position is in the book, the engine plays one of its moves, drawn at random according to their weights in the book, up to Play > Book depth limit (10 moves by default), then it searches as usual. Display > Book frequency arrows draws the moves of the book instead of those of the engine. The analysis does not use the book.
* **What it contains.** 149,694 positions and 180,358 moves, from games in which at least one player is on the GNU Chess list of grandmasters. In the starting position, 1. e4 and 1. d4 come first, then 1. Nf3 and 1. c4.

  ![The moves of the book in the starting position, drawn by Display > Book frequency arrows](files/misc/screenshots/en/book-arrows.png)

* **Later.** Play > Use the bundled book loads it at any time, and a second click on that entry, or Play > Unload book / abort load, unloads it. Play > Reload book at startup decides whether it is loaded again the next time Nibbler-NG starts. A book loaded with Play > Use Polyglot book... or Play > Use PGN book... takes its place.
* **If you already have settings.** The box only appears on first launch, when Nibbler-NG finds no `config.json` in its settings folder. If you start with a `config.json` of your own, use Play > Use the bundled book.
* **A new installation.** Nibbler-NG remembers that you use the included book, not where its file is, so it finds it again in the folder of a new installation.
* **More details**, on the file, its provenance and how to check it: [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md.

## Credits

Questions, bug reports and suggestions: <github@deuza.net>.

Nibbler-NG started as a fork of [Nibbler](https://github.com/rooklift/nibbler), created by rooklift, and shares its GPL-3.0 licence. Nibbler-NG is developed by DeuZa.

The engines that come with Nibbler-NG are the work of their own projects, under their own licences (see [Engines included](ENGINES.md#engines-included)): Lc0 by the Leela Chess Zero project, Stockfish by the Stockfish developers.

The opening book that comes with Nibbler-NG is the GNU Chess book, compiled by Stuart Cracraft and Simon Waters, in the public domain (see [Opening book included](TECHNICAL.md#opening-book-included)).

The Maia networks that come with Nibbler-NG are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, under the GPL-3.0 licence (see [Maia networks included](ENGINES.md#maia-networks-included)).

The mate puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), under the Creative Commons CC0 licence (see "Mate puzzles").

The design of the default pieces is that of Merida, a set by Armando Hernandez Marroquin that Lichess ([lichess.org](https://lichess.org)) offers. The 16 piece sets and the 24 boards of Display > Pieces and Display > Background come from Lichess too, each under the licence of its authors (see [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included)). The icon, a Bengal cat that nibbles a pawn, was drawn for Nibbler-NG.

The screenshots were taken on Linux, with Nibbler-NG 4.4.0, or 4.2.0 for the box that announces a new version, Lc0 0.32.1 and its network 791556, and Stockfish 19. They show the Opera Game, Paul Morphy against the Duke of Brunswick and Count Isouard, Paris 1858, other famous games played from 1851 to 1925, a Lichess puzzle of the day, and a mate puzzle from the Lichess puzzle database.

<p align="center">With ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>

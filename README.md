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

Nibbler-NG is a real-time analysis GUI for chess engines: an engine runs in the background, and Nibbler-NG constantly shows what it thinks of the current position. It is ready from the first start. Its engines come with it: [Leela Chess Zero](https://lczero.org/) (Lc0) and [Stockfish](https://stockfishchess.org/) on Windows, Stockfish on Linux, and on macOS it uses those of Homebrew. An opening book comes with it too, and its settings spare a modest computer. You can add any other UCI engine, such as Rodent IV, Texel or Berserk (see [Other engines](ENGINES.md#other-engines) in ENGINES.md). You can load and analyse games, make the engine look at chosen moves, play against it at the strength you choose, let it play against itself, and solve mate puzzles taken from [Lichess](https://lichess.org/).

![Lc0 analysing the Opera Game, with the evaluation bar and the coordinates switched on](files/misc/screenshots/en/analysis.png)

*Lc0 0.32.1, with the network 791556, analysing the Opera Game (Morphy, Paris 1858) after 8...c6: its first choice, 9. Bg5, is the move that Morphy played. The evaluation bar and the coordinates are switched on, and the graph was filled from the `[%eval]` comments of the PGN file.*

This README explains how to install and use Nibbler-NG. Its engines, those that come with it and those that you add, are described in [ENGINES.md](ENGINES.md). Its technical details (the settings files, Electron, what leaves your machine, the Lichess API token, the details of the Lichess commands and their error messages, the check for a new version, the PGN, the game against an engine, the mate puzzles, how Nibbler-NG finds and installs its engines, the opening book included, the installation scripts, verifying a release, building one, running from the sources, testing a change, the website) are in [TECHNICAL.md](TECHNICAL.md).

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

* **Windows**: `nibbler-ng-4.4.0-windows.zip`. Extract it anywhere and run `nibbler-ng.exe`. Next to it, `Nibbler-NG on GitHub.url` opens the page of this repository in your browser. On the first start, Nibbler-NG offers to add itself to the Start menu and to the desktop (see "First steps").
* **Linux**: `nibbler-ng-4.4.0-linux.tar.gz`. Extract it with `tar -xzf nibbler-ng-4.4.0-linux.tar.gz` and run `nibbler-ng-4.4.0-linux/nibbler-ng`. Alternatively, the script `install.sh`, attached to each release too, downloads the latest release and installs it with a menu entry, as you choose for all the users of the computer (in `/opt/nibbler-ng`, with `sudo`) or for you only (in `~/.local/share/nibbler-ng`): `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install.sh`, then `bash install.sh`. Run it, and Nibbler-NG, from your own account, not as root (see [Installation scripts](TECHNICAL.md#installation-scripts)).
* **macOS**: there is no prebuilt application, because macOS blocks an unsigned application downloaded as such. The script `install_mac.sh`, attached to each release, builds `Nibbler-NG.app` on your Mac from the sources of the release and from the official Electron, then puts it, with a link to this repository, as you choose in `/Applications/Nibbler-NG` for all the users of the Mac, with `sudo`, or in `~/Applications/Nibbler-NG` for you only. In the Terminal: `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, then `bash install_mac.sh` (see [Installation scripts](TECHNICAL.md#installation-scripts)).

The Windows and Linux archives also hold an `engines` folder, next to the executable: Lc0 and Stockfish on Windows, Stockfish on Linux. On macOS, `install_mac.sh` adds no engine: install [Homebrew](https://brew.sh/), then run `brew install stockfish lc0 fairy-stockfish` in the Terminal, and Nibbler-NG uses them (see [macOS](ENGINES.md#macos) in ENGINES.md). On Linux, `install_lc0.sh` builds Lc0 on your computer, if you want it. See [Engines included](ENGINES.md#engines-included) in ENGINES.md. On Windows and Linux, Nibbler-NG can also install four more engines to play against, when you ask for them: see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md.

On every system, macOS included, Nibbler-NG can also install a database of mate puzzles, when you ask for it: see "Mate puzzles".

Nibbler-NG is built on Electron 45.8.2, a version that is still supported, and needs a 64-bit system: Windows 10 or later, macOS 13 (Ventura) or later, or Linux. The Windows and Linux archives are built for x64 processors. See [A current Electron](TECHNICAL.md#a-current-electron).

Each release comes with the list of the checksums of its archives and of its two installation scripts, signed by the OpenPGP key of the maintainer ([Verifying a release](TECHNICAL.md#verifying-a-release)), and its archives can be rebuilt identical from the sources ([Build it yourself](TECHNICAL.md#build-it-yourself)).

### Your Lichess API token (optional)

Load my Lichess games needs a personal API token of Lichess, and the opening explorer of Lichess likely will not work without one (see "Lichess"). If you do not use them, skip this step. Otherwise, create it on Lichess with one of these two links:

* [Token without permission](https://lichess.org/account/oauth/token/create?description=Nibbler-NG), for your games and the opening explorer
* [Token with the two permissions already ticked](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read), for Studies and Puzzles as well

Copy it, paste it in Lichess > Create or set the API token..., then click Save. Keep it as secret as a password. All the details: [The Lichess API token](TECHNICAL.md#the-lichess-api-token).

### Uninstalling Nibbler-NG

Nibbler-NG has no uninstaller and needs none: it is in two folders, and on Windows in its shortcuts, if you let it make them. One is the folder it was installed in. The other is the settings folder of your account, which holds your settings, your Lichess API token if you saved one, the extra engines if you installed them (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md), the mate puzzles if you installed them (see "Mate puzzles") and, on Linux, the Lc0 that `install_lc0.sh` built. Close Nibbler-NG, then delete both.

* **Windows.** Delete the folder that you extracted the archive into, `nibbler-ng-4.4.0-windows`, and any shortcut that you made to it. If Nibbler-NG made its shortcuts, delete `Nibbler-NG` from the desktop and the folder `Nibbler-NG` of the Start menu, which `%APPDATA%\Microsoft\Windows\Start Menu\Programs` typed in the address bar of the File Explorer shows. Then type `%APPDATA%` in the address bar of the File Explorer and delete the folder `Nibbler-NG` there. Nibbler-NG was never installed in the sense of Windows: it is not in its list of installed applications.
* **Linux, archive extracted by hand.** Delete its folder, `nibbler-ng-4.4.0-linux`, then the settings folder: `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install.sh` for all the users.** `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`, then, for each user, `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install.sh` for you only.** `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg ~/.config/Nibbler-NG`.
* **macOS.** Move the folder `Nibbler-NG` of `/Applications`, or of `~/Applications`, to the Trash. Then, in the Finder, choose Go > Go to Folder..., type `~/Library/Application Support`, and move its folder `Nibbler-NG` to the Trash. macOS itself may also keep a small file of preferences for the application, which can go to the Trash too: `~/Library/Preferences/com.deuza.nibbler-ng.plist`.
* **A shared computer.** Each account that has started Nibbler-NG has its own settings folder: each user deletes theirs.
* **What is not Nibbler-NG's stays**: the networks, tablebases and books that you downloaded yourself, the PGN files that you saved, on macOS, the engines of Homebrew (`brew uninstall lc0 stockfish fairy-stockfish` removes them) and, on Linux, the packages that root installed for `install_lc0.sh`. A Lichess API token stays valid on Lichess: delete it there too, in the list of your tokens (`https://lichess.org/account/oauth/token`).
* **To keep your settings** for another time, copy `config.json` and `engines.json` out of the settings folder before you delete it.

## Using Nibbler-NG

The menu names below are those of the English menus, which are the default.

### First steps

1. **Set the node limits.** On the first start, Nibbler-NG starts one of the engines it comes with, or on macOS an engine of Homebrew, then asks for the node limit of each of them, one box per engine (see [Engines included](ENGINES.md#engines-included) in ENGINES.md). Unlimited gives an analysis that runs until you stop it, a number of nodes gives a search that stops by itself. You can change it later in Engine > Limit - normal.

   ![The box that asks for the node limit of Stockfish, on the first start](files/misc/screenshots/first-start-node-limit.png)

2. **Use the opening book, or not.** After the node limits, Nibbler-NG offers the opening book it comes with (see "Opening book included"). Use this book loads it now and at each start. No book leaves it aside, and Play > Use the bundled book loads it later.

   ![The box that offers the opening book included, on the first start](files/misc/screenshots/first-start-book.png)

3. **On Windows, add the shortcuts, or not.** Nibbler-NG then offers to add itself to the Start menu, in a folder `Nibbler-NG` that also holds a link to its page on GitHub, and to the desktop. Add the shortcuts makes them, for your account only, without administrator rights. No shortcuts leaves them aside, and File > Add to Start menu and desktop makes them at any time. When they are made, your other shortcuts to Nibbler-NG, on the desktop and in the Start menu, go to the Recycle Bin, and an icon of Nibbler-NG pinned to the taskbar opens this copy too. A Nibbler-NG that already has its settings asks once, at its next start. The shortcuts open the copy of Nibbler-NG that made them: when you start another copy, such as a new version extracted into its own folder, Nibbler-NG offers to make them open that one. Details: [Shortcuts on Windows](TECHNICAL.md#shortcuts-on-windows).
4. **Choose the language.** The menus are in English at first. The Language menu offers 18 languages: choose yours, then restart Nibbler-NG, as it asks you to.
5. **Load a game.** File > Open PGN... (Ctrl/Cmd+O), or drop a PGN file on the window, or copy a PGN or a FEN and use File > Load FEN / PGN from clipboard (Ctrl/Cmd+Shift+V). A file of several games opens as a list: click a game to load it, and Tree > Show PGN games list (Ctrl/Cmd+P) shows the list again. Games can also come straight from Lichess: see "Lichess".

   ![The list of the games of a PGN file](files/misc/screenshots/en/pgn-games-list.png)

6. **Analyse.** Analysis > Go (Ctrl/Cmd+G) starts the analysis, which follows you as you move through the game. Analysis > Halt (Ctrl/Cmd+H) stops it. Analysis > Go and lock engine (Ctrl/Cmd+Shift+G) keeps the engine on the position it is analysing, and Analysis > Return to locked position brings you back to it.
7. **Move through the game.** The Left and Right arrow keys go back and forward, Up and Down to the previous and next variation, Home and End to the start of the game and the end of the line. A click on a move of the move list takes you there. To play a move, drag the piece, or click it and then the square it goes to: a move that differs from the game starts a variation.
8. **Play against the engine.** Play > Play against an engine... starts a new game against it: you choose its strength and your colour (see "Play against an engine"). From any position, Play > Play this colour (F9) makes the engine play the side to move, and you play the other one. Play > Start self-play (F11) lets it play both sides. Play > Halt stops the engine. It plays each move when it reaches the limit of Engine > Limit - auto-eval / play, except in a game at a strength you chose.

   ![The Play menu, open on Play against an engine...](files/misc/screenshots/en/menu-play.png)

9. **Save.** File > Save this game... (Ctrl/Cmd+S) writes the game, with its variations, in a PGN file. The first time, Nibbler-NG shows a warning instead: it saves the current game only, and a file you save over is replaced, with all its games. Once you have read it, Dev > Permanently enable save allows saving. File > Write PGN to clipboard (Ctrl/Cmd+K) copies the game. A game begun in Nibbler-NG is written with `[Site "Nibbler-NG 4.4.0"]`, its version included, and a game that you opened keeps its own Site. Details: [The Site of a game](TECHNICAL.md#the-site-of-a-game).

### What Nibbler-NG can do

* **Live analysis.** The best moves of the engine are drawn on the board as arrows, with their evaluations and lines in the panel on the right, the infobox. The evaluation bar, next to the board, and a graph follow the evaluation through the game. Analysis > Forget all analysis (Ctrl/Cmd+.) clears all that the engine has computed.
* **Statistics.** Display > Infobox stats shows, for each move and as far as the engine reports them: centipawns (Ctrl/Cmd+T), nodes (N), depth, policy (P), static evaluation (V), evaluation (Q), uncertainty (U), search priority (S), moves left (M) and win / draw / loss (WDL). Analysis > Winrate POV, Analysis > Centipawn POV and Analysis > Win / draw / loss POV choose the side they are given for. Analysis > Write infobox to clipboard copies the panel.
* **Focus on chosen moves.** Analysis > Show focus (searchmoves) buttons lets you pick one or more moves for the engine to concentrate on (the UCI `searchmoves` command), useful when it neglects a move you care about. Analysis > Invert focus (Ctrl/Cmd+I) swaps the chosen moves and the others, and Analysis > Clear focus forgets the choice.

  ![The infobox of Lc0 focused on one move, with the statistics shown](files/misc/screenshots/infobox-stats.png)

* **Automatic analysis.** Analysis > Auto-evaluate line (F12) evaluates the current position, then moves to the next one, up to the end of the line. Analysis > Auto-evaluate line, backwards (Shift+F12) goes the other way. Each position gets the limit of Engine > Limit - auto-eval / play.
* **The choices of the engine.** Tree > Play engine choice plays its first to fourth choice (F1 to F4). Analysis > PV clicks sets what a click on a line of the infobox does: nothing, going to its position, or adding it to the game as a variation.
* **Games and variations.** PGN files, PGN or FEN from the clipboard, variations of any depth, and Chess960 (File > New 960 game, if the engine supports it). The Tree menu returns to the main line (Ctrl/Cmd+R), promotes a variation to the main line (Ctrl/Cmd+L) or by one level (Ctrl/Cmd+Up), and deletes the current move with what follows it (Ctrl/Cmd+Backspace) or the other lines. The list of a file of several games shows them by pages of 100. A saved game keeps the evaluations of the engine (`[%eval]`), which come back onto the graph and the evaluation bar when you open it again.
* **Playing.** Play > Play against an engine... starts a new game against the engine, at the strength you choose: an Elo for Stockfish and the other engines that have such a setting, and for Maia, which Lc0 plays, or a Skill Level for an engine that only has that (see "Play against an engine"). Play > Resign, just under it, gives that game up. Play > Play this colour (F9) and Play > Start self-play (F11) start from any position. With Lc0, Play > Temperature and Play > Temp Decay Moves make its moves less predictable, at some cost to their quality, without changing the analysis. Play > Mate puzzles gives mate puzzles taken from Lichess, from mate in 1 to mate in 5 or more, or at a level kept secret (see "Mate puzzles"). Play > AI game analysis... turns a finished game into a prompt to paste into an AI chat (see "AI game analysis").
* **Engines.** Lc0 and Stockfish come with Nibbler-NG (see [Engines included](ENGINES.md#engines-included) in ENGINES.md), and any UCI engine works: Engine > Choose engine..., then its executable. Nibbler-NG asks for the node limit of each new engine (see "Safe defaults"). Engine > Choose known engine... switches between those you have used, each with its own settings (see [Setting up an engine](ENGINES.md#setting-up-an-engine) in ENGINES.md). For Lc0, choose its network in Engine > Weights, unless Lc0 already finds one by itself. Engine > Custom scripts sends commands of your own to the engine, and Engine > Restart engine restarts it.
* **Tablebases and books.** Engine > Choose Syzygy path... (several folders can be selected at once). The opening book of GNU Chess comes with Nibbler-NG (see "Opening book included"), and Play > Use Polyglot book... and Play > Use PGN book... load others, up to Play > Book depth limit, with the arrows of Display > Book frequency arrows. Play > Reload book at startup loads the last book again at each start.
* **Display.** Display > Flip board (Ctrl/Cmd+F), the coordinates of the board (Display > Coordinates), the type of the arrows (Display > Arrowhead type, F5 to F8) and the moves that get one (Display > Arrow filter (Lc0) and Display > Arrow filter (others)), only the arrows of the piece you click (Display > Piece-click spotlight), the move actually played (Display > Always show actual move (if known)), the pieces and the board, among those of Lichess that come with Nibbler-NG (Display > Pieces and Display > Background, see "Pieces and boards"), your own pieces (Display > Pieces > Choose pieces folder...: SVG or PNG files named like `Q.png` or `wQ.svg` for a white queen and `_Q.png` or `bQ.svg` for a black one) and your own background (Display > Background > Choose background image...). A pieces folder with an image that cannot be read is refused (`Some of the pieces in that folder could not be loaded.`), and the pieces stay as they were.
* **Sizes.** The Sizes menu sets the board (416 to 1280 pixels), the fonts of the infobox and of the move list, the arrows and the graph (0 hides it). Finer values go in `config.json` (see [Settings files](TECHNICAL.md#settings-files)).
* **Lichess.** The Lichess menu gathers what talks to Lichess. Load my Lichess games loads your Lichess games, studies and puzzles, Load Lichess game from clipboard a single game from its address, and Puzzle of the day the puzzle of the day of Lichess, with the game it comes from: Nibbler-NG judges your moves as Lichess does, with no engine until the end, and Show the solution gives the solution. Results (masters) and Results (players) add to each move of the infobox the results of the opening explorer of Lichess, for the games of masters or of all its players. The moves that the engine has not searched yet are sorted by these figures. The lookups stop by themselves where the database runs out (see "Lichess").
* **Languages.** The Language menu offers 18 languages. In each of them, all the menus are translated. The messages and boxes are in English in every language, except the message that follows a change of language and the questions before leaving or resigning a game against an engine.

  ![The Play menu in German (Partie), open on Mate puzzles (Mattaufgaben)](files/misc/screenshots/menu-mate-puzzles-de.png)

* **Updates.** At startup, Nibbler-NG asks GitHub whether a new release is out, and if so offers to open its page (see "Check for a new version"). It never downloads or installs anything by itself: it only downloads the extra engines and the mate puzzles, when you ask for them (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md, and "Mate puzzles").
* **Settings.** Your choices are kept from one start to the next. Dev > Show config.json and Dev > Show engines.json open the folder where they are saved, described in [Settings files](TECHNICAL.md#settings-files).
* **Logs.** Dev > Show log shows the messages of the engine and of Nibbler-NG. Dev > Logging > Use logfile... writes the exchanges with the engine to a file.

### Play against an engine

Play > Play against an engine... opens a box that asks three things, then starts a new game:

![The box of Play against an engine, with Stockfish and an Elo of 1500](files/misc/screenshots/en/play-box.png)

1. **Which engine.** The box names the engine that is running. Under it come the other engines that Nibbler-NG knows, those of Engine > Choose known engine...: click one to play against it instead, and the box comes back when that engine is ready. When one of them is Lc0, the list starts with one more line, `Maia`: click it to play against the Maia networks, which that Lc0 plays (see [Maia networks included](ENGINES.md#maia-networks-included) in ENGINES.md).

   ![The same box after a click on Maia](files/misc/screenshots/en/play-box-maia.png)

2. **How strong.** With an engine that has an Elo setting, such as Stockfish, type an Elo: the box gives the lowest and the highest that this engine accepts, 1320 and 3190 for Stockfish 19. With Maia, type an Elo in the same way, from 1100 to 1900: the nearest of the nine networks plays. An engine with no Elo setting but a Skill Level gets a field for that level instead, with its own bounds. Any other engine, Lc0 itself included, plays at full strength, and the box says so.
3. **Your colour.** Click White, Black or Random: the game starts at once, on a new board turned to your side. Cancel, or the Escape key, closes the box without starting a game.

Good to know:

* **During the game.** The status bar shows the strength of the engine in blue, such as `Elo 1500`, `Maia 1300` for the Maia network that plays, or `Skill Level 5`. At a chosen Elo or Skill Level, the engine has one second per move, whatever its limits, and Maia answers at once. If an opening book is loaded, the engine first plays the moves of the book (see "Opening book included").

  ![A game against Stockfish at an Elo of 1500, with the strength in the status bar](files/misc/screenshots/en/play-game.png)

* **At a human pace.** The engine does not answer at once: each of its moves, those of the book included, shows between half a second and a second and a half after yours, a time drawn at random at each move. An engine that takes longer is not slowed down further.
* **Its pieces stay put.** While the engine is to move, a click or a drag on the board does nothing, and the status bar says `Wait for the engine's move.`
* **Nothing of what the engine thinks.** During the game, the evaluation bar shows its stripes, no arrow of the engine is drawn, nor those of the book or of Lichess, and the infobox and the graph stay empty. A click on one of your pieces still shows where it can go (Display > Piece-click spotlight): its arrows are all alike, red with a `?`, as for a position that the engine has not looked at. All the rest comes back as soon as the game is over or you leave it.
* **Settings of the engine.** Engine > MultiPV, Engine > Threads, Engine > Hash and the other settings of the engine do not end the game: the engine gets them before its next move.
* **The end of the game.** When the game ends on the board, the status bar says how, with the result seen from your side: `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, or for a draw, such as `Stalemate: draw, 1/2-1/2`. It says so as long as the final position is on the board. Your side is the one that the engine does not play: if Play > Play this colour (F9) gave it your colour on the way, you have the other one, for this result and for the colour that Play > AI game analysis... then offers.
* **Leaving the game.** What would end the game asks first, in a box of your system, with the buttons OK and Cancel, or their names in the language of your system: `Leave the game against the engine?` That is: moving through the game (arrow keys, Tree menu, a click in the moves or on the graph, the mouse wheel), a new game or any game or position that you open (File menu, Play > Mate puzzles > New puzzle, the FEN under the board, a file dropped on the window, Lichess), Analysis > Go, Analysis > Halt, Play > Halt, Play > Start self-play, another engine, or the engine restarted. OK leaves the game: the engine stops, and its analysis shows again. Cancel, or the Escape key, goes on with the game where it was. Once the game is over, nothing is asked.
* **Resigning.** Play > Resign, just under Play > Play against an engine..., can only be clicked while the game is played, and asks first, in the same kind of box: `Resign the game?` OK gives the game up: you lose, `0-1` if you play White, `1-0` if you play Black, and the status bar says so, such as `You resigned: 0-1`. The engine stops, its analysis shows again, and the game is over for good: Play > Play this colour (F9) then makes the engine play at full strength, with its analysis shown. The moves and the position on the board stay as they are, as after a checkmate. A game saved then (File > Save this game...) carries the result as the PGN standard writes a resignation: `[Result "0-1"]`, and `0-1` after the last move. Cancel, or the Escape key, goes on with the game.
* **Only for the game.** The strength is never saved in the settings of the engine. Before anything else that makes the engine search, such as Analysis > Go or Play > Start self-play, Nibbler-NG gives it back its full strength: an analysis never comes from a weakened engine.
* **Taking a move back.** Once you have left the game, the arrow keys work as usual. Play > Play this colour (F9) makes the engine play again, for the side to move, at the strength of the game, and hides its analysis again. That strength lasts until another game is opened or started, or until you resign. A game that you start with Play > Play this colour alone, without this box, shows the analysis and asks nothing.
* **An Elo is a rough guide.** Each engine has its own scale: the same number does not make two engines equally strong, and it is not a rating among people. Try, and keep for each engine the number that suits you.
* **Other engines.** Any engine that has the two usual settings for this, `UCI_LimitStrength` and `UCI_Elo`, gets the Elo field with its own bounds. Nibbler-NG installs four of them when you ask for them, on Windows and Linux: Arasan, Fairy-Stockfish, Gaia and Velvet (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md). Maia-3, which you can install yourself, gets the Elo field too, and an engine with a `Skill Level` alone gets a field for that level. To add any other engine, see [Other engines](ENGINES.md#other-engines) in ENGINES.md.
* **For more.** Nibbler-NG keeps this simple: no profile of yours, no clock, no rating. For a complete program to play and train, with many engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **More details**, on what the engine is sent and when, the time per move, the pace of its moves and the limits: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

### Mate puzzles

Play > Mate puzzles gives you positions where you have a mate to find: the puzzles of the puzzle database of Lichess that end in a mate, nearly two million, taken from games played on Lichess, from mate in 1 to mate in 5 or more.

1. **Install the database, once.** Play > Mate puzzles > Install the puzzle database... opens a box that says what it would download, from where, and into which folder: about 70 MB, from the release of your version of Nibbler-NG, on GitHub, into its settings folder, where the database takes about 160 MB. Nothing is downloaded before you click Download and install. Until then, New puzzle and the levels are greyed. It works on Windows, Linux and macOS, with or without an engine.

   ![The box of Play > Mate puzzles > Install the puzzle database..., before the download](files/misc/screenshots/en/mate-install-box.png)

   ![The same box once the database is installed](files/misc/screenshots/en/mate-install-done.png)

2. **Choose a level.** Tick Mate in 1, Mate in 2, Mate in 3, Mate in 4, Mate in 5 or more, or Mystery level. Mate in 1 is ticked at first, and Nibbler-NG keeps your choice.

   ![Play > Mate puzzles, with Mate in 2 ticked](files/misc/screenshots/en/menu-mate-puzzles.png)

3. **New puzzle.** Play > Mate puzzles > New puzzle loads a puzzle of that level, drawn at random. The game starts just before the last move of your opponent, which comes first in the move list: the board opens after it, turned to your side, and it is your turn. The status bar gives the level and the side to play, such as "Mate in 2, White to play.". New puzzle again draws another one.

   ![A mate in 2: Black to play, after the last move of the opponent](files/misc/screenshots/en/mate-puzzle.png)

4. **Find the mate.** Play your moves on the board, as for the puzzle of the day (see "Puzzle of the day"): a right move gets "Correct, keep going." and the reply of your opponent, a wrong move gets "Not the move, try again." and is taken back, and the mate gets "Puzzle solved!". Any move that gives checkmate solves the puzzle, even if it is not the one of Lichess. As on Lichess, no engine helps you until the end.

   ![The same puzzle, solved in two moves](files/misc/screenshots/en/mate-puzzle-solved.png)

Good to know:

* **Mystery level.** Nibbler-NG first draws one of the five levels, each with the same chance, and the status bar says "Mate in ?". You learn the length of the mate at the end: "Puzzle solved! It was a mate in 3.", or "It was a mate in 3." if you show the solution. Mate in 5 or more also gives the length of the mate at the end.
* **Giving up.** Play > Mate puzzles > Show the solution does what Lichess > Puzzle of the day > Show the solution does: the solution is added at the position of the puzzle, and the right arrow plays it move by move. Either entry works for both kinds of puzzles.
* **The puzzle on Lichess.** Once the puzzle is over, solved or its solution shown, Play > Mate puzzles > See the puzzle on Lichess opens its page on Lichess in your browser. Until then the entry is greyed. It works for the puzzle of the day too.
* **The game.** A puzzle replaces the game that was open, with no confirmation. Its header gives the ID of the puzzle on Lichess, its level and its rating there, which the mystery level only gives at the end. Once the puzzle is over, the game is an ordinary game: you can analyse it, or save it.
* **Nothing kept.** Nibbler-NG keeps no history and no score of your puzzles: no file is written as you play them.
* **A new version of Nibbler-NG.** Each release comes with the puzzle database of Lichess of the time. The puzzles installed keep working after an update. To get the new ones, install the database again: the box says which database you have.
* **More details**, on the database, the download and its checks, and how the puzzles are drawn: [Mate puzzles](TECHNICAL.md#mate-puzzles) in TECHNICAL.md.

### AI game analysis

Play > AI game analysis... turns a finished game into a prompt for an AI chat, such as Claude, ChatGPT, Copilot, Gemini or Le Chat: instructions written for a chess coach, then the game in PGN, then the figures of the engine for each move. Nibbler-NG copies the prompt into the clipboard, and you paste it into the AI of your choice. Nibbler-NG itself sends nothing to any AI.

1. **A finished game.** The game must end in checkmate or a draw, or have a result: a game that you resigned (Play > Resign), or a PGN that gives one, such as a game from Lichess. A game that starts from a position set up (a FEN, a puzzle, Chess960) is refused too. Otherwise a message says why.
2. **The box.** It asks, in English like the other boxes:
   * your name and your Elo, roughly, both optional. Your Lichess name is the one advised: with a Lichess API token, the field already has the name of your account.
   * your colour: White, Black, or Neither, to have both sides commented on. After a game of Play > Play against an engine..., your colour is already chosen, and so it is when the name saved is one of the players of the game.
   * whether Nibbler-NG remembers your name and Elo on this computer, Yes at first. No forgets them.
   * the language of the answer, at first that of the menus, and whether the AI speaks to you informally (tu, du) or formally (vous, Sie).
   * a question of yours, optional, which the AI answers at the end.
   * whether the engine that runs evaluates the whole game first, and its limit for each position: 1,000,000 nodes at first, or a number of seconds.
3. **The evaluation.** With Yes, Nibbler-NG goes back to the start of the game and evaluates each position, as Analysis > Auto-evaluate line does. Stockfish and the like then search one line only (MultiPV 1), which is faster, and get your MultiPV back afterwards. Lc0 and the engines of its family are refused here, too slow without a GPU: load Stockfish first, or answer No. Analysis > Halt, any move through the game, or a move played on the board, stops the evaluation, and nothing is copied. With No, the prompt uses the evaluations already there, those of an earlier analysis or the `[%eval]` of a PGN. The engine then judges a move only if the positions before and after it are both evaluated: the other moves are marked `not judged`, and the AI is told that they may hide errors. After a game of Play > Play against an engine..., the engine has only searched at its own turn, so none of your moves is judged: answer Yes.
4. **The prompt.** A last box says that the prompt is in the clipboard, how many moves were evaluated, how many of your moves the engine judged when it is not all of them, and which of your moves are weak. Copy again copies it again.

Good to know:

* **What the prompt holds.** For each move: its evaluation, whether it is an inaccuracy, a mistake or a blunder and what it lost, whether the reply punished it, the better line of the engine and the position (FEN) before it, and whether it was in the opening book. Then the castlings, when the queens left the board, when the endgame began, and from which move the winner kept a decisive advantage. The more facts the AI gets, the less it makes up.
* **The name of the opening.** With a Lichess API token, Nibbler-NG asks the opening explorer of Lichess for it, one position a second, during the evaluation. If a request fails on the way, the name found so far is kept, and the last box says that it may be incomplete. Without a token, the AI is told to describe the first moves rather than invent a name. A game from Lichess has its opening in its PGN already.
* **No clock.** A game played in Nibbler-NG has no clock, and the prompt says so. For a game from Lichess, the time control is given, but not the clock of each move.
* **An AI can still be wrong.** Check what it says on the board. The prompt asks it to use only the figures of the engine and to check its PGN, but each AI follows this more or less well.
* **More details**, on the figures, the thresholds and what is asked of Lichess: [AI game analysis](TECHNICAL.md#ai-game-analysis) in TECHNICAL.md.

### Pieces and boards

Besides its own pieces and its grey board, Nibbler-NG comes with 16 piece sets and 24 boards of Lichess, which Display > Pieces and Display > Background offer.

* **Pieces.** Display > Pieces gives the 16 sets by the names their authors gave them, the same in every language: Cburnett, Celtic, Chessnut, Fantasy, Firi, Kiwen-suwi, Letter, Merida, Mpchess, Papercut, Pirouetti, Pixel, Rhosgfx, Shapes, Spatial and Totoy. Default gives back the pieces of Nibbler-NG.
* **Boards.** Display > Background offers five boards of two colours (Brown, Blue, Green, Purple and Khaki), then 19 boards in images: wood, maple, marble, metal, leather, canvas and others. Default gives back the grey board.
* **A click is enough.** The pieces or the board change at once, the menu ticks them, and Nibbler-NG keeps them for the next start.

  ![Display > Pieces, with Cburnett ticked, on the board Wood 4](files/misc/screenshots/en/menu-pieces.png)

* **Your own pieces and images.** Display > Pieces > Choose pieces folder... takes a folder of yours: SVG or PNG files named like `Q.png` for a white queen and `_Q.png` for a black one, or as Lichess names them, `wQ.svg` and `bQ.svg`, so that a piece set of Lichess works as it is. Display > Background > Choose background image... takes an image of the whole board. No entry of the menu is then ticked. A set or a board of the menu takes their place, and so does Default.
* **A new installation.** Nibbler-NG remembers the name of the set and of the board, not where their files are, so it finds them again in the folder of a new installation.
* **Licences.** The sets and the boards are free, each under the licence of its authors: [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included) in TECHNICAL.md lists them, and says how to check the files.

### Tips

* An engine loses part of what it has computed when the position changes. Display > Draw PV on mouseover (Ctrl/Cmd+D) lets you hover a line of the panel on the right to see it played on the board without changing the position being analysed. You may want to halt the engine while you look, so that the lines do not change under your cursor.

## To download yourself

Nibbler-NG comes with what it needs to analyse and to play. These work with it too, but you download them yourself.

Other engines, networks for Lc0 and Syzygy tablebases: see [To download yourself](ENGINES.md#to-download-yourself) in ENGINES.md.

### Other opening books

Play > Use Polyglot book... loads any book in the Polyglot format (`.bin`), such as the freeware books of the page [Polyglot opening books](https://rebel13.nl/download/polyglot.html) of the site of the engine ProDeo, which also offers POLY, a tool to build them. Play > Use PGN book... builds a book from a PGN file of up to about 20 MB (Dev > Hacks and kludges > Accept any file size lifts the limit). For a larger collection, such as a month of the [Lichess Elite Database](https://database.nikonoel.fr/), games of the strongest players of Lichess, build a Polyglot book with `polyglot`, packaged by Debian and Ubuntu: `polyglot make-book -pgn games.pgn -bin book.bin -max-ply 20`.

## Optional features

Each one is a menu checkbox, and your choice is kept: you can switch it on or off at any time.

| Feature | Where to switch it on or off | By default |
| --- | --- | --- |
| Evaluation bar | Display > Evaluation bar | on |
| Board coordinates | Display > Coordinates | on |
| `[%eval]` in saved PGN, read back on load | File > PGN saved statistics > Evaluation | on |
| Check for a new version | File > Check for a new version at startup | on |
| Opening book reloaded at startup | Play > Reload book at startup | off, on if you accept the book included on the first start |

### Evaluation bar

A vertical bar on the left of the board shows the evaluation of the current position: it is the same value as the graph, so it follows the engine while it thinks, and it also shows the evaluations read from a PGN file. White's share fills the bar from the bottom, or from the top when the board is flipped. A position with no evaluation yet shows grey stripes. The width of the bar follows the size of the squares.

### Board coordinates

Files are written along the bottom edge and ranks up the left edge, in the corner of the squares: 16 discreet labels, coloured to stay readable on light and dark squares. They follow the board when it is flipped, and they are drawn above the pieces and the highlights, so they look the same whoever is to move. They never get in the way of dragging a piece.

### Evaluations kept in the PGN (`[%eval]`)

The entry File > PGN saved statistics > Evaluation, checked by default, keeps the evaluation of each saved move in the PGN file, as a `[%eval]` command, the one that Lichess writes in its exports. When you open the file again, the evaluations go back onto the graph and the evaluation bar, without running the engine. As soon as the engine analyses a position again, its own evaluation takes over. When this entry is unchecked, Nibbler-NG writes no `[%eval]` command and ignores those of the files it opens. The other entries of that menu, such as EV and Centipawns, write the statistics of the engine as text, which Nibbler-NG does not read back. Details: [Evaluations in the PGN](TECHNICAL.md#evaluations-in-the-pgn).

![The graph filled from a PGN file, with the engine halted](files/misc/screenshots/en/pgn-eval.png)

*The engine is halted: the graph comes from the `[%eval]` comments of the file, which Stockfish 19 wrote with Analysis > Auto-evaluate line.*

### Opening book reloaded at startup

Nibbler-NG forgets the opening book every time it closes. With this option, the last book that loaded successfully, Polyglot or PGN, is loaded again at startup. If you accept the book included on the first start, this option is switched on with it. Book loads are written to the log, and if the file has been moved or deleted, Nibbler-NG says so in red and stops trying.

![Log messages when the book included is reloaded, and when a book file has gone](files/misc/screenshots/book-reload.png)

### Check for a new version

At startup, Nibbler-NG asks GitHub which release of Nibbler-NG is the latest. If it is newer than yours, a box says so and offers Open the download page, which opens the page of that release in your browser, or Later. Nothing is downloaded or installed. Without an Internet connection, or if GitHub does not answer, nothing is shown. To stop this request, untick File > Check for a new version at startup. Details: [Check for a new version](TECHNICAL.md#check-for-a-new-version).

![The box that says that a new version is out](files/misc/screenshots/new-version.png)

*For this screenshot, Nibbler-NG 4.2.0 was told that a version 4.3.0 was out.*

## Lichess

The Lichess menu, between Play and Dev, gathers what talks to Lichess. Only the mate puzzles are elsewhere, in the Play menu. Nibbler-NG uses Lichess in seven places.

| Function | Where | Lichess API token | Contacts Lichess |
| --- | --- | --- | --- |
| Load my Lichess games | Lichess > Load my Lichess games > All, Rated, Wins, Losses, Draws, Bookmarked, Imported, Studies, Puzzles | required, with one permission for Studies and another for Puzzles | when you run the command |
| Load Lichess game from clipboard | Lichess > Load Lichess game from clipboard | not needed | when you run the command |
| Puzzle of the day | Lichess > Puzzle of the day > Load the puzzle of the day, Show the solution | not needed | when you load the puzzle |
| Mate puzzles (see "Mate puzzles") | Play > Mate puzzles | not needed | never: the puzzles come from the release of Nibbler-NG on GitHub, and See the puzzle on Lichess opens the page in your browser |
| Opening explorer | Lichess > Results (masters), Results (players) | sent if you have one, and Nibbler-NG warns that it likely will not work without | at startup and at every new position, once you have ticked one, until the database runs out, or until Lichess refuses the token |
| Lichess frequency arrows | Lichess > Lichess frequency arrows (Ctrl/Cmd+E) | none of its own | no request of its own: it draws the results of the explorer |
| Revoke the token | Lichess > Revoke the token on Lichess | the token itself, to revoke it | when you run the command |

They share one setting, the Lichess API token: to create it, see [Your Lichess API token](#your-lichess-api-token-optional), in "Installation", or run Lichess > Create or set the API token.... To remove it, Lichess > Delete the token from this computer forgets it here only, and Lichess still accepts it until you delete it on Lichess. Lichess > Revoke the token on Lichess asks Lichess to revoke it, then forgets it here too. Both ask first, and are greyed while no token is set. What each of them sends to Lichess, and the error messages, are described in [TECHNICAL.md](TECHNICAL.md#lichess).

### Load my Lichess games

Lichess > Load my Lichess games is a submenu of nine entries: the seven types of games of the game tabs of a Lichess profile (All, Rated, Wins, Losses, Draws, Bookmarked and Imported), then Studies and Puzzles. Each one needs the token: without one, Nibbler-NG says so and sends nothing.

1. For games and puzzles, Nibbler-NG asks how many to load. The box offers 100: type any whole number, 1 or more, then click Load or press Enter. Anything else is refused in red under the box. Cancel closes the box and sends nothing. Studies does not ask: you get every chapter of every study of yours.
2. Nibbler-NG asks Lichess to whom the token belongs, then for the games, the chapters or the puzzles of that account.
3. It shows them in a list, each line starting with a date, in the time zone of your computer. Click a line to load it. Until the list has arrived, the status bar says "Loading games from Lichess..." (or studies, or puzzles).

![The list of the games of a Lichess account](files/misc/screenshots/en/lichess-games.png)

*The account "Nibbler Fan" was made up for this screenshot: its games are famous games, played from 1851 to 1925.*

What you get:

* **Games**: as many as you ask at most, the most recent first, without the clocks or the analysis of Lichess. Only the usual time controls and Chess960 are kept, and never a game in progress, since Lichess forbids outside help during a game.
* **Studies**: every chapter of your studies, public, unlisted or private, with its variations. The list shows the study and the chapter. A chapter analysed by the computer of Lichess comes with its evaluations, which go onto the graph with the `[%eval]` option.
* **Puzzles**: the puzzles you played last, the most recent first. Each one opens at the position where you had to play, with the solution as its main line, and the list shows its ID, its rating, and whether you solved it (solved) or not (failed).
* **The game you have open is not touched** until you click a line of the list, but the list of a PGN file opened before is replaced as soon as the new one appears. If the list has only one line, it is loaded at once and replaces the open game, with no confirmation.

What each entry asks Lichess for, its filters and the rate of Lichess are in [Load my Lichess games](TECHNICAL.md#load-my-lichess-games).

### Load Lichess game from clipboard

Copy the address of a Lichess game, or its ID of 8 letters or digits, then run Lichess > Load Lichess game from clipboard. The game is loaded at once, with no list, at its first position. It replaces the game that was open, with no confirmation, and the engine is halted. The token is never sent, and a game that is still being played is refused. The accepted forms: [Load Lichess game from clipboard](TECHNICAL.md#load-lichess-game-from-clipboard).

### Puzzle of the day

Lichess > Puzzle of the day > Load the puzzle of the day loads the puzzle of the day of Lichess, with no token: the game it comes from, with its players, up to the position of the puzzle, where the board opens. This game replaces the one that was open, with no confirmation, and the engine is halted. The solution of Lichess is kept apart: neither the move list nor the arrow keys give it away.

![A puzzle of the day of Lichess, at the position where you have to play](files/misc/screenshots/en/puzzle.png)

Play your moves on the board, as on Lichess. After a right move, the status bar says "Correct, keep going." in green, and Nibbler-NG plays the reply of the solution half a second later. A wrong move gets "Not the move, try again." in red and is taken back half a second later, but it stays in the move list. The last move of the solution, or any move that gives checkmate, gets "Puzzle solved!". As on Lichess, no engine helps you meanwhile: Analysis > Go and the other commands that start the engine are refused, with "Solve the puzzle first, or show its solution." in yellow, and the opening explorer asks nothing and shows nothing. Once the puzzle is solved, or its solution shown, the engine is free again and your moves are no longer judged.

![The same puzzle after a right move, and the reply of the solution](files/misc/screenshots/en/puzzle-correct.png)

To give up, run Lichess > Puzzle of the day > Show the solution. The solution is added at the position of the puzzle, as the main line, and the board goes back there: the right arrow then plays it move by move. Your tries stay in the move list, as variations, and the moves you played that start the solution are kept. Show the solution asks nothing of Lichess. Once the puzzle is over, Play > Mate puzzles > See the puzzle on Lichess opens its page on Lichess, in your browser. Details: [Puzzle of the day](TECHNICAL.md#puzzle-of-the-day).

### Opening explorer and frequency arrows

Lichess > Results (masters) and Lichess > Results (players) choose the opening explorer of Lichess: the games of masters, or those of all its players. At most one is ticked, and a click on the one that is ticked switches the explorer off, as it is by default. With an explorer, each move of the infobox gets a line such as `API win: 54.2% freq: 31% [12.3k]`: the score of the move (wins plus half the draws), how often it is played, and the number of games. Lichess > Lichess frequency arrows (Ctrl/Cmd+E) draws these frequencies as arrows instead of the engine's. Along a line, Nibbler-NG stops asking once the database has had no move for three positions: at move 5 or at move 40, wherever the games run out. Going back up the line asks again. If Lichess refuses your token, or asks for one, the status bar says so in red, and Nibbler-NG asks nothing more until you set another token or tick an explorer again. Details: [Opening explorer](TECHNICAL.md#opening-explorer).

![The results of the masters after 1. e4, as lines of the infobox and as arrows](files/misc/screenshots/en/online-api.png)

*Results (masters) after 1. e4, with Lichess > Lichess frequency arrows switched on.*

## Safe defaults

These two are not features you switch on: they set what a new installation, or a new engine, starts with. The values you already have are not changed.

**A new engine does not start an endless search.** A new engine starts with a limit of 1 node, so that its first search stops at once instead of using the processor until you halt it. Nibbler-NG asks for the limit as soon as you add the engine (Engine > Choose engine...), and on the first start for each of the engines it comes with (see [Engines included](ENGINES.md#engines-included) in ENGINES.md): click a value, or Unlimited for a search that never stops by itself. Your choice is saved at once. If you close the box without choosing (Escape), the limit stays at 1. You can change it at any time in Engine > Limit - normal. An engine already listed in `engines.json` keeps its limit.

**Hardware acceleration of the interface is off on a new installation**, so that Nibbler-NG can be launched and used on small machines out of the box: the window is drawn without hardware acceleration (the engines are not affected). To use it, untick Dev > Disable hardware acceleration for GUI and restart Nibbler-NG.

## Engines

The Windows archive holds Lc0 and Stockfish, the Linux archive Stockfish, and on Linux, `install_lc0.sh` builds Lc0 on your computer, if you want it. On macOS, Nibbler-NG uses the Lc0 and Stockfish of Homebrew. On Windows and Linux, Engine > Install the extra engines... adds four engines to play against, at the Elo you choose. On macOS, Homebrew has one of them, Fairy-Stockfish, which Nibbler-NG finds too. And with the nine Maia networks that come with Nibbler-NG, Lc0 plays like Lichess players rated 1100 to 1900. What each engine is, how to install it and set it up, what you can add, and where to learn more about Lc0 and Stockfish: [ENGINES.md](ENGINES.md).

![Engine > Choose known engine..., with six engines](files/misc/screenshots/en/known-engines.png)

*On Linux: the Stockfish included, the Lc0 built by `install_lc0.sh` and the four extra engines.*

## Opening book included

Nibbler-NG comes with the opening book of [GNU Chess](https://www.gnu.org/software/chess/), a Polyglot book in the public domain. On the first start, after the node limits of the engines, a box offers it. Use this book loads it at once and switches on Play > Reload book at startup, so that it comes back at each start. No book, or Escape, leaves it aside.

* **What it is for.** A book is used when the engine plays. With Play > Play against an engine..., Play > Play this colour (F9) or Play > Start self-play (F11), as long as the position is in the book, the engine plays one of its moves, drawn at random according to their weights in the book, up to Play > Book depth limit (10 moves by default), then it searches as usual. Display > Book frequency arrows draws the moves of the book instead of those of the engine. The analysis does not use the book.
* **What it holds.** 149,694 positions and 180,358 moves, from games where one of the players is on the list of grandmasters of GNU Chess. In the starting position, 1. e4 and 1. d4 come first, then 1. Nf3 and 1. c4.

  ![The moves of the book in the starting position, drawn by Display > Book frequency arrows](files/misc/screenshots/en/book-arrows.png)

* **Later.** Play > Use the bundled book loads it at any time, and a second click on that entry, or Play > Unload book / abort load, unloads it. Play > Reload book at startup decides whether it comes back at the next start. A book loaded with Play > Use Polyglot book... or Play > Use PGN book... takes its place.
* **Settings you already had.** The box only shows on the first start, when Nibbler-NG finds no `config.json` in its settings folder. If you start with a `config.json` of your own, use Play > Use the bundled book.
* **A new installation.** Nibbler-NG remembers that you use the book included, not where its file is, so it finds it again in the folder of a new installation.
* **More details**, on the file, its provenance and how to check it: [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md.

## Credits

Questions, bug reports and suggestions: <github@deuza.net>.

Nibbler-NG started as a fork of [Nibbler](https://github.com/rooklift/nibbler), created by rooklift, and shares its GPL-3.0 licence. Nibbler-NG is developed by DeuZa.

The engines that come with Nibbler-NG are the work of their own projects, under their own licences (see [Engines included](ENGINES.md#engines-included)): Lc0 by the Leela Chess Zero project, Stockfish by the Stockfish developers.

The opening book that comes with Nibbler-NG is that of GNU Chess, put together by Stuart Cracraft and Simon Waters, in the public domain (see [Opening book included](TECHNICAL.md#opening-book-included)).

The Maia networks that come with Nibbler-NG are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, under the GPL-3.0 licence (see [Maia networks included](ENGINES.md#maia-networks-included)).

The mate puzzles come from the [puzzle database of Lichess](https://database.lichess.org/#puzzles), under the Creative Commons CC0 licence (see "Mate puzzles").

The drawing of the default pieces is that of Merida, by Armando Hernandez Marroquin, a set that Lichess ([lichess.org](https://lichess.org)) offers. The 16 piece sets and the 24 boards of Display > Pieces and Display > Background come from Lichess too, each under the licence of its authors (see [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included)). The icon, a Bengal cat that nibbles a pawn, was drawn for Nibbler-NG.

The screenshots were taken on Linux, with Nibbler-NG 4.4.0, or 4.2.0 for the box that says that a new version is out, Lc0 0.32.1 and its network 791556, and Stockfish 19. They show the Opera Game, Paul Morphy against the Duke of Brunswick and Count Isouard, Paris 1858, other famous games played from 1851 to 1925, a puzzle of the day of Lichess, and a mate puzzle of its puzzle database.

<p align="center">With ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>

[![License: GPL v3](https://img.shields.io/badge/license-GPL_v3-blue.svg?style=plastic)](https://www.gnu.org/licenses/gpl-3.0.html)
![Hack The Planet](https://img.shields.io/badge/hack-the--planet-black?style=plastic&logo=Debian&logoColor=white)
![Built With Love](https://img.shields.io/badge/built%20with-%E2%9D%A4%20by%20DeuZa-red?style=plastic)

![GitHub release](https://img.shields.io/github/v/release/deuza/nibbler-ng?label=release&style=plastic)
[![GitHub last commit](https://img.shields.io/github/last-commit/deuza/nibbler-ng?style=plastic)](https://github.com/deuza/nibbler-ng/commits/main)
![GitHub commit activity](https://img.shields.io/github/commit-activity/t/deuza/nibbler-ng?style=plastic)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/deuza/nibbler-ng?style=plastic)

![Electron](https://img.shields.io/badge/Electron-45.8.3-47848F?style=plastic&logo=electron&logoColor=white)
[![Lc0](https://img.shields.io/badge/Lc0-0.32.1-blue?style=plastic)](https://lczero.org)
[![Stockfish](https://img.shields.io/badge/Stockfish-19-blue?style=plastic)](https://stockfishchess.org)
[![Lichess](https://img.shields.io/badge/Lichess-API-000000?style=plastic&logo=lichess&logoColor=white)](https://lichess.org)
![shellcheck](https://img.shields.io/badge/shellcheck-clean-brightgreen?style=plastic)

# Nibbler: The Next Generation

**English** | [Français](README.fr.md) | Website: [www.nibbler-ng.net](https://www.nibbler-ng.net)

Nibbler-NG is a real-time analysis GUI for chess engines: an engine runs in the background, and Nibbler-NG constantly shows its analysis of the current position. It is ready to use from the first launch, since it comes with engines: [Leela Chess Zero](https://lczero.org/) (Lc0) and [Stockfish](https://stockfishchess.org/) on Windows, Stockfish on Linux, where its installation script can add Lc0. On macOS, it uses the engines that you install with Homebrew. It also includes an opening book, and its default settings suit a modest computer. You can add any other UCI engine, such as Rodent IV, Texel or Berserk (see [Other engines](ENGINES.md#other-engines) in ENGINES.md). You can load and analyse games, make the engine focus on chosen moves, play against it at the strength you choose, let it play against itself, and solve mate puzzles from [Lichess](https://lichess.org/).

![Lc0 analysing the Opera Game, with the evaluation bar and the coordinates switched on](files/misc/screenshots/en/analysis.png)

*Lc0 0.32.1, with network 791556, analysing the Opera Game (Morphy, Paris 1858) after 8...c6: its first choice, 9. Bg5, is the move that Morphy played. The evaluation bar and the coordinates are switched on, and the graph was filled from the `[%eval]` comments of the PGN file.*

This README explains how to install and use Nibbler-NG. [ENGINES.md](ENGINES.md) describes the engines, both the included ones and those you add. [TECHNICAL.md](TECHNICAL.md) gives the technical details, such as the settings files, Electron, what leaves your machine, the Lichess API token, the details of the Lichess commands and their error messages, the check for a new version, the PGN, playing against an engine, the mate puzzles, how Nibbler-NG finds and installs its engines, the included opening book, the installation scripts, verifying a release, building one, running from the sources, testing a change, and the website.

## Contents

* [Installation](#installation)
  * [Updating Nibbler-NG](#updating-nibbler-ng)
  * [Your Lichess API token (optional)](#your-lichess-api-token-optional)
  * [Uninstalling Nibbler-NG](#uninstalling-nibbler-ng)
* [Using Nibbler-NG](#using-nibbler-ng)
  * [First steps](#first-steps)
  * [What Nibbler-NG can do](#what-nibbler-ng-can-do)
  * [Set up a position](#set-up-a-position)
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
  * [Evaluation during a game against an engine](#evaluation-during-a-game-against-an-engine)
  * [Evaluations kept in the PGN (`[%eval]`)](#evaluations-kept-in-the-pgn-eval)
  * [Opening and ECO code in the PGN](#opening-and-eco-code-in-the-pgn)
  * [Opening book reloaded at startup](#opening-book-reloaded-at-startup)
  * [Check for a new version](#check-for-a-new-version)
* [Lichess](#lichess)
  * [Load my Lichess games](#load-my-lichess-games)
  * [Load Lichess game from clipboard](#load-lichess-game-from-clipboard)
  * [Import this game to Lichess](#import-this-game-to-lichess)
  * [Send this game to a private study](#send-this-game-to-a-private-study)
  * [Puzzle of the day](#puzzle-of-the-day)
  * [Opening explorer and frequency arrows](#opening-explorer-and-frequency-arrows)
* [Safe defaults](#safe-defaults)
* [Engines](#engines)
* [Opening book included](#opening-book-included)
* [Credits](#credits)

## Installation

The archives are attached to each release, in the [Releases](https://github.com/deuza/nibbler-ng/releases/latest) section of this repository. For version 4.7.0:

* **Windows**: `nibbler-ng-4.7.0-windows.zip`. Extract it anywhere and run `nibbler-ng.exe`. If Windows shows a warning, click More info, then Run anyway: `nibbler-ng.exe` is not signed. Next to `nibbler-ng.exe`, `Nibbler-NG website.url` opens the website of Nibbler-NG in your browser. On first launch, Nibbler-NG offers to add itself to the Start menu and to the desktop (see "First steps").
* **Linux**: `nibbler-ng-4.7.0-linux.tar.gz`. In the folder where you downloaded it, extract it with `tar -xzf nibbler-ng-4.7.0-linux.tar.gz` and run `nibbler-ng-4.7.0-linux/nibbler-ng`. On Ubuntu 24.04 or later, install Nibbler-NG with `install_linux.sh`. This script, attached to each release, works on other distributions too. It downloads the latest release and installs it with a menu entry, either for all users of the computer (in `/opt/nibbler-ng`, with `sudo`) or for you only (in `~/.local/share/nibbler-ng`): `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_linux.sh`, then `bash install_linux.sh`. If Ubuntu does not find `curl`, run `sudo apt install curl` first. At the end, the script offers to add Lc0, which it builds on your computer in a few minutes. Run this script, and Nibbler-NG, from your own account, not as root (see [Installation scripts](TECHNICAL.md#installation-scripts)).
* **macOS**: there is no prebuilt application, because macOS blocks unsigned applications downloaded from the internet. The script `install_mac.sh`, attached to each release, builds `Nibbler-NG.app` on your Mac from the sources of the release and from the official Electron. It then puts the application, with a link to its website, either in `/Applications/Nibbler-NG` for all users of the Mac, with `sudo`, or in `~/Applications/Nibbler-NG` for you only. In the Terminal: `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, then `bash install_mac.sh` (see [Installation scripts](TECHNICAL.md#installation-scripts)).

The Windows and Linux archives also contain an `engines` folder, next to the executable: Lc0 and Stockfish on Windows, Stockfish on Linux. On macOS, `install_mac.sh` installs no engine. On a Mac with Apple Silicon, install [Homebrew](https://brew.sh/), run the commands that its installer gives at the end, then run `brew install stockfish lc0 fairy-stockfish` in the Terminal, and Nibbler-NG will use these engines the next time it starts. The installer of Homebrew refuses a Mac with an Intel processor: download an engine yourself instead (see [macOS](ENGINES.md#macos) in ENGINES.md). On Linux, `install_linux.sh` can add Lc0: see [Lc0 and Maia on Linux](ENGINES.md#lc0-and-maia-on-linux) in ENGINES.md. On Windows and Linux, Nibbler-NG can also install four more engines to play against, if you want them: see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md.

On every system, macOS included, Nibbler-NG can also install a database of mate puzzles, if you want it: see "Mate puzzles".

Nibbler-NG needs a 64-bit system: Windows 10 or later, macOS 13 (Ventura) or later, or Linux. The Windows and Linux archives are built for x64 processors. Nibbler-NG is built on Electron 45.8.3, a version that is still supported: see [A current Electron](TECHNICAL.md#a-current-electron).

Each release comes with the checksums of its archives and of its two installation scripts, signed with the maintainer's OpenPGP key ([Verifying a release](TECHNICAL.md#verifying-a-release)). You can also rebuild identical archives from the sources ([Build it yourself](TECHNICAL.md#build-it-yourself)).

### Updating Nibbler-NG

At startup, Nibbler-NG tells you that a new version is out, but never installs it (see "Check for a new version"). Install it the way you installed this one. It finds your settings, your Lichess API token and the mate puzzles again, since they are in the settings folder of your account.

* **After `install_linux.sh` or `install_mac.sh`.** Close Nibbler-NG, then download the script again and run it. It replaces the installed version, and your engines keep their settings.
* **An archive extracted by hand, on Windows or on Linux.** Extract the new version into its own folder and start it from there: on Windows, your shortcuts still open the old one. If a box then asks about these shortcuts, click Open this copy. Keep the old folder for now: the new version still starts the engine that is in it. In Engine > Choose known engine..., where each engine is listed with its folder, choose the engine of the new folder, then its node limit. For Nibbler-NG, this is a new engine, with default settings: set the others again too (Engine > Threads, Engine > Hash, Engine > Choose Syzygy path...). Delete the old folder only after this choice: otherwise, the new version would say `Engine not found` and have no engine. On Windows, the extra engines stay in the old folder too: install them again with Engine > Install the extra engines...

Details: [Engines included](ENGINES.md#engines-included) and [Extra engines](ENGINES.md#extra-engines) in ENGINES.md.

### Your Lichess API token (optional)

Lichess > Load my Lichess games needs a personal Lichess API token, and so does the Lichess opening explorer (see "Lichess"). You also need a token to import a game to your Lichess account, or to send it to a private study. If you use none of these, skip this step. Otherwise, create the token on Lichess with one of these three links:

* [Token with no permissions](https://lichess.org/account/oauth/token/create?description=Nibbler-NG), for your games, the opening explorer and importing a game to your account
* [Token with the two permissions already ticked](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read), for Studies and Puzzles as well
* [Token with the three permissions already ticked](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read&scopes[]=study:write), to send a game to a private study as well (the third permission also allows changing and deleting your studies)

Copy the token, paste it into Lichess > Create or set the API token..., then click Save. This box also has the third link. Keep your token secret, like a password. All the details: [The Lichess API token](TECHNICAL.md#the-lichess-api-token).

### Uninstalling Nibbler-NG

Nibbler-NG has no uninstaller and needs none: it consists of two folders and, on Windows or after `install_linux.sh`, its shortcuts. One folder is where it was installed. The other is the settings folder of your account, which holds your settings, your Lichess API token if you saved one, the mate puzzles if you installed them (see "Mate puzzles") and, on Linux, Lc0 if you added it. The extra engines, if you installed them, are in one folder or the other (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md). Close Nibbler-NG, then delete both folders.

* **Windows.** Delete the folder that you extracted the archive into, `nibbler-ng-4.7.0-windows`, and any shortcut you made to it. If Nibbler-NG created its shortcuts, delete `Nibbler-NG` from the desktop, and the `Nibbler-NG` folder of the Start menu. To find this folder, type `%APPDATA%\Microsoft\Windows\Start Menu\Programs` in the address bar of File Explorer. Then type `%APPDATA%` there and delete the settings folder, `Nibbler-NG`. As far as Windows is concerned, Nibbler-NG was never installed: it is not in the list of installed applications.
* **Linux, archive extracted by hand.** Delete its folder, `nibbler-ng-4.7.0-linux`, then the settings folder: `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install_linux.sh` for all users.** `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`, then, for each user, `rm -r ~/.config/Nibbler-NG`.
* **Linux, after `install_linux.sh` for you only.** `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg ~/.config/Nibbler-NG`. If `XDG_DATA_HOME` or `XDG_CONFIG_HOME` is set on your account, put its folder in place of `~/.local/share` or `~/.config` in these commands.
* **macOS.** Move the `Nibbler-NG` folder from `/Applications`, or from `~/Applications`, to the Trash. Then, in the Finder, choose Go > Go to Folder..., type `~/Library/Application Support`, and move the `Nibbler-NG` folder there to the Trash. macOS may also keep a small preferences file for the application, which can go to the Trash too: `~/Library/Preferences/com.deuza.nibbler-ng.plist`.
* **A shared computer.** Each account that has started Nibbler-NG has its own settings folder: each user must delete theirs.
* **What does not belong to Nibbler-NG stays**: the networks, tablebases and books you downloaded yourself, the PGN files you saved, the Homebrew engines on macOS (`brew uninstall lc0 stockfish fairy-stockfish` removes them) and, on Linux, the packages that were installed to build Lc0. A Lichess API token stays valid on Lichess: delete it there too, in the list of your tokens (`https://lichess.org/account/oauth/token`).
* **To keep your settings** for another time, copy `config.json`, `engines.json` and `scripts` out of the settings folder before you delete it.

## Using Nibbler-NG

The menu names below are those of the English menus, which are the default.

### First steps

1. **Set the node limits.** On first launch, Nibbler-NG starts one of the included engines (a Homebrew engine on macOS), then asks for the node limit of each, one box per engine (see [Engines included](ENGINES.md#engines-included) in ENGINES.md). A node is a position that the engine examines. The included Lc0 does not use the graphics card: it examines about a hundred nodes per second, and Stockfish several hundred thousand, so the same limit takes Lc0 far longer. Each box recommends a number of nodes for its engine, for about ten seconds of analysis per position: if in doubt, click the one marked `(recommended)`. You can also type another number. With Unlimited, the analysis runs until you stop it with the space bar. You can change this limit later in Engine > Limit - normal.

   ![The box that asks for the node limit of Stockfish, on first launch](files/misc/screenshots/first-start-node-limit.png)

2. **Choose whether to use the opening book.** After the node limits, Nibbler-NG offers its opening book (see "Opening book included"). Click Use this book to load it now and every time Nibbler-NG starts. After No book, Play > Use the bundled book can still load it.

   ![The box that offers the included opening book, on first launch](files/misc/screenshots/first-start-book.png)

3. **On Windows, choose whether to add the shortcuts.** Nibbler-NG then offers to add itself to the desktop, and to the Start menu in a `Nibbler-NG` folder that also contains a link to its website. Click Add the shortcuts to create them, for your account only, without administrator rights. If you click No shortcuts, File > Add to Start menu and desktop can still create them at any time. The new shortcuts replace your other shortcuts to Nibbler-NG, on the desktop and in the Start menu, which go to the Recycle Bin. A Nibbler-NG icon pinned to the taskbar then opens the same copy. If you used Nibbler-NG before it offered shortcuts, it asks once, the next time it starts. The shortcuts open the copy of Nibbler-NG that created them: when you start another copy, such as a new version extracted into its own folder, Nibbler-NG offers to make them open that one. Details: [Shortcuts on Windows](TECHNICAL.md#shortcuts-on-windows).
4. **Choose the language, and the sizes.** The menus are in English at first. The Language menu offers 18 languages: choose yours, then restart Nibbler-NG, as it asks you to. If the board and the text are too small on your screen, enlarge the window first, then the board and the text in the Sizes menu: a board too large for the window hides the move list. Sizes > Infobox font also enlarges the boxes.
5. **Load a game.** Use File > Open PGN... (Ctrl/Cmd+O), drop a PGN file on the window, or copy a PGN or a FEN and use File > Load FEN / PGN from clipboard (Ctrl/Cmd+Shift+V). A file with several games opens as a list: click a game to load it. Tree > Show PGN games list (Ctrl/Cmd+P) shows the list again. Games can also come straight from Lichess: see "Lichess".

   ![The list of the games of a PGN file](files/misc/screenshots/en/pgn-games-list.png)

6. **Analyse.** Analysis > Go (Ctrl/Cmd+G) starts the analysis, which follows you as you move through the game. Analysis > Halt (Ctrl/Cmd+H) stops it. The space bar does both, and so does a click on `HALTED (go?)` or `ANALYSIS (halt?)` in the status bar, above the infobox. If you set a node limit, the analysis also stops when it reaches that limit, and no longer follows you: Go starts it again on the position where you are. To let it follow you all the same, tick Dev > Hacks and kludges > Allow stopped analysis. Analysis > Go and lock engine (Ctrl/Cmd+Shift+G) keeps the engine on the position it is analysing, and Analysis > Return to locked position brings you back to it.
7. **Move through the game.** The Left and Right arrow keys go back and forward, Up and Down to the previous and next variation, Home and End to the start of the game and the end of the line. The mouse wheel over the board also goes back and forward. Clicking a move in the move list, or a point of the graph, takes you to it. To play a move, drag the piece, or click it and then the square it goes to, or click the head of its arrow: a move that differs from the game starts a variation. When the king of the side to move is in check, the status bar says `Check!`. It also says so when you try a move that would leave your king in check: that move is refused. To open another position, type or paste its FEN under the board, then press Enter.
8. **Play against the engine.** Play > Play against an engine... starts a new game against it: you choose its strength and your colour (see "Play against an engine"). From any position, Play > Play this colour (F9) makes the engine play the side to move, and you play the other one. Play > Start self-play (F11) lets it play both sides. Play > Halt stops the engine. It plays each move once it reaches the limit set in Engine > Limit - auto-eval / play, except in a game at a chosen strength.

   ![The Play menu, open on Play against an engine...](files/misc/screenshots/en/menu-play.png)

9. **Save.** File > Save this game... (Ctrl/Cmd+S) saves the game, with its variations, to a PGN file. At first, this command saves nothing and shows a warning: Nibbler-NG only saves the current game, and saving over an existing file replaces it, with all the games it holds. Once you have read the warning, Dev > Permanently enable save lets you save. File > Write PGN to clipboard (Ctrl/Cmd+K) copies the game. Before that, File > Game information... lets you fill in or correct what the PGN says of it: the players, their Elo, the event, the round, the site, the date, the opening and the result. A game started in Nibbler-NG gets the PGN tag `[Site "Nibbler-NG 4.7.0"]`, which includes the version. In a game against an engine, the tags also name the engine, with the Elo that you chose, and you, if the box of Play > AI game analysis... remembers your name. A game that you opened keeps its own tags. Details: [The Site of a game](TECHNICAL.md#the-site-of-a-game) and [The tags of a saved game](TECHNICAL.md#the-tags-of-a-saved-game).

   ![The box of File > Game information..., with the Opera Game open](files/misc/screenshots/en/game-info.png)

### What Nibbler-NG can do

* **Live analysis.** The engine's best moves are drawn on the board as arrows, and their evaluations and lines appear in the panel on the right, the infobox. By default, the number at the head of an arrow, like the percentage in the infobox, is the score that the engine expects from the move, for the side to move: 100 for a win, 50 for equality. The blue arrow is the best move. The other colours tell how much a move loses compared with it, out of these 100 points: green for less than 2, yellow for less than 4, red for more. A red arrow with a `?` says nothing about the move: the engine has not examined it. The evaluation bar, next to the board, and a graph follow the evaluation through the game. Analysis > Forget all analysis (Ctrl/Cmd+.) clears everything the engine has computed.
* **Statistics.** Display > Infobox stats shows these figures for each move, when the engine reports them: centipawns (Ctrl/Cmd+T), nodes (N), depth, policy (P), static evaluation (V), evaluation (Q), uncertainty (U), search priority (S), moves left (M) and win / draw / loss (WDL). Analysis > Winrate POV, Analysis > Centipawn POV and Analysis > Win / draw / loss POV choose the point of view of these three figures. Analysis > Write infobox to clipboard copies the panel.
* **Focus on chosen moves.** Click `focus?`, at the start of a line of the infobox, to make the engine concentrate on that move, or on several (the UCI `searchmoves` command), when it neglects a move you care about. Analysis > Show focus (searchmoves) buttons hides these buttons, or shows them again. Analysis > Invert focus (Ctrl/Cmd+I) swaps the chosen moves and the others, and Analysis > Clear focus clears the selection.

  ![The infobox of Lc0 focused on one move, with the statistics shown](files/misc/screenshots/infobox-stats.png)

* **Automatic analysis.** Analysis > Auto-evaluate line (F12) evaluates the current position, then moves to the next one, up to the end of the line. Analysis > Auto-evaluate line, backwards (Shift+F12) goes the other way. The limit for each position is the one set in Engine > Limit - auto-eval / play.
* **The engine's choices.** Tree > Play engine choice plays one of the engine's first four choices (F1 to F4). Analysis > PV clicks sets what clicking a move in the infobox does: nothing, go to its position, or add the line up to it as a variation.
* **Games and variations.** PGN files, PGN or FEN from the clipboard, positions that you set up yourself (see "Set up a position"), variations of any depth, and Chess960 (File > New 960 game, if the engine supports it). The Tree menu takes you back to the main line (Ctrl/Cmd+R), promotes a variation to the main line (Ctrl/Cmd+L) or by one level (Ctrl/Cmd+Up), and deletes the current move with what follows it (Ctrl/Cmd+Backspace), only what follows it (Tree > Delete children), or the other lines. A deletion cannot be undone. The list of a file with several games shows them in pages of 100. A saved game keeps the engine's evaluations (`[%eval]`), which reappear on the graph and the evaluation bar when you open it again.
* **Playing.** Play > Play against an engine... starts a new game against the engine, at the strength you choose (see "Play against an engine"). To start from a position of your choice, set it up first (see "Set up a position"). You set an Elo for Stockfish, for Maia, which runs on Lc0, and for the other engines that have an Elo setting, or a Skill Level for those that only have that. During that game, Play > Take back move (Ctrl/Cmd+Enter) takes back your last move, Play > Show evaluation during the game says who stands better, and Play > Resign resigns. Play > Play this colour (F9) and Play > Start self-play (F11) start from any position. With Lc0, Play > Temperature and Play > Temp Decay Moves make its moves less predictable, at some cost to their quality, without changing the analysis. Play > Mate puzzles offers puzzles taken from Lichess, from mate in 1 to mate in 5 or more, or at a mystery level (see "Mate puzzles"). Play > AI game analysis... turns a finished game into a prompt to paste into an AI chat (see "AI game analysis").
* **Engines.** Lc0 and Stockfish come with Nibbler-NG on Windows, and Stockfish on Linux, where a script builds Lc0 (see [Engines included](ENGINES.md#engines-included) in ENGINES.md). Any other UCI engine works too: choose its executable with Engine > Choose engine... Nibbler-NG asks for the node limit of each new engine (see "Safe defaults"). Engine > Choose known engine... switches between the engines that Nibbler-NG knows, each with its own settings (see [Setting up an engine](ENGINES.md#setting-up-an-engine) in ENGINES.md). For Lc0, choose its network in Engine > Weights, unless Lc0 already finds one by itself. Engine > Custom scripts sends your own configuration commands to the engine, and Engine > Restart engine restarts it.
* **Tablebases and books.** Engine > Choose Syzygy path... sets the folder, or folders, of your Syzygy tablebases. The GNU Chess opening book comes with Nibbler-NG (see "Opening book included"), and Play > Use Polyglot book... and Play > Use PGN book... load others. The engine plays from the book up to Play > Book depth limit, and Display > Book frequency arrows draws the book moves. Play > Reload book at startup loads the last book again every time Nibbler-NG starts.
* **Display.** The Display menu flips the board (Display > Flip board, Ctrl/Cmd+F), shows its coordinates (Display > Coordinates), and sets the type of the arrows (Display > Arrowhead type, F5 to F8) and which moves get one (Display > Arrow filter (Lc0) and Display > Arrow filter (others)). It can show only the arrows of the piece you click (Display > Piece-click spotlight), and always show the move actually played (Display > Always show actual move (if known)). You can choose the pieces and the board among those of Lichess that come with Nibbler-NG (Display > Pieces and Display > Background, see "Pieces and boards"), or use your own pieces (Display > Pieces > Choose pieces folder...: SVG or PNG files named like `Q.png` or `wQ.svg` for a white queen and `_Q.png` or `bQ.svg` for a black one) and your own background (Display > Background > Choose background image...). A pieces folder with an image that cannot be read is refused (`Some of the pieces in that folder could not be loaded.`), and the pieces stay as they were.
* **Sizes.** The Sizes menu sets the size of the board (416 to 1280 pixels), the fonts of the infobox and of the move list, the arrows and the graph (0 hides it). Finer values go in `config.json` (see [Settings files](TECHNICAL.md#settings-files)).
* **Lichess.** The Lichess menu gathers most of what uses Lichess. Load my Lichess games loads your Lichess games, studies and puzzles. Load Lichess game from clipboard loads a single game from its address. Import this game to Lichess... gives the open game a public page on Lichess. Send this game to a private study... puts it in a private study there, with its variations. Puzzle of the day loads the Lichess puzzle of the day, with the game it comes from. Nibbler-NG judges your moves as Lichess does, with no engine until the end, and Show the solution reveals the answer. Results (masters) and Results (players) add the results of the Lichess opening explorer to the moves in the infobox, for master games or for games by all players. The moves that the engine has not searched yet are sorted by these figures. The requests to Lichess stop by themselves once the explorer runs out of games (see "Lichess").
* **Languages.** The Language menu offers 18 languages. The menus are fully translated into each of them. The messages and boxes are in English in every language, except the message shown after a change of language and the questions asked before you leave or resign a game against an engine.

  ![The Play menu in German (Partie), open on Mate puzzles (Mattaufgaben)](files/misc/screenshots/menu-mate-puzzles-de.png)

* **Website and manual.** File > Website and manual opens [www.nibbler-ng.net](https://www.nibbler-ng.net) in your browser, with the manual one click away. The site opens in French if your menus are in French, and in English otherwise.
* **Updates.** At startup, Nibbler-NG asks GitHub whether a new release is out, and if so offers to open its page (see "Check for a new version"). It never downloads or installs anything on its own: it only downloads the extra engines and the mate puzzles, when you ask for them (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md, and "Mate puzzles").
* **Settings.** Your choices are kept between sessions. Dev > Show config.json and Dev > Show engines.json open the folder where they are saved, described in [Settings files](TECHNICAL.md#settings-files).
* **Logs.** Dev > Show log shows the messages of the engine and of Nibbler-NG. Dev > Logging > Use logfile... writes the exchanges with the engine to a file, by default without its `info` lines.

### Set up a position

File > Set up a position... (Ctrl/Cmd+B) opens a box with its own board and a palette of the twelve pieces, to build the position of your choice: a diagram from a book, an endgame, a problem. The box opens on the position displayed, and your game does not change until you click Use this position or Play it against an engine.

![The box of File > Set up a position..., with the white knight chosen](files/misc/screenshots/en/set-up-position.png)

* **The pieces.** Click a piece in the palette, then each square where it goes. A second click on the same square empties it, and so does a right click. You can also drag the pieces: from the palette to the board, from one square to another, or off the board to remove them.
* **The board.** Start position sets up the starting position, Empty removes all the pieces, As it was brings back the position displayed when the box opened, and Flip turns the board around.
* **Side to move, castling, en passant.** Choose the side to move, then the castling rights and the en passant square, among those that the pieces allow. The field below gives the FEN of the position: you can copy it, or paste another one, which shows on the board at once.
* **What the box refuses.** Some positions cannot come from any game, such as one without a king or with nine white pawns, and an engine such as Stockfish quits when it is given one. The box then says what to change, for example `White has 2 queens and 8 pawns. An extra piece can only be a promoted pawn: remove a pawn.` Until you do, Use this position and Play it against an engine stay greyed out.
* **Next.** Use this position puts your position on the main board, in a new game: you can analyse it, or play it with Play > Play this colour (F9). Play it against an engine does the same, then opens the box of Play > Play against an engine...: choose the strength of the engine and your colour, and the game starts from your position. This button stays greyed out when the game is already over in that position, by checkmate for example.
* **A position from a game.** The box opens on the position displayed, so you can also take over a game at its critical moment: open its PGN, go to that position, then open the box and click Play it against an engine. To play the same position again, go back to the start of your game and do the same.

### Play against an engine

Play > Play against an engine... opens a box with three choices to make, then starts a new game:

![The box of Play against an engine, with Stockfish and an Elo of 1500](files/misc/screenshots/en/play-box.png)

1. **Which engine.** The box names the engine that is running. Below it are the other engines that Nibbler-NG knows, those of Engine > Choose known engine..., with the Elo that each one accepts, if it has an Elo setting: click one to play against it instead, and the box comes back when that engine is ready. If Lc0 is one of them or is running, the list starts with one more line, `Maia`: click it to play against the Maia networks, which run on Lc0 (see [Maia networks included](ENGINES.md#maia-networks-included) in ENGINES.md).

   ![The same box after a click on Maia](files/misc/screenshots/en/play-box-maia.png)

2. **How strong.** With an engine that has an Elo setting, such as Stockfish, type an Elo: the box gives the lowest and the highest that this engine accepts, 1320 and 3190 for Stockfish 19. With Maia, type an Elo in the same way, from 1100 to 1900: the nearest of the nine networks plays. For an engine that has a Skill Level but no Elo setting, the box asks for that level instead, with the engine's own bounds. Any other engine, Lc0 itself included, plays at full strength, and the box says so.
3. **Your colour.** Click White, Black or Random: the game starts at once, on a new board seen from your side. Cancel, or the Escape key, closes the box without starting a game.

Good to know:

* **During the game.** The status bar shows the strength of the engine in blue, such as `Elo 1500`, `Maia 1300` for the Maia network that plays, or `Skill Level 5`. It also says `Check!` when the king of the side to move is in check. At a chosen Elo or Skill Level, the engine has one second per move, whatever its usual limits. Maia finds its move in an instant. If an opening book is loaded, the engine first plays from the book (see "Opening book included").

  ![A game against Stockfish at an Elo of 1500, with the strength in the status bar](files/misc/screenshots/en/play-game.png)

* **At a human pace.** The engine does not reply instantly: each of its moves, book moves included, appears half a second to a second and a half after yours. This delay is random and changes with each move. An engine that takes longer is not slowed down further.
* **Wait your turn.** While it is the engine's turn, clicking or dragging on the board does nothing, and the status bar says `Wait for the engine's move.`
* **The analysis stays hidden.** During the game, the evaluation bar shows only stripes, and the infobox and the graph stay empty. No arrows are drawn, whether from the engine, the book or Lichess. Clicking one of your pieces still shows where it can go (Display > Piece-click spotlight): its arrows all look the same, red with a `?`, as in a position that the engine has not looked at. Everything comes back as soon as the game is over or you leave it. To see the evaluation all the same, tick Play > Show evaluation during the game (see "Evaluation during a game against an engine").
* **Engine settings.** Changing Engine > MultiPV, Engine > Threads, Engine > Hash or most other settings of the engine does not end the game: the new value is sent to the engine before its next move.
* **The end of the game.** When the game ends on the board, the status bar says how, with the result from your point of view: `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, or for a draw, `Stalemate: draw, 1/2-1/2` for example. The message stays as long as the final position is on the board. Your side is the one that the engine does not play. If you changed sides during the game with Play > Play this colour (F9), your new side counts, both for this result and for the colour that Play > AI game analysis... then suggests.
* **Leaving the game.** Before anything that would end the game, Nibbler-NG asks for confirmation, in a system box with the buttons OK and Cancel, or their names in the language of your system: `Leave the game against the engine?` This applies, for example, to moving through the game (arrow keys, Tree menu, a click in the moves or on the graph, the mouse wheel), starting a new game, opening another game or position (File menu, Play > Mate puzzles > New puzzle, the FEN under the board, a file dropped on the window, Lichess), Analysis > Go, Analysis > Halt, Play > Halt, Play > Start self-play, choosing another engine, restarting the engine, importing the game to Lichess, sending it to a private study and closing Nibbler-NG. OK leaves the game: the engine stops, and its analysis is shown again. Cancel, or the Escape key, resumes the game where it was. Nothing is asked once the game is over.
* **Resigning.** Play > Resign, just below Play > Take back move, is only available during the game, and asks for confirmation in the same kind of box: `Resign the game?` If you click OK, you lose: the result is `0-1` if you play White, `1-0` if you play Black. The status bar says so, for example `You resigned: 0-1`. The engine stops, its analysis is shown again, and the game is over for good: Play > Play this colour (F9) then makes the engine play at full strength, with its analysis shown. The position on the board stays as it is, as after a checkmate. If you then save the game (File > Save this game...), the file records the resignation as the PGN standard does: `[Result "0-1"]`, and `0-1` after the last move. Cancel, or the Escape key, resumes the game.
* **Only for the game.** The chosen strength is never saved in the settings of the engine. Before anything else that makes the engine search, such as Analysis > Go or Play > Start self-play, Nibbler-NG restores the engine to full strength: an analysis never comes from a weakened engine.
* **Taking a move back.** Play > Take back move (Ctrl/Cmd+Enter) puts the game back to where it was before your last move. You then choose another move, and the game goes on at the same strength, with the analysis still hidden. Use it again to go back further, up to your first move. It works while the engine is thinking, and also once the game is over on the board, after a checkmate for example, but not after Play > Resign. The moves you take back disappear from the game: they are neither in the PGN that you save, nor in what an AI or Lichess gets.
* **Resuming a game that you left.** Play > Play this colour (F9) makes the engine take over the side to move, at the same strength as before, and hides its analysis again: if it is your turn, play your move first. That strength lasts until another game is opened or started, or until you resign. A game that you start with Play > Play this colour alone, without this box, shows the analysis and never asks for confirmation.
* **From another position.** Play > Play against an engine... always starts from the usual starting position. For any other one, such as an endgame, a position from a PGN or a Chess960 starting position (File > New 960 game), use the button Play it against an engine of File > Set up a position... (see "Set up a position"). For Chess960, the engine must support it: Arasan does not, and the box says so.
* **An Elo is a rough guide.** Each engine has its own scale: the same number does not make two engines equally strong, and it is not comparable to a human rating. Experiment, and keep the number that suits you for each engine.
* **Other engines.** With any engine that has the two usual strength settings, `UCI_LimitStrength` and `UCI_Elo`, the box asks for an Elo, within that engine's own bounds. On Windows and Linux, Nibbler-NG can install four such engines: Arasan, Fairy-Stockfish, Gaia and Velvet (see [Extra engines](ENGINES.md#extra-engines) in ENGINES.md). The box also asks for an Elo with Maia-3, which you can install yourself, and for a level with an engine that only has a `Skill Level`. To add any other engine, see [Other engines](ENGINES.md#other-engines) in ENGINES.md.
* **To go further.** Nibbler-NG keeps this simple: no player profile, no clock, no rating. For a complete playing and training program, with many engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **More details** on what is sent to the engine and when, the time per move, the pace of its moves and the limits: see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

### Mate puzzles

Play > Mate puzzles gives you positions where you have to find the mate. They are the nearly two million puzzles of the Lichess puzzle database that end in mate, taken from games played on Lichess. They range from mate in 1 to mate in 5 or more.

1. **Install the database, once.** Play > Mate puzzles > Install the puzzle database... opens a box that says what will be downloaded, from where, and into which folder. The download is about 70 MB, from the GitHub release of your version of Nibbler-NG, and the database takes up about 160 MB in the settings folder of Nibbler-NG. Nothing is downloaded until you click Download and install. Until then, New puzzle and the levels are greyed out. The mate puzzles work on Windows, Linux and macOS, with or without an engine.

   ![The box of Play > Mate puzzles > Install the puzzle database..., before the download](files/misc/screenshots/en/mate-install-box.png)

   ![The same box once the database is installed](files/misc/screenshots/en/mate-install-done.png)

2. **Choose a level.** Tick Mate in 1, Mate in 2, Mate in 3, Mate in 4, Mate in 5 or more, or Mystery level. Mate in 1 is ticked by default, and Nibbler-NG remembers your choice.

   ![Play > Mate puzzles, with Mate in 2 ticked](files/misc/screenshots/en/menu-mate-puzzles.png)

3. **New puzzle.** Play > Mate puzzles > New puzzle loads a random puzzle of that level. The board opens just after your opponent's last move, seen from your side, and it is your turn. That move is the first one in the move list. The status bar gives the level and the side to play, for example "Mate in 2, White to play.". Choose New puzzle again to get another one.

   ![A mate in 2: Black to play, after the opponent's last move](files/misc/screenshots/en/mate-puzzle.png)

4. **Find the mate.** Play your moves on the board, as for the puzzle of the day (see "Puzzle of the day"). After a correct move, the status bar says "Correct, keep going." and your opponent replies. After a wrong one, it says "Not the move, try again." and the move is taken back. After the mate, it says "Puzzle solved!". Any move that gives checkmate solves the puzzle, even if it is not the one Lichess expects. As on Lichess, no engine helps you until the end.

   ![The same puzzle, solved in two moves](files/misc/screenshots/en/mate-puzzle-solved.png)

Good to know:

* **Mystery level.** Nibbler-NG first draws one of the five levels, all equally likely, and the status bar says "Mate in ?". At the end, you find out how long the mate was: "Puzzle solved! It was a mate in 3.", or "It was a mate in 3." if you show the solution. With Mate in 5 or more, the length of the mate is also given at the end.
* **Giving up.** Play > Mate puzzles > Show the solution works like Lichess > Puzzle of the day > Show the solution: the solution is added from the position of the puzzle, and the Right arrow key plays it move by move. Either entry works for both kinds of puzzles.
* **The puzzle on Lichess.** Once you have solved the puzzle or shown its solution, Play > Mate puzzles > See the puzzle on Lichess opens its Lichess page in your browser. Until then, the entry is greyed out. It works for the puzzle of the day too.
* **The game.** A puzzle replaces the open game, without confirmation unless you are playing against an engine. File > Save this game... writes into the PGN the Lichess ID of the puzzle, its level and its Lichess rating (the last two only at the end for the mystery level). Once the puzzle is over, it is an ordinary game: you can analyse it, or save it.
* **No history.** Nibbler-NG keeps neither a history nor a score of your puzzles: no file is written while you play them.
* **A new version of Nibbler-NG.** Each release comes with the Lichess puzzle database as it was at the time. The puzzles you have installed keep working after an update. To get the new puzzles, install the database again: the box says which database you have.
* **More details** on the database, the download and its checks, and how the puzzles are picked: see [Mate puzzles](TECHNICAL.md#mate-puzzles) in TECHNICAL.md.

### AI game analysis

Play > AI game analysis... turns a finished game into a prompt for an AI chat, such as Claude, ChatGPT, Copilot, Gemini or Vibe (formerly Le Chat). The prompt asks the AI to act as a chess coach, then gives the game in PGN and the engine's figures for each move. Nibbler-NG copies the prompt to the clipboard, and you paste it into the AI of your choice. Nibbler-NG itself sends nothing to any AI.

1. **A finished game.** The game must end in checkmate, a draw or your resignation (Play > Resign), or have a result: that of its PGN, as for a game from Lichess, or the one that you give it in File > Game information... It must also start from the usual position: a game that starts from any other position (a FEN, a puzzle, Chess960) is refused. If your game does not qualify, a message says why.
2. **The box.** It lets you set, in English like the other boxes:
   * your name and your approximate Elo, both optional. Your Lichess name is the best choice: with a Lichess API token, the field already contains the name of your account, unless you saved another.
   * your colour: White, Black, or Neither if you want comments on both sides. It is already selected after a game started with Play > Play against an engine..., and also when one of the players of the game has the saved name.
   * whether Nibbler-NG remembers your name and Elo on this computer, Yes by default. With No, it forgets them.
   * the language of the answer, that of the menus by default, and whether the AI addresses you informally (tu, du) or formally (vous, Sie).
   * a question of your own, optional, which the AI answers at the end.
   * whether the running engine evaluates the whole game first, and its limit for each position: 1,000,000 nodes by default, or a number of seconds. For an engine limited by time, such as Arasan, the box proposes seconds.
3. **The evaluation.** To evaluate the whole game (Yes), Nibbler-NG goes back to its start and evaluates each position, as Analysis > Auto-evaluate line does. Stockfish and similar engines then search a single line (MultiPV 1), which is faster, and your MultiPV is restored afterwards. Lc0 and the engines of its family are not accepted here, because they are too slow without a GPU: load Stockfish first, or answer No. Analysis > Halt, moving through the game, or playing a move on the board stops the evaluation, and nothing is copied. With No, the prompt uses the evaluations already available, those of an earlier analysis or the `[%eval]` of a PGN. A move is then judged only if the positions before and after it are both evaluated: the other moves are marked `not judged`, and the AI is told that they may hide errors. If there are no evaluations at all, the AI gets the game without any figure, and judges it on its own. After a game started with Play > Play against an engine..., the engine has only searched on its own turns, so none of your moves is judged: answer Yes, unless Play > Show evaluation during the game was ticked.
4. **The prompt.** A final box says that the prompt is in the clipboard, and gives the number of moves evaluated, the number of your moves judged if some were not, and the list of your weak moves. Click Copy again to copy the prompt once more.

Good to know:

* **What the prompt contains.** For each move: its evaluation, and whether it was in the opening book, if one is loaded. For each inaccuracy, mistake or blunder: what it cost, whether the reply punished it, the engine's better line, and the position (FEN) before the move. For the whole game: when each side castled, when the queens left the board, when the endgame began, and from which move the winner kept a decisive advantage. The more facts the AI gets, the less it makes up.
* **The name of the opening.** With a Lichess API token, Nibbler-NG asks the Lichess opening explorer for it, even if you answered No. It sends the first moves of the game, 20 at most. If Lichess does not give the name, the final box says why. In that case, as without a token, the AI is told to describe the first moves rather than invent a name. A game from Lichess has its opening in its PGN already, unless you change its moves.
* **No clock.** A game of Play > Play against an engine... has no clock, and the prompt says so. For a game from Lichess, the time control is given, but not the clock times.
* **An AI can still be wrong.** Check what it says against the board. The prompt asks it to use only the engine's figures and to check the PGN it writes, but some AIs follow these instructions better than others.
* **More details** on the figures, the thresholds and what is requested from Lichess: see [AI game analysis](TECHNICAL.md#ai-game-analysis) in TECHNICAL.md.

### Pieces and boards

Besides its own pieces and its grey board, Nibbler-NG comes with 16 piece sets and 24 boards from Lichess, listed in Display > Pieces and Display > Background.

* **Pieces.** Display > Pieces lists the 16 sets under the names their authors gave them, the same in every language: Cburnett, Celtic, Chessnut, Fantasy, Firi, Kiwen-suwi, Letter, Merida, Mpchess, Papercut, Pirouetti, Pixel, Rhosgfx, Shapes, Spatial and Totoy. Default brings back the pieces of Nibbler-NG.
* **Boards.** Display > Background offers five two-colour boards (Brown, Blue, Green, Purple and Khaki), then 19 image boards: wood, maple, marble, metal, leather, canvas and others. Default brings back the grey board.
* **One click is enough.** The pieces or the board change at once, the menu entry is ticked, and Nibbler-NG remembers your choice.

  ![Display > Pieces, with Cburnett ticked, on the Wood 4 board](files/misc/screenshots/en/menu-pieces.png)

* **Your own pieces and images.** Display > Pieces > Choose pieces folder... takes a folder of your own, with SVG or PNG files. Name them like `Q.png` for a white queen and `_Q.png` for a black one, or as Lichess does, `wQ.svg` and `bQ.svg`: a Lichess piece set works as is. Display > Background > Choose background image... takes an image of the whole board. No menu entry is then ticked. Choosing a set or a board in the menu, or Default, replaces yours.
* **A new installation.** Nibbler-NG remembers the name of the set and of the board, not where their files are, so it finds them again in the folder of a new installation.
* **Licences.** The sets and the boards are all under free licences, chosen by their authors. [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included) in TECHNICAL.md lists these licences, and says how to check the files.

### Tips

* To see where a line of the infobox leads, tick Display > Draw PV on mouseover (Ctrl/Cmd+D) and hover over that line: the board shows its last position. To see its moves played one by one, choose Display > Draw PV method > Animate. The position being analysed does not change: a change would make the engine lose part of what it has computed. You may want to halt the engine while you look, so that the lines do not change under your cursor.

## To download yourself

Nibbler-NG comes with everything it needs to analyse and to play, apart from the engines on macOS. The following also work with it, but you download them yourself.

Other engines, networks for Lc0 and Syzygy tablebases: see [To download yourself](ENGINES.md#to-download-yourself) in ENGINES.md.

### Other opening books

Play > Use Polyglot book... loads any book in the Polyglot format (`.bin`), such as the one in the free [Perfect 2023 books](https://sites.google.com/site/computerschess/perfect-2023-books) package. Play > Use PGN book... builds a book from a PGN file of up to about 20 MB (Dev > Hacks and kludges > Accept any file size lifts the limit). For a larger collection, build a Polyglot book with `polyglot`, available as a package in Debian and Ubuntu: `polyglot make-book -pgn games.pgn -bin book.bin -max-ply 20`. The [Lichess Elite Database](https://database.nikonoel.fr/), for instance, gathers games by the strongest Lichess players, month by month.

## Optional features

Each one is a menu checkbox: you can switch it on or off at any time, and your choice is kept.

| Feature | Where to switch it on or off | By default |
| --- | --- | --- |
| Evaluation bar | Display > Evaluation bar | on |
| Board coordinates | Display > Coordinates | on |
| Evaluation during a game against an engine | Play > Show evaluation during the game | off |
| Evaluations kept in the PGN (`[%eval]`), read back on load | File > PGN saved statistics > Evaluation | on |
| Opening and ECO code in the PGN | File > PGN saved statistics > Opening and ECO code | off |
| Check for a new version | File > Check for a new version at startup | on |
| Opening book reloaded at startup | Play > Reload book at startup | off, unless you accept the included book on first launch |

### Evaluation bar

A vertical bar on the left of the board shows the evaluation of the current position. The bar shows the same value as the graph: it moves while the engine searches, and also shows the evaluations read from a PGN file. White's share fills the bar from the bottom, or from the top when the board is flipped. A position with no evaluation yet shows grey stripes. The width of the bar follows the size of the squares.

### Board coordinates

Letters run along the bottom edge and numbers up the left edge, in the corners of the squares: 16 discreet labels, coloured to stay readable on light and dark squares. They follow the board when it is flipped, and they are drawn above the pieces and the highlights, so they look the same whoever is to move. They never get in the way of dragging a piece.

### Evaluation during a game against an engine

A game of Play > Play against an engine... normally hides every evaluation. If you want to know who stands better while you play, tick Play > Show evaluation during the game, before the game or at any time during it. Stockfish then follows the game beside your opponent, at full strength, 0.3 seconds per position. It never plays a move. The evaluation bar and the graph show what it finds, and the infobox gives:

* **The evaluation**, in pawns, from White's point of view: `+0.35` is slightly better for White, `-2.10` clearly better for Black. `#+3` means that White mates in 3 moves, and `#-3` that Black does.
* **The end of the opening book**, if one is loaded: the first move that the book does not have.
* **The weak moves of both sides**, the last one first, for example `14. Rxd5: blunder (+0.10 to -3.20)`. They are, from the lightest to the heaviest, an inaccuracy, a mistake or a blunder, by the same scale as in the AI game analysis.

![A game against Stockfish with its evaluation shown: the bar, the graph, and the weak moves of both sides](files/misc/screenshots/en/play-evaluation.png)

The arrows and the lines of the engines stay hidden. After the game, these evaluations stay on the graph, go into the PGN that you save, and Play > AI game analysis... can use them without a new search. Stockfish takes about 250 MB of memory, and stops with the game. If Nibbler-NG cannot find it, the infobox says so, and the game goes on. Details: [Play against an engine](TECHNICAL.md#play-against-an-engine).

### Evaluations kept in the PGN (`[%eval]`)

The entry File > PGN saved statistics > Evaluation, ticked by default, keeps the evaluation of each saved move in the PGN file, as a `[%eval]` comment like those that Lichess writes in its exports. When you open the file again, the evaluations reappear on the graph and the evaluation bar, even without an engine. As soon as the engine analyses a position again, its own evaluation takes over. When this entry is unticked, Nibbler-NG writes no `[%eval]` comment and ignores those of the files it opens. The entries above it, such as EV and Centipawns, write the statistics of the engine as text, which Nibbler-NG does not read back. Details: [Evaluations in the PGN](TECHNICAL.md#evaluations-in-the-pgn).

![The graph filled from a PGN file, with the engine halted](files/misc/screenshots/en/pgn-eval.png)

*The engine is halted: the graph comes from the `[%eval]` comments of the file, which Stockfish 19 wrote with Analysis > Auto-evaluate line.*

### Opening and ECO code in the PGN

When File > PGN saved statistics > Opening and ECO code is ticked, a game that you save also gets the name of its opening and its ECO code, for example `[ECO "C55"]` and `[Opening "Italian Game: Two Knights Defense"]`. The names are those of Lichess, in English. They come with Nibbler-NG, which asks nothing from the Internet for this. For one game alone, you can do without this entry: File > Game information... shows the opening found from the moves, and Apply adds it to the PGN. If the PGN that you opened already names its opening, that name stays, unless you change the moves. Details: [The tags of a saved game](TECHNICAL.md#the-tags-of-a-saved-game).

### Opening book reloaded at startup

Nibbler-NG forgets the opening book every time it closes. With this option, the book in use when you closed Nibbler-NG, Polyglot or PGN, is loaded again at startup. If you accept the included book on first launch, this option is switched on with it. Each load is recorded in the log. If the file has been moved or deleted, Nibbler-NG says so there in red and stops trying.

![Log messages when the included book is reloaded, and when a book file is missing](files/misc/screenshots/book-reload.png)

### Check for a new version

At startup, Nibbler-NG asks GitHub which release of Nibbler-NG is the latest. If it is newer than yours, a box says so and offers two buttons: Open the download page, which opens the page of that release in your browser, and Later. Nothing is downloaded or installed. Without an Internet connection, or if GitHub does not answer, nothing is shown. To switch this check off, untick File > Check for a new version at startup. Details: [Check for a new version](TECHNICAL.md#check-for-a-new-version).

![The box that says that a new version is out](files/misc/screenshots/new-version.png)

*For this screenshot, Nibbler-NG 4.2.0 was told that version 4.3.0 was out.*

## Lichess

The Lichess menu, between Play and Dev, gathers everything that uses Lichess, except Mate puzzles and AI game analysis..., which are in the Play menu. Nibbler-NG uses Lichess in ten places.

| Feature | Where | Lichess API token | Contacts Lichess |
| --- | --- | --- | --- |
| Load my Lichess games | Lichess > Load my Lichess games > All, Rated, Wins, Losses, Draws, Bookmarked, Imported, Studies, Puzzles | required, with one permission for Studies and another for Puzzles | when you run the command |
| Load Lichess game from clipboard | Lichess > Load Lichess game from clipboard | not needed | when you run the command |
| Import this game to Lichess | Lichess > Import this game to Lichess... | sent if you have one: when the box opens, to get the name of your account, then with the game, unless you send it without your account | when the box opens, if you have a token or if the game comes from Lichess, then when you send the game |
| Send this game to a private study | Lichess > Send this game to a private study... | required, with two permissions | when the box opens, then when you send the game |
| Puzzle of the day | Lichess > Puzzle of the day > Load the puzzle of the day, Show the solution | not needed | when you load the puzzle |
| Mate puzzles (see "Mate puzzles") | Play > Mate puzzles | not needed | never: the puzzles come from the GitHub release of Nibbler-NG, and your browser opens the page of a puzzle (See the puzzle on Lichess) |
| AI game analysis (see "AI game analysis") | Play > AI game analysis... | sent if you have one | only with a token, for your account name and the name of the opening |
| Opening explorer | Lichess > Results (masters), Results (players) | required | once either entry is ticked, at startup and at every new position, except during a game against an engine or a puzzle, until the database runs out of games or Lichess refuses the token |
| Lichess frequency arrows | Lichess > Lichess frequency arrows (Ctrl/Cmd+E) | none of its own | no request of its own: it draws the results of the explorer |
| Revoke the token | Lichess > Revoke the token on Lichess | the token itself, to revoke it | when you run the command |

These features share one setting, the Lichess API token. To create it, run Lichess > Create or set the API token..., or see [Your Lichess API token](#your-lichess-api-token-optional), in "Installation". To remove it from this computer only, run Lichess > Delete the token from this computer: Lichess still accepts it until you delete it there. To remove it from both, run Lichess > Revoke the token on Lichess. Both ask for confirmation, and are greyed out while no token is set. What each feature sends to Lichess, and the error messages, are described in [TECHNICAL.md](TECHNICAL.md#lichess).

### Load my Lichess games

Lichess > Load my Lichess games is a submenu with nine entries: the seven types of games shown in the tabs of a Lichess profile (All, Rated, Wins, Losses, Draws, Bookmarked and Imported), then Studies and Puzzles. All of them need the token: without one, Nibbler-NG says so and sends nothing.

1. For games and puzzles, Nibbler-NG asks how many to load. The box suggests 100: type any whole number, 1 or more, then click Load or press Enter. Anything else is refused, and the box says so in red. Cancel closes the box and sends nothing. For Studies, there is no box: you get the chapters of all your studies.
2. Nibbler-NG asks Lichess who the token belongs to, then requests the games, the chapters or the puzzles of that account.
3. It shows them in a list, each line starting with a date, in the time zone of your computer. Click a line to load it. Until the list arrives, the status bar says "Loading games from Lichess..." (or studies, or puzzles).

![The list of the games of a Lichess account](files/misc/screenshots/en/lichess-games.png)

*The account "Nibbler Fan" was made up for this screenshot: its games are famous games, played from 1851 to 1925.*

What you get:

* **Games**: at most as many as you asked for, most recent first, without the clock times or the Lichess analysis. Only standard chess, at the usual time controls, and Chess960 are kept. A game in progress is left out, since Lichess forbids outside help during a game.
* **Studies**: every standard chess or Chess960 chapter of your studies, public, unlisted or private, with its variations. The list shows the study and the chapter. A chapter analysed by the Lichess computer comes with its evaluations, which appear on the graph if the `[%eval]` option is on.
* **Puzzles**: the last puzzles you played, most recent first. Each one opens at the position where you had to play, with the solution as its main line, and the list shows its ID, its rating, and whether you solved it (solved) or not (failed).
* **The game you have open is not touched** until you click a line in the list. The list of a PGN file opened earlier, however, is replaced as soon as the new list appears. If the new list has only one line, that game is loaded at once and replaces the open one, without confirmation.

What each entry requests from Lichess, its filters and how fast Lichess sends the games are described in [Load my Lichess games](TECHNICAL.md#load-my-lichess-games).

### Load Lichess game from clipboard

Copy the address of a Lichess game, or its ID (8 letters or digits), then run Lichess > Load Lichess game from clipboard. The game is loaded at once, with no list, at its first position. It replaces the open game, without confirmation unless you are playing against an engine, and the engine is halted. The token is never sent, and a game that is still being played is refused. For the accepted addresses, see [Load Lichess game from clipboard](TECHNICAL.md#load-lichess-game-from-clipboard).

### Import this game to Lichess

Lichess > Import this game to Lichess... gives the open game its own page on Lichess, whose address you can then share. It can be a game that you have just played against an engine, or one opened from a PGN file, as long as it has at least one move. You can use it with or without a Lichess API token.

![The box that shows everything that will be sent to Lichess](files/misc/screenshots/en/lichess-import.png)

1. **Check what will be sent.** The box shows the names and the Elo of the players, the event, the round, the site, the date and the result. Correct them as you like, or empty a field. How the game ended, if it is known, and the moves of the main line are sent with them, without comments, variations or evaluations.
2. **Choose the account.** With a token, the game goes to your Lichess account: its page names that account, and you alone can then delete it, from that page. To send it without your account, click "without an account": nobody will ever be able to delete it, not even you.
3. **Click Make this game public on Lichess.** The game is not sent before this click. Its page then opens in your browser, and the game does not change in Nibbler-NG.

Good to know:

* **The page is public.** Anyone can open it. To keep a game private, [send it to a private study](#send-this-game-to-a-private-study) instead.
* **A game from Lichess is not sent again.** The box gives you its page. If you change its moves, it becomes a new game. The names of its players are then left out, since they did not play these moves.
* **A private study stays private.** For a chapter of a study too, the box gives you its page and sends nothing. Nor does it send a game of a Lichess broadcast, which may be private as well. If you change the moves, you get a new game, without the name of the study or broadcast.
* **A puzzle is not a game.** A Lichess puzzle is never imported: the box gives you its page.

What is sent, and what Lichess does with it, are described in [Import this game to Lichess](TECHNICAL.md#import-this-game-to-lichess).

### Send this game to a private study

Lichess > Send this game to a private study... copies the open game to Lichess, but keeps it private: it becomes a chapter of a private study, which only you and the people you invite there can open. The game needs at least one move, and the command needs a Lichess API token that allows changing your studies. If yours does not, Nibbler-NG gives you the link to create one that does.

![The box that sends the open game to a private study](files/misc/screenshots/en/lichess-study.png)

1. **Choose the study.** Nibbler-NG can create a new one for you, or add the game to one of yours. A study holds 64 chapters at most. The next time, the box suggests the last study that you used.
2. **Name the chapter.** The box suggests the names of the players.
3. **Click Send to this study.** The game is not sent before this click. The chapter then opens in your browser, as long as it is signed in to your Lichess account, and the game does not change in Nibbler-NG.

Good to know:

* **Your variations go with the game.** So do the engine statistics that are ticked in File > PGN saved statistics (some are by default). They become comments, except Evaluation, which Lichess does not read in a study. The comments of a PGN file that you opened are not sent: Nibbler-NG does not keep them.
* **Only a private study is accepted.** A new study is created private. If you choose one of yours, Nibbler-NG first checks with Lichess that it is private. If it is not, the game is not sent, and the box says so.
* **The study is yours.** On Lichess, you can share it, change it or delete it whenever you like.
* **Protect this token.** It also allows changing and deleting all your studies.

What is sent, and what Lichess does with it, are described in [Send this game to a private study](TECHNICAL.md#send-this-game-to-a-private-study).

### Puzzle of the day

Lichess > Puzzle of the day > Load the puzzle of the day needs no token. You get the game that the puzzle comes from, with its players, up to the position of the puzzle, where the board opens. This game replaces the open one, without confirmation unless you are playing against an engine, and the engine is halted. The solution stays hidden: neither the move list nor the arrow keys give it away.

![A Lichess puzzle of the day, at the position where you have to play](files/misc/screenshots/en/puzzle.png)

The highlighted move is your opponent's, and it is your turn. The board does not turn by itself: if you play Black, Display > Flip board (Ctrl/Cmd+F) puts your side at the bottom. Play your moves on the board, as on Lichess. After a correct move, the status bar says "Correct, keep going." in green, and Nibbler-NG plays the reply half a second later. After a wrong move, it says "Not the move, try again." in red, and the move is taken back half a second later, but it stays in the move list. After the last move of the solution, or any move that gives checkmate, it says "Puzzle solved!". As on Lichess, no engine helps you until the puzzle is over. Analysis > Go and the other commands that start the engine are refused, with "Solve the puzzle first, or show its solution." in yellow. The infobox stays empty: the list of the legal moves would give away the one that mates. The opening explorer sends no request and shows nothing. Once the puzzle is solved, or its solution shown, the engine is available again and your moves are no longer judged.

![The same puzzle after a correct move and the reply](files/misc/screenshots/en/puzzle-correct.png)

To give up, run Lichess > Puzzle of the day > Show the solution. The solution is added from the position of the puzzle, as the main line, and the board goes back there: the Right arrow key then plays it move by move. Your attempts stay in the move list, as variations, and the correct moves you had already found are kept. The solution is already on your computer: showing it does not ask Lichess for it. Once the puzzle is over, Play > Mate puzzles > See the puzzle on Lichess opens its Lichess page in your browser. Details: [Puzzle of the day](TECHNICAL.md#puzzle-of-the-day).

### Opening explorer and frequency arrows

Lichess > Results (masters) and Lichess > Results (players) switch on the Lichess opening explorer, for master games or for rated games by all Lichess players. Both need a Lichess API token: without one, Nibbler-NG says so and ticks nothing. Removing the token also switches the explorer off. Only one of the two entries can be ticked at a time, and clicking it again switches the explorer off, its default state. With the explorer on, the statistics of the most played moves in the infobox end with figures such as `API win: 54.2% freq: 31% [12.3k]`: the score of the move (wins plus half the draws), how often it is played, and the number of games. The other moves show `API: ?`. Lichess > Lichess frequency arrows (Ctrl/Cmd+E) draws these frequencies as arrows instead of the engine's. Along a line of moves, Nibbler-NG stops asking Lichess once the database has had no move for three positions, whether at move 5 or at move 40. If you go back up the line, it asks again. If Lichess refuses your token, the status bar says so in red, and Nibbler-NG stops until you set another token or tick an entry again. Details: [Opening explorer](TECHNICAL.md#opening-explorer).

![The results of master games after 1. e4, as figures in the infobox and as arrows](files/misc/screenshots/en/online-api.png)

*Results (masters) after 1. e4, with Lichess > Lichess frequency arrows switched on.*

## Safe defaults

The two settings below are not features to switch on: a new installation, or a new engine, starts with them. The values you already have are not changed.

**A new engine does not start an endless search.** A new engine starts with a limit of 1 node (a single position), so that its first search stops at once instead of using the processor until you halt it. Nibbler-NG asks for the limit as soon as you add the engine (Engine > Choose engine...) and, on first launch, for each of its engines (see [Engines included](ENGINES.md#engines-included) in ENGINES.md). Click a value, type another one, or click Unlimited for a search that never stops by itself. Your choice is saved at once. If you close the box without choosing (Escape), the limit stays at 1. You can change it at any time in Engine > Limit - normal, where Other value... opens the same box again. An engine already listed in `engines.json` keeps its limit.

**Hardware acceleration of the interface is off on a new installation**, so that Nibbler-NG runs on modest machines out of the box. It only affects how the window is drawn, not the engines. To switch it on, untick Dev > Disable hardware acceleration for GUI and restart Nibbler-NG.

## Engines

The Windows archive contains Lc0 and Stockfish, and the Linux archive contains Stockfish. On Linux, `install_linux.sh` can also build Lc0 on your computer, if you want it. On macOS, Nibbler-NG uses Lc0 and Stockfish from Homebrew. On Windows and Linux, Engine > Install the extra engines... adds four engines to play against, at the Elo you choose. On macOS, Homebrew has one of them, Fairy-Stockfish, which Nibbler-NG finds too. And with the nine Maia networks included in Nibbler-NG, Lc0 plays like Lichess players rated 1100 to 1900. What each engine is, how to install it and set it up, what you can add, and where to learn more about Lc0 and Stockfish: [ENGINES.md](ENGINES.md).

![Engine > Choose known engine..., with six engines](files/misc/screenshots/en/known-engines.png)

*On Linux: the included Stockfish, Lc0 built by `install_lc0.sh`, and the four extra engines.*

## Opening book included

Nibbler-NG comes with the opening book of [GNU Chess](https://www.gnu.org/software/chess/), a Polyglot book in the public domain. On first launch, after the node limits of the engines, a box offers it. Click Use this book to load it at once and to switch on Play > Reload book at startup, which loads it every time Nibbler-NG starts. With No book, or Escape, it is not loaded.

* **What it is for.** The book is used when the engine plays, with Play > Play against an engine..., Play > Play this colour (F9) or Play > Start self-play (F11). As long as the position is in the book, and up to Play > Book depth limit (10 moves by default), the engine plays one of the book moves, drawn at random according to their weights. It then searches as usual. Display > Book frequency arrows draws the moves of the book instead of those of the engine. The analysis does not use the book.
* **What it contains.** 149,694 positions and 180,358 moves, from 145,716 master games. In the starting position, 1. e4 and 1. d4 come first, then 1. Nf3 and 1. c4.

  ![The moves of the book in the starting position, drawn by Display > Book frequency arrows](files/misc/screenshots/en/book-arrows.png)

* **Later.** Play > Use the bundled book loads it at any time, and a second click on that entry, or Play > Unload book / abort load, unloads it. Play > Reload book at startup decides whether the book in use is loaded again the next time Nibbler-NG starts. A book loaded with Play > Use Polyglot book... or Play > Use PGN book... takes its place.
* **If the box does not appear.** It is only shown on first launch, when Nibbler-NG finds no `config.json` in its settings folder, and not if you closed a node limit box with Escape. Use Play > Use the bundled book instead.
* **A new installation.** Nibbler-NG remembers that you use the included book, not where its file is, so it finds it again in the folder of a new installation.
* **More details** on the file, its provenance and how to check it: see [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md.

## Credits

Questions, bug reports and suggestions: <github@deuza.net>.

Nibbler-NG started as a fork of [Nibbler](https://github.com/rooklift/nibbler), created by rooklift, and shares its GPL-3.0 licence. Nibbler-NG is developed by DeuZa.

The engines that come with Nibbler-NG are the work of their own projects, under their own licences (see [Engines included](ENGINES.md#engines-included)): Lc0 by the Leela Chess Zero project, Stockfish by the Stockfish developers.

The opening book that comes with Nibbler-NG is the GNU Chess book, compiled by Stuart Cracraft and Simon Waters, in the public domain (see [Opening book included](TECHNICAL.md#opening-book-included)).

The Maia networks that come with Nibbler-NG are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, under the GPL-3.0 licence (see [Maia networks included](ENGINES.md#maia-networks-included)).

The mate puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), under the Creative Commons CC0 licence (see "Mate puzzles"). The names of the openings also come from Lichess, from its [list of openings](https://github.com/lichess-org/chess-openings), in the public domain (see "Opening and ECO code in the PGN").

The design of the default pieces is that of Merida, a set by Armando Hernandez Marroquin, also available on Lichess ([lichess.org](https://lichess.org)). The 16 piece sets and the 24 boards of Display > Pieces and Display > Background come from Lichess, each under the licence of its authors (see [Pieces and boards included](TECHNICAL.md#pieces-and-boards-included)). The icon, a Bengal cat nibbling a pawn, was drawn for Nibbler-NG.

The screenshots were taken on Linux, with Nibbler-NG 4.7.0, Lc0 0.32.1 with its network 791556, and Stockfish 19. They show the Opera Game (Paul Morphy against the Duke of Brunswick and Count Isouard, Paris 1858), other famous games played from 1851 to 1925, a Lichess puzzle of the day, and a mate puzzle from the Lichess puzzle database.

<p align="center">With ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>

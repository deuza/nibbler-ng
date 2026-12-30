# Nibbler-NG: technical details

**English** | [Français](TECHNICAL.fr.md)

This document supplements the [README](README.md) of Nibbler-NG with technical details. It says where the settings are kept and how to copy those of Nibbler, which Electron Nibbler-NG is built with, and what leaves your machine. It details the Lichess commands and their error messages, and the check for a new version. For games, it covers the evaluations kept in the PGN, the Site of a game, the fixes to the PGN export, playing against an engine and the mate puzzles. It explains how Nibbler-NG finds the included engines and installs the extra engines, and describes the included opening book, the included pieces and boards, the installation scripts and the shortcuts on Windows. Lastly, it shows how to verify a release or build one, how to run Nibbler-NG from the sources and test a change, and how the website is made. The engines themselves, and how to set one up, are described in [ENGINES.md](ENGINES.md). Menu names are those of the English menus.

## Contents

* [Settings files](#settings-files)
  * [Keeping the settings of Nibbler](#keeping-the-settings-of-nibbler)
* [A current Electron](#a-current-electron)
* [What leaves your machine](#what-leaves-your-machine)
* [Lichess](#lichess)
  * [The Lichess API token](#the-lichess-api-token)
  * [Load my Lichess games](#load-my-lichess-games)
  * [Load Lichess game from clipboard](#load-lichess-game-from-clipboard)
  * [Puzzle of the day](#puzzle-of-the-day)
  * [Opening explorer](#opening-explorer)
  * [Error messages](#error-messages)
* [Check for a new version](#check-for-a-new-version)
* [Evaluations in the PGN](#evaluations-in-the-pgn)
* [The Site of a game](#the-site-of-a-game)
* [PGN export fixes](#pgn-export-fixes)
* [PGN reading fixes](#pgn-reading-fixes)
* [Play against an engine](#play-against-an-engine)
* [Engines included](#engines-included)
* [Extra engines](#extra-engines)
* [Mate puzzles](#mate-puzzles)
* [AI game analysis](#ai-game-analysis)
* [Opening book included](#opening-book-included)
* [Pieces and boards included](#pieces-and-boards-included)
* [Installation scripts](#installation-scripts)
* [Shortcuts on Windows](#shortcuts-on-windows)
* [The icon](#the-icon)
* [Verifying a release](#verifying-a-release)
* [Build it yourself](#build-it-yourself)
  * [1. The tools](#1-the-tools)
  * [2. The sources](#2-the-sources)
  * [3. The engines](#3-the-engines)
  * [4. The file of Lichess](#4-the-file-of-lichess)
  * [5. The build](#5-the-build)
  * [6. The comparison](#6-the-comparison)
* [Running from the sources](#running-from-the-sources)
* [Testing a change](#testing-a-change)
* [The website](#the-website)

## Settings files

Nibbler-NG keeps its settings in a folder of its own, named after the application (the `productName` of `files/src/package.json`), in the place where Electron keeps application data on each system:

| System | Folder |
| --- | --- |
| Windows | `%APPDATA%\Nibbler-NG` |
| Linux | `~/.config/Nibbler-NG`, or `$XDG_CONFIG_HOME/Nibbler-NG` if `XDG_CONFIG_HOME` is set |
| macOS | `~/Library/Application Support/Nibbler-NG` |

Dev > Show config.json and Dev > Show engines.json open this folder in the file manager. It holds:

* `config.json`: the settings of the menus and of the window, including the Lichess API token. Its `path` key holds the engine in use, which Nibbler-NG launches the next time it starts. Nibbler-NG saves this file when it closes, and sometimes earlier. Each save rewrites the whole file, with all its keys, and gives a missing key its default value. Edit it only while Nibbler-NG is closed: otherwise Nibbler-NG overwrites your changes.
* `engines.json`: one entry per engine, under the path of its executable: its arguments, its UCI options and its node limits. Dev > Reload engines.json (and restart engine) reads it again. Any UCI option that the Engine menu does not offer goes in the `options` of the engine's entry. Nibbler-NG sends the options listed there when it starts the engine.
* `scripts`: the scripts listed in Engine > Custom scripts, raw UCI commands to send to the engine (see Engine > Custom scripts > How to add scripts).
* `engines`: the extra engines, once Engine > Install the extra engines... has installed them, with `installed.json`, which says which archive they came from (see [Extra engines](#extra-engines)). A folder `engines.download` exists next to it only during an installation.
* `puzzles`: the mate puzzles, once Play > Mate puzzles > Install the puzzle database... has installed them: `mate1.csv` to `mate5.csv`, `README.txt`, and `installed.json`, which says which package they came from (see [Mate puzzles](#mate-puzzles)). A folder `puzzles.download` exists next to it only during an installation.
* `lc0`: on Linux, Lc0 as built by `install_lc0.sh`, with its network and its licence (see [Installation scripts](#installation-scripts)).
* The other files and folders, such as caches, belong to Chromium, the browser engine of Electron. They hold no settings of Nibbler-NG.

**A new engine**, its limits and its MultiPV, and the `lc0.config` file that Lc0 reads: see [Setting up an engine](ENGINES.md#setting-up-an-engine) in ENGINES.md.

**A file that cannot be read.** If `config.json` or `engines.json` is not valid JSON, Nibbler-NG first repairs three common mistakes: an empty file, typographic quotes, and single backslashes, as in a Windows path typed by hand. If the file still cannot be read, Nibbler-NG shows `While loading config.json: ...` (or `engines.json`) in blue and starts with the default settings. It does not save that file, so that none of your settings are overwritten: close Nibbler-NG and fix the file. `engines.json` can also be fixed while Nibbler-NG runs, then read again with Dev > Reload engines.json (and restart engine). A file saved with a byte order mark (BOM), which some Windows tools add, cannot be read.

Both JSON files have the same format as in the official Nibbler, so you can copy those of Nibbler as they are (see [Keeping the settings of Nibbler](#keeping-the-settings-of-nibbler)). A key that the official Nibbler does not know is missing from its files, and takes its default value. These are the settings that Nibbler-NG adds, or whose default it changes:

| Setting | Where | `config.json` key | Default |
| --- | --- | --- | --- |
| Evaluation bar | Display > Evaluation bar | `eval_bar` | `true` |
| Board coordinates | Display > Coordinates | `coordinates` | `true` |
| Included piece set, by its Lichess name | Display > Pieces | `piece_set` | `""` (the default pieces) |
| Included board, by its Lichess name | Display > Background | `board_theme` | `""` (the default board) |
| `[%eval]` in saved PGN, read back on load | File > PGN saved statistics > Evaluation | `pgn_eval_command` | `true` |
| Check for a new version | File > Check for a new version at startup | `check_new_version` | `true` |
| Shortcuts in the Start menu and on the desktop (Windows): `"yes"` once made, `"no"` once declined | the box of the shortcuts, File > Add to Start menu and desktop | `windows_shortcuts` | `""` (never offered) |
| Opening book reloaded at startup | Play > Reload book at startup | `book_reload_at_startup` | `false` |
| Last Elo typed for a game against an engine or against Maia | the box of Play > Play against an engine... | `play_elo` | `1500` |
| Last Skill Level typed, for an engine that has no Elo setting | the box of Play > Play against an engine... | `play_skill` | `null` (the middle of the scale of the engine) |
| Time per move of the engine at a chosen Elo or Skill Level, in milliseconds | `config.json` only | `play_movetime` | `1000` |
| Shortest and longest wait before a move of the engine appears, in milliseconds | `config.json` only | `play_delay_min`, `play_delay_max` | `500`, `1500` |
| Address of the archive of extra engines, instead of the release's own | `config.json` only | `extra_engines_url` | `""` |
| Level of Play > Mate puzzles: `"1"` to `"5"` (5 or more), or `"mystery"` | Play > Mate puzzles | `mate_puzzles_level` | `"1"` |
| Address of the package of mate puzzles, instead of the release's own | `config.json` only | `mate_puzzles_url` | `""` |
| Name and Elo of the player, kept only if the box is told to remember them | the box of Play > AI game analysis... | `ai_player_name`, `ai_player_elo` | `""`, `""` |
| Whether that box remembers the name and the Elo | the same box | `ai_remember` | `true` |
| Language of the AI's answer (empty: that of the menus) | the same box | `ai_language` | `""` |
| The AI addresses you formally (vous, Sie) rather than informally | the same box | `ai_formal` | `true` |
| The engine evaluates the whole game before the prompt is written | the same box | `ai_analyse` | `true` |
| Limit of that evaluation for each position: unit, nodes, seconds | the same box | `ai_limit_unit`, `ai_limit_nodes`, `ai_limit_seconds` | `"nodes"`, `1000000`, `1` |
| No hardware acceleration for the interface | Dev > Disable hardware acceleration for GUI | `disable_hw_accel` | `true` (official Nibbler: `false`) |

The Lichess API token is kept under `lichess_token` (see [The Lichess API token](#the-lichess-api-token)), and the explorer ticked in the Lichess menu under `looker_api`.

### Keeping the settings of Nibbler

Nibbler-NG starts without the settings of [Nibbler](https://github.com/rooklift/nibbler), because its settings folder has a different name. To keep your Nibbler settings, copy them into the settings folder of Nibbler-NG before the first launch:

| System | Settings of Nibbler | Settings of Nibbler-NG |
| --- | --- | --- |
| Windows | `%APPDATA%\Nibbler` | `%APPDATA%\Nibbler-NG` |
| Linux | `~/.config/Nibbler` | `~/.config/Nibbler-NG` |
| macOS | `~/Library/Application Support/Nibbler` | `~/Library/Application Support/Nibbler-NG` |

Copy `config.json`, `engines.json` and the `scripts` folder: they hold all your settings, and their format has not changed. The other files of the folder belong to the browser engine and are not needed. On Linux, if `XDG_CONFIG_HOME` is set, both folders are in `$XDG_CONFIG_HOME` instead of `~/.config`.

Windows, in PowerShell:

```powershell
New-Item -ItemType Directory "$env:APPDATA\Nibbler-NG"
Copy-Item "$env:APPDATA\Nibbler\config.json", "$env:APPDATA\Nibbler\engines.json" "$env:APPDATA\Nibbler-NG"
Copy-Item -Recurse "$env:APPDATA\Nibbler\scripts" "$env:APPDATA\Nibbler-NG"
```

Linux:

```bash
mkdir -p ~/.config/Nibbler-NG
cp -R ~/.config/Nibbler/config.json ~/.config/Nibbler/engines.json ~/.config/Nibbler/scripts ~/.config/Nibbler-NG/
```

macOS:

```bash
cd ~/Library/Application\ Support
mkdir -p Nibbler-NG
cp -R Nibbler/config.json Nibbler/engines.json Nibbler/scripts Nibbler-NG/
```

Good to know:

* **If Nibbler-NG has already started**, it has created its own files: close it, delete its settings folder, then copy your Nibbler files.
* **Your choices stay yours.** A copied `config.json` keeps its values: if the hardware acceleration of the interface was on in Nibbler, it stays on. The settings that Nibbler does not know take the defaults of Nibbler-NG: the evaluation bar, the coordinates, `[%eval]` and the check for a new version are on.
* **The included opening book** is offered on first launch only, when Nibbler-NG finds no `config.json`. It is therefore not offered with copied settings: to load it, run Play > Use the bundled book (see [Opening book included](#opening-book-included)).
* **Removing Nibbler.** Nibbler-NG never touches the settings of Nibbler, so you can keep both. To remove Nibbler later: on Windows, delete its application folder. On Linux, if you installed it with `install.sh`, run `sudo rm -r /opt/nibbler /usr/local/bin/nibbler /usr/local/share/applications/nibbler.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler.png /usr/local/share/icons/hicolor/scalable/apps/nibbler.svg`. On macOS, delete `~/Applications/Nibbler.app`.

## A current Electron

Nibbler-NG is an Electron application: it runs entirely on the Chromium browser engine and the Node.js runtime that Electron bundles. The Windows and Linux builds of the official Nibbler are still made with Electron 9.4.4 (see `files/scripts/builder.py` upstream). Its macOS install script uses Electron 41.0.3, whose support ended on 24 August 2026.

| | Official Nibbler (Windows, Linux) | Nibbler-NG |
| --- | --- | --- |
| Electron | 9.4.4 | 45.8.2 |
| Chromium | 83.0.4103.122 | 156.0.8078.159 |
| Node.js | 12.14.1 | 24.24.0 |
| Support | [ended on 3 March 2021](https://releases.electronjs.org/release/v9.4.4) | Electron 45 line [supported until 27 April 2027](https://endoflife.date/electron) |

Electron 9 no longer receives any fixes, not even for security. In Nibbler-NG, `builder.py` builds the Windows and Linux versions with Electron 45.8.2. This version of Electron has been tested with Lc0 and Stockfish on Windows 11, on Debian Trixie, and on macOS with Apple Silicon. File > About gives the version of Nibbler-NG and that of the Electron that runs it (`Nibbler-NG <version> in Electron <version>`).

Electron 45 needs a 64-bit system (x64 or arm64). On macOS, it needs version 13 (Ventura) or later, and on Windows, version 10 or later ([platform support of Electron 45](https://github.com/electron/electron/blob/v45.8.2/README.md#platform-support), [Electron and Windows 7/8/8.1](https://electronjs.org/blog/windows-7-to-8-1-deprecation-notice)). The Windows and Linux archives of Nibbler-NG are built for x64 processors only, and Nibbler-NG has not been tested with Electron for arm64 on these two systems.

Nibbler-NG regularly moves to a newer Electron, and each of these updates leads to a new release. A release that only updates Electron or fixes bugs increments the third number of the version (4.0.1, 4.0.2, ...). A release that brings new features increments the second number (4.1.0). The first number changes only if existing settings can no longer be read, or if the minimum system requirements are raised. Version 4.0.0, for instance, renamed the application and, with it, its settings folder (see [Settings files](#settings-files)).

## What leaves your machine

| When | Host | What is sent |
| --- | --- | --- |
| Load my Lichess games, the seven types of games | [`lichess.org`](https://lichess.org) | the token and the type of games. Except for Imported, also the number you asked for and a request for the opening names. Except for Bookmarked and Imported, also your user name and the time controls listed in [Load my Lichess games](#load-my-lichess-games) |
| Load my Lichess games > Studies | [`lichess.org`](https://lichess.org) | the token and your user name |
| Load my Lichess games > Puzzles | [`lichess.org`](https://lichess.org) | the token and the number of puzzles you asked for |
| Load Lichess game from clipboard | [`lichess.org`](https://lichess.org) | the 8-character ID of the game. Never the token, and nothing else from the clipboard |
| Puzzle of the day | [`lichess.org`](https://lichess.org) | nothing of yours: neither the token nor any setting |
| Lichess explorer, once ticked | `explorer.lichess.org` | the position (piece placement, side to move, castling rights and en passant square, without move numbers), and the token if one is saved |
| Revoke the token on Lichess | [`lichess.org`](https://lichess.org) | the token, with `DELETE /api/token`, which revokes it |
| Check for a new version, at startup | `api.github.com` | nothing of yours: neither the token nor any setting |
| Engine > Install the extra engines..., once you click Download and install | `github.com`, which redirects to GitHub's storage host (`release-assets.githubusercontent.com` at the time of writing) | nothing of yours: neither the token nor any setting, and no cookie |
| Play > Mate puzzles > Install the puzzle database..., once you click Download and install | `github.com`, which redirects to GitHub's storage host, as for the extra engines | nothing of yours: neither the token nor any setting, and no cookie |
| Play > AI game analysis..., when the box opens, with a token and no name saved | [`lichess.org`](https://lichess.org) | the token, to get the name of your account |
| Play > AI game analysis..., with a token, for a game whose tags have no opening | `explorer.lichess.org` | the token, and the first positions of the game, one per second and 40 at most, until one that the masters database has no game for |

Every request also carries what any request from a browser carries, such as your IP address and the user agent of Electron, which names Nibbler-NG and its version. The interface can only connect to the two Lichess hosts, lichess.org and explorer.lichess.org (content security policy of the page). The main process of Electron, outside the page, checks for a new version and downloads the extra engines and the mate puzzles. The code of Nibbler-NG opens no other connection. Play > Mate puzzles > See the puzzle on Lichess opens the page of the puzzle in your browser: it is then the browser, not Nibbler-NG, that contacts Lichess. Play > AI game analysis... sends nothing to any AI: its prompt only goes into the clipboard.

## Lichess

The [README](README.md#lichess) describes the eight features of Nibbler-NG that use Lichess, and how to use them. This section gives their technical details and their error messages. For what they send, see [What leaves your machine](#what-leaves-your-machine).

### The Lichess API token

**What it is for.** A personal API token tells Lichess which account a request comes from. Nibbler-NG needs the token to find out whose games, studies and puzzles to load, and also sends it with the requests of the opening explorer and of AI game analysis. The [README](README.md#your-lichess-api-token-optional) gives the links to create it, in "Installation".

**Creating it.** The two links of the README open the Lichess page that creates a token, with the name Nibbler-NG already filled in. The first, `https://lichess.org/account/oauth/token/create?description=Nibbler-NG`, has no permission ticked. The second, which is also the link in the box Lichess > Create or set the API token..., has the two permissions for Studies and Puzzles already ticked (see "Permissions" below). Untick them if you do not use those two entries. Create the token on that page, then copy it immediately: Lichess shows it only once. Paste it into the box Create or set the API token..., then click Save. Emptying the box and clicking Save also removes the token, without confirmation. Nibbler-NG does not test the token when you save it: the first command that uses it tells you if Lichess rejects it.

**Where it is kept.** The token is stored as plain text in `config.json`, in the settings folder of Nibbler-NG (see [Settings files](#settings-files)), like every other setting. It is neither encrypted nor stored in a system keychain. The box where you enter it shows it in plain text, twice (the "Current:" line and the input field), so do not share a screenshot of that box. The token is not written to disk at once. It is written the next time Nibbler-NG saves `config.json`, at the latest when it closes normally: a token you have just entered can be lost if Nibbler-NG crashes before that.

**Protecting it.** Treat it like a password. Nibbler-NG does not restrict the permissions of `config.json`. With the usual umask (022), the file is created with mode 644: the other accounts of a Linux or macOS machine can read it, unless its folder is protected. If other people use the machine, run `chmod 600` on this file. Nibbler-NG rewrites it in place, so its permissions do not change. Do not share `config.json`. If you think the token has leaked, revoke it on the Lichess page where you created it, <https://lichess.org/account/oauth/token>.

**Permissions.** The games and the opening explorer need no permission. Studies needs the permission `study:read` ("Read private studies and broadcasts"), Puzzles the permission `puzzle:read` ("Read puzzle activity"). The link in the box Create or set the API token... opens `https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read`, the Lichess page that creates a token, with the name Nibbler-NG filled in and these two permissions ticked. When the token lacks the required permission, Lichess answers HTTP 403 with `Missing scope`. Nibbler-NG then opens the token box, with that link and an explanation, instead of showing an error message. Lichess cannot add a permission to an existing token. Create a new token with the link in the box, or with the second link of the README, paste it and click Save. Then delete the old token on Lichess.

**Sent only where it is needed.** Nibbler-NG sends the token with all nine entries of Load my Lichess games, with the requests of the opening explorer and of AI game analysis, and with Revoke the token on Lichess. It never sends the token with Load Lichess game from clipboard or Load the puzzle of the day, which do not need it. A token that Lichess rejects (wrong, expired or revoked) makes Load my Lichess games fail, with "Lichess rejected the API token.". Fix it in Create or set the API token..., or delete it.

**Removing it.** Two entries of the Lichess menu remove the token. Both ask for confirmation (`Delete the Lichess API token from this computer?`, `Revoke the Lichess API token on Lichess?`) and are greyed out while no token is set. They write `config.json` at once, which the token box does not do. Delete the token from this computer empties `lichess_token` and sends nothing: Lichess still accepts the token until you delete it on Lichess, on the page of your tokens. Revoke the token on Lichess sends `DELETE https://lichess.org/api/token` with the token. This request revokes the token that it carries (`OAuth.tokenRevoke` in lila, the Lichess repository). If Lichess answers HTTP 204, the token is revoked, and Nibbler-NG empties `lichess_token`. If it answers HTTP 401, Lichess no longer knows the token, and Nibbler-NG empties this key too. If Lichess cannot be reached, or gives any other answer, the token is kept and Nibbler-NG says why, so that you can try again. After a 429, the Lichess commands are also blocked for 60 seconds. Like the other Lichess commands, Revoke the token on Lichess is refused while another one is running. The two entries give their messages in green in the status bar: `The Lichess API token was deleted from this computer.`, `Token revoked on Lichess and deleted from this computer.`, `Token unknown to Lichess: deleted from this computer.`

### Load my Lichess games

| Entry | What Nibbler-NG asks Lichess for | What Nibbler-NG keeps |
| --- | --- | --- |
| All | your latest games | all of them |
| Rated | your latest rated games | all of them |
| Wins | your latest wins (a filter that the Lichess API documentation does not list) | the games whose result is a win for you |
| Losses | your latest losses (the documentation does not list this filter either) | the games whose result is a loss for you |
| Draws | your latest games: Lichess has no filter for draws | the draws only, so fewer games than requested |
| Bookmarked | the games you bookmarked, the most recently bookmarked first | all of them |
| Imported | all the games you imported on Lichess, the most recently imported first: Lichess has no option to limit their number | as many as you asked for |
| Studies | every chapter of all your studies, public, unlisted or private, in the order Lichess gives | all of them |
| Puzzles | your puzzle activity: the puzzles you played, the most recent first | all of them, except a puzzle that Nibbler-NG cannot read |

* **Never more than you ask for.** Neither Nibbler-NG nor Lichess limits the number you can ask for: you can load everything the account holds. Each second, Lichess sends at most 60 of your own games (1,000 games take about 17 seconds), 30 bookmarked games, 20 imported games, 20 chapters of your studies or 20 puzzles. It sends fewer through a VPN or Tor. For Imported, Lichess sends all your imported games, whatever the number requested: 1,000 of them take about 50 seconds. You get fewer than you asked for when the account holds fewer, or when the filters described here leave some out. If there are none at all, Nibbler-NG says "No data found.".
* **Usual time controls and Chess960 only.** Nibbler-NG requests ultraBullet, bullet, blitz, rapid, classical, correspondence and Chess960 games. The other variants (Crazyhouse, Antichess, Atomic, Horde, King of the Hill, Racing Kings, Three-check) are left out, including from your bookmarked and imported games and from the chapters of your studies.
* **No game in progress.** Lichess forbids outside help during a game, so Nibbler-NG leaves out the games that are still being played. This does not apply to a game you imported on Lichess without a result.
* **No clocks and no Lichess analysis for the games.** Nibbler-NG asks for the opening name, but not for the clock times or the Lichess computer evaluations: the games carry no `[%eval]`. To get evaluations, analyse the game in Nibbler-NG and save it. Imported games come as you imported them. The chapters of studies come without clocks. However, a chapter that Lichess has analysed (computer analysis requested in the study) comes with its `[%eval]` comments, which Nibbler-NG reads when File > PGN saved statistics > Evaluation is ticked.
* **The dates in the list.** A game shows when it started, but an imported game shows the date of its PGN, or else when it was imported. A chapter shows when it was created, or the date of the game it holds. A puzzle shows when you played it. Nibbler-NG reads these dates from the `UTCDate` and `UTCTime` tags that Lichess writes, and shows them in the time zone of your computer (`2026-12-05 21:53`). A game without these two tags shows its `Date` tag (`2026-12-05`), and the list of a PGN file opened from your disk shows no dates.
* **Puzzles as PGN.** Each puzzle becomes a game. Its `Event` gives the ID and the rating of the puzzle, then `solved` or `failed`, and its `Site` gives the page of the puzzle on Lichess (`https://lichess.org/training/<id>`). Its `FEN` gives the position where you had to play, the one that Lichess gives, after the move of the opponent. Its moves are the solution.
* **The requests.** Nibbler-NG first asks `https://lichess.org/api/account` who owns the token. For the games, it then requests `/api/games/user/<user name>` with `max`, `opening=true`, `pgnInJson=true` and `perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence,chess960`, plus `rated=true` for Rated, `wonBy` for Wins and `lostBy` for Losses. Bookmarked asks for `/api/games/export/bookmarks`, Imported for `/api/games/export/imports`, Studies for `/api/study/by/<user name>/export.pgn?clocks=false&orientation=false` and Puzzles for `/api/puzzle/activity?max=<n>`. Lichess sends the games and the puzzles as ND-JSON, one object per line, and the imported games and the studies as PGN.
* **The list.** Its title is `Lichess: <user name> (<entry>)`, with the English name of the entry (`Rated`, for instance), whatever the language of the menus. The number typed in the box is not saved: the box offers 100 each time.

### Load Lichess game from clipboard

Accepted:

* `lichess.org/<id>` and `lichess.org/game/<id>`, with or without `https://` or `http://`, `www.`, `/white`, `/black`, a final `/`, a `?...` or `#...` suffix, and surrounding spaces or line breaks
* the ID alone, which is 8 letters or digits

Good to know:

* Whatever follows `?` or `#` is ignored, even a ply number after `#`: the game always opens at its first position.
* In an address, an ID of 12 characters is cut to its first 8. An ID on its own must have exactly 8 characters.
* The domain and the scheme must be in lower case. A sub-domain (`fr.lichess.org`), a port, several addresses or other text around the address are refused, with "The clipboard does not contain the URL or the ID of a Lichess game.".
* Seven Lichess pages have a name that looks like an ID: `analysis`, `features`, `insights`, `practice`, `streamer`, `timeline` and `training`. Alone or in an address ([`lichess.org/analysis`](https://lichess.org/analysis)), they are refused like any other text. Any other address whose first part is 8 letters or digits is taken for a game ID: if Lichess has no game with that ID, you get "Lichess says: not found.".

Other points:

* **No token.** The command never sends the token, so it works even when Lichess rejects the token you saved.
* **No game in progress.** Lichess forbids outside help during a game: a game that is still being played is refused, with "This game is still being played. Nibbler-NG does not load Lichess games in progress.". Use the command once the game is over. This does not apply to a game you imported on Lichess without a result.
* **The request.** `https://lichess.org/game/export/<id>?pgnInJson=true&clocks=false&evals=false`, in JSON, which says whether the game is over. The game becomes a list of one game, titled Lichess, with its date. Tree > Show PGN games list (Ctrl/Cmd+P) shows this list, which replaces the list of any PGN file opened before.
* **Variants.** This command does not filter out any variant. A Chess960 game opens, and Nibbler-NG warns you if the engine does not support Chess960. A game of another variant can fail to load, with an error box that names the move Nibbler-NG could not read.

### Puzzle of the day

* **The request.** `https://lichess.org/api/puzzle/daily`, in JSON, never with the token: a saved token that Lichess rejects does not affect it. As with the other commands that load from Lichess, only one request is sent at a time, and none for 60 seconds after an HTTP 429.
* **The game.** Lichess sends the moves of the game, from its start up to the move of the opponent that sets the puzzle, then the solution. Nibbler-NG plays the moves of the game on a board, and checks that they lead to the position of the puzzle (pieces, side to move and castling rights). It then opens the game at that position, where the game ends. The game becomes a list of one game, titled Lichess. Tree > Show PGN games list (Ctrl/Cmd+P) shows this list, which replaces the list of any PGN file opened before. A click on its only line opens the game again, at its first position. The engine is halted, as with any game loaded.
* **The solution.** Nibbler-NG keeps the solution aside, in memory, until it closes or loads another puzzle. The move list and the arrow keys do not show it, and File > Save this game... and File > Write PGN to clipboard leave it out. Lichess > Puzzle of the day > Show the solution plays it from the position of the puzzle (see below) and makes that line the main line. It then goes back to the position of the puzzle, from where the Right arrow key plays the solution. The command also ends the puzzle (see below). The moves already played at that position are kept: those that start the solution become its first moves, the others stay as variations. This command adds nothing twice if you run it again, and it sends nothing to Lichess. If the open game does not contain the position of the puzzle, after New game for instance, the command says "Load the Lichess puzzle of the day first.".
* **The position of the puzzle.** This is the position where the loaded game stops, as long as that game is open. A click in the games list, or a saved game opened again, replaces that game. Nibbler-NG then looks for the position of the puzzle in the open game. It takes the last match in the main line (the game may have reached the position before), or else the first one in the variations.
* **Your moves.** As on Lichess, Nibbler-NG judges the moves you play along the solution, from the position of the puzzle until the puzzle ends. It judges your first move, then each move you play after a correct one and its reply. A line that leaves the solution is not judged any further, even if it comes back to the position of the puzzle. A correct move becomes the main line, the status bar says "Correct, keep going." in green, and 500 ms later Nibbler-NG plays the reply of the solution, also as the main line. A wrong move gets "Not the move, try again." in red and is taken back 500 ms later, but it stays in the tree. If it was the first move played at that position, the move list shows it as the main line until the correct move takes its place. A move that gives checkmate always solves the puzzle, even if it is not the move given by the solution. The last move of the solution, or such a checkmate, gets "Puzzle solved!" in green. Nothing is played or taken back if you go to another position within these 500 ms. These messages are in English whatever the language of the menus. The status bar shows them, like its other short messages, even while the engine is starting.
* **No engine while you solve.** As on Lichess, the engine does not start on any position of the game until the puzzle ends. These commands are refused: Analysis > Go, Analysis > Go and lock engine, Play > Play this colour, Play > Start self-play, Analysis > Auto-evaluate line, and Analysis > Auto-evaluate line, backwards. The status bar then says "Solve the puzzle first, or show its solution." in yellow. The opening explorer sends no request and shows nothing either, not even figures already received, since the infobox sorts the moves by them. This applies as long as the game of the puzzle is open, even after a click in the games list or when a saved game is opened again. It ends with New game, or when you open another game.
* **The end of the puzzle.** The puzzle ends when it is solved ("Puzzle solved!") or when you run Lichess > Puzzle of the day > Show the solution. As in the "view" mode of Lichess, the engine and the opening explorer are then available again, and your moves are no longer judged. Loading the puzzle of the day again starts it over. The state of the puzzle is kept in memory only: after Nibbler-NG restarts, a saved game of the puzzle is an ordinary game. Once the puzzle has ended, Play > Mate puzzles > See the puzzle on Lichess is enabled. Play > Mate puzzles > Show the solution does the same as Lichess > Puzzle of the day > Show the solution (see [Mate puzzles](#mate-puzzles)).
* **Its tags.** `Event` gives `Lichess puzzle of the day`, then the ID and the rating of the puzzle, and `Site` gives its page on Lichess (`https://lichess.org/training/<id>`). `White` and `Black` give the players of the game, also shown in the title of the window. `Date` gives the day you load the puzzle, in the time zone of your computer (Lichess does not give the date of the game). A name that does not have the form of a Lichess user name becomes `?`, and a rating that is not a whole number is left out.
* **If the game does not match.** If a move of the game cannot be read, or if the moves do not lead to the position of the puzzle, the puzzle opens alone, at its position, with no moves. Its solution is kept aside in the same way. A solution that cannot be played gives "Lichess sent a reply that Nibbler-NG cannot read.".
* **A new puzzle about every 24 hours.** Lichess picks a new puzzle of the day when the current one is more than 24 hours old, so it does not change at a fixed time. Until then, the command loads the same puzzle.

### Opening explorer

The explorer you tick, Lichess > Results (masters) or Lichess > Results (players), is saved in `config.json` (`looker_api`: `lichess_masters`, `lichess_plebs`, or `null` for none). Any other value, such as the `chessdbcn` of the ChessDB.cn database that Nibbler-NG no longer offers, is read as `null`. The key `look_past_25` of the former option Allow API after move 25, in the Display menu, is no longer read, and is left out the next time `config.json` is written.

* Once a Lichess explorer is ticked, Nibbler-NG asks explorer.lichess.org about the current position at startup and each time the position changes, for standard chess only. Before it asks about a position, it goes back up the line that leads there and looks at the answers it already has. If it finds three positions with no move before any position with moves, it sends no request. By that point, the database has run out of games, unless a transposition brings the line back into them. This check skips the positions never asked about. Nibbler-NG therefore does ask about an entirely new line, such as the end of a game that you go to right after loading it. The answers are kept for the session. This is the only Lichess feature that contacts Lichess without any action from you, once it is switched on.
* In the infobox, the number of games is rounded: 12.3k means about 12,300.
* Lichess > Lichess frequency arrows (Ctrl/Cmd+E) needs one of the two Lichess explorers: otherwise the status bar says "Lichess frequency arrows only! (API not selected)". This setting is not saved, and it turns off Book frequency arrows.
* If Lichess answers "429 Too Many Requests", Nibbler-NG shows that message in red for a few seconds, and sends no request for 60 seconds.
* If Lichess answers HTTP 401, it wants a token, or refuses the one sent. Nibbler-NG shows `Lichess asks for an API token: opening explorer stopped.` or `Lichess rejected the API token: opening explorer stopped.` in red for a few seconds. It sends no further request, since every position would get the same refusal. The explorer stays ticked, and the infobox shows `API: ?`. Nibbler-NG asks again at the next position once the token has changed (Lichess > Create or set the API token...), or at once when an explorer is ticked again. Lichess > Delete the token from this computer and Lichess > Revoke the token on Lichess leave the explorer ticked: the next position sends one request, without a token.
* Any other failure (Lichess out of reach, or another HTTP error) is silent: the infobox shows `API: ?`. After three failures in a row, Nibbler-NG shows `Opening explorer: 3 requests failed, paused for a minute.` in red for a few seconds, and sends no request for 60 seconds, as after a 429. A request that succeeds in between resets the count.
* If you choose an explorer without a token, Nibbler-NG warns you that it "likely will not work".

### Error messages

Errors are shown in a box titled "Alert". The messages are in English whatever the language of the menus. When the token lacks the permission for Studies or Puzzles, no message is shown: Nibbler-NG opens the token box, which says so (see [The Lichess API token](#the-lichess-api-token)).

| Message | Meaning |
| --- | --- |
| `Please set a Lichess API token first (Lichess > Create or set the API token...).` | Load my Lichess games needs a token and none is saved |
| `The clipboard does not contain the URL or the ID of a Lichess game.` | what you copied is not one of the accepted forms |
| `This game is still being played. Nibbler-NG does not load Lichess games in progress.` | Load Lichess game from clipboard: the game is not over |
| `Load the Lichess puzzle of the day first.` | Show the solution: no puzzle of the day loaded since Nibbler-NG started, or the open game does not reach its position |
| `Could not reach Lichess.` | the request failed: no network, or a DNS or firewall problem |
| `Lichess rejected the API token.` | HTTP 401: the token is wrong, expired or revoked |
| `Lichess says: not found.` | HTTP 404: no such game (wrong ID, deleted game, or an address that is not a game), or no puzzle of the day |
| `Lichess says: too many requests. Please wait a minute.` | HTTP 429: the three commands that load from Lichess (Load my Lichess games, Load Lichess game from clipboard and Load the puzzle of the day) and Revoke the token on Lichess then send nothing to Lichess for 60 seconds |
| `Lichess asked Nibbler-NG to slow down. Please wait <n> seconds.` | one of these commands, or AI game analysis, got HTTP 429 less than 60 seconds ago: nothing is sent |
| `Nibbler-NG is already waiting for Lichess. Please wait.` | one of these commands, or AI game analysis, has not finished: Lichess asks for one request at a time |
| `Lichess replied with HTTP status <n>.` | any other error status |
| `Lichess sent a reply that Nibbler-NG cannot read.` | the answer was not what Lichess normally sends |
| `Lichess did not say who the API token belongs to.` | the answer to the first request had no user name |
| `No data found.` | Lichess sent no game, no chapter and no puzzle that Nibbler-NG can use, or none of the type you chose |
| `"<move>" -- <error>` | a game arrived, but one of its moves cannot be read, for instance in a variant that Nibbler-NG cannot play |

The 60 seconds after an HTTP 429 follow the rule of Lichess, which asks clients to wait a full minute. Nibbler-NG sets no time limit of its own on a request. If Lichess never answered, the Lichess commands would keep giving "Nibbler-NG is already waiting for Lichess. Please wait." until the request failed or you restarted Nibbler-NG.

## Check for a new version

When File > Check for a new version at startup is ticked (`check_new_version`, on by default), Nibbler-NG sends one request without a token each time it starts, once its window is ready: `https://api.github.com/repos/deuza/nibbler-ng/releases/latest`. This address of the GitHub API gives the latest published release, never a draft or a pre-release. Nibbler-NG compares the tag of that release (`v4.1.0`, for instance) with its own version. If the tag is newer, Nibbler-NG shows a box that says so, and otherwise nothing. The tag must be three numbers, `v4.1.0` or `4.1.0`: any other tag is ignored.

* **Silent on failure.** Nothing is shown when there is no network, when GitHub cannot be reached or answers with an error, or when its answer cannot be read. One such error is the limit of 60 requests per hour that its API sets without a token. Nibbler-NG only writes one line in the console of its main process, `Check for a new version: ...`. This line shows in the terminal when Nibbler-NG is started from one, on Linux for instance.
* **Outside the page.** The request is made by the main process of Electron, not by the interface: the content security policy of the page does not have to allow GitHub.
* **Nothing downloaded.** The button Open the download page opens `https://github.com/deuza/nibbler-ng/releases/latest` in your browser, and the button Later closes the box. Nibbler-NG never downloads or installs a new release: to update, install the new release as you installed this one.
* **Nothing is remembered.** The button Later only closes the box: it comes back the next time Nibbler-NG starts, as long as that release is the latest one and is newer than your version.

## Evaluations in the PGN

When File > PGN saved statistics > Evaluation is ticked (`pgn_eval_command`, on by default), each saved move that has an evaluation gets a `[%eval]` command in its comment. This command gives the evaluation in pawns, from White's point of view (`#N` or `#-N` for a forced mate):

```text
1. e4 {[%eval 0.36]} 1... e5 {[%eval 0.35]} 2. Nf3 {[%eval 0.37]} 2... d6 {[%eval 0.59]}
```

When a PGN file is opened with the option on, Nibbler-NG reads the `[%eval]` command of each comment and puts its value on the graph and the evaluation bar, without running the engine. As soon as the engine analyses a position again, its own evaluation takes over. A value read from the file and not touched since is written back unchanged on the next save. The other PGN statistics (EV, CP, N, WDL...) are written as text and are never read back. They can be combined with the evaluation command. With the option off, the `[%eval]` commands of a file are ignored, and none is written.

## The Site of a game

A game started in Nibbler-NG gets `[Site "Nibbler-NG 4.4.0"]`: the name and the version of the application, as File > About gives them (`productName` and `version` of `files/src/package.json`). This applies to the game shown at startup, to a game started with File > New game or File > New 960 game, to a position loaded from a FEN, and to every game of Play > Play against an engine..., which starts a new game. Lucas Chess writes its own name and version the same way, and Lichess the address of its games. The PGN standard (section 8.1.1.2) expects this tag to give the place of the game, or `?` when it is unknown.

A game loaded from a PGN (a file, the clipboard, Lichess) keeps the Site given there, even if it is `?`. A game without a Site tag gets `?` (Lichess writes none in the export of a study, unless the chapter has its own). Nibbler-NG never overwrites a Site: a game saved, then opened again in a later version, keeps the version it was started with.

Saving writes the seven tags of the standard (Event, Site, Date, Round, White, Black, Result), plus Variant, FEN and SetUp for a game that does not start from the usual position. The other tags of a loaded file, such as WhiteElo or ECO, are not written back.

## PGN export fixes

The two changes below are bug fixes rather than features, so they are always active. They only change the PGN text that Nibbler-NG saves or copies to the clipboard. The move list on screen is not affected.

**Black move numbers after a variation or a comment** (upstream issue #100). The PGN standard (section 8.2.2.2) requires a Black move to carry its move number when a variation or a comment comes between it and the previous White move. Nibbler left it out:

```text
Before:  2. c3 (2. d3 a6) d5           1. e4 {EV: 55.5%} c6
After:   2. c3 (2. d3 a6) 2... d5      1. e4 {EV: 55.5%} 1... c6
```

**Statistics for moves the engine never reported** (upstream issue #274). An engine like Stockfish only reports its MultiPV lines (3 by default). A move played outside these lines therefore got no comment at all in the saved PGN, even though the graph showed a value for it. Such moves now get their statistics (EV, CP, WDL, depth, as selected in the menu) from the analysis of the position they lead to, which is exactly what the graph displays. Moves the engine did report are written as before.

## PGN reading fixes

This is also a bug fix, so it is always active. It only changes how Nibbler-NG reads the moves of a PGN, from a file or from the clipboard.

**Castling written without all its dashes.** Some PGN files write castling sloppily, for example `O-OO` for `O-O-O`. Before this fix, Nibbler-NG recognised `O-O` and `O-O-O`, including with zeros or in lower case, but no other form. It therefore took `O-OO` for an ordinary move and refused the whole game:

```text
10. Bd2 O-OO 11. c4    ->    "O-OO" -- invalid destination
```

Nibbler-NG now removes the dashes from a castling move and counts each `O`, with a zero counting as an `O`: two for `O-O`, three for `O-O-O`. So `O-OO`, `OO-O`, `OOO` and `0-00` are `O-O-O`, and `OO` is `O-O`. The resulting castling move must still be legal: when it is not, the game is refused with `illegal castling`, as before. Zeros alone, such as `00` or `000`, are not read as castling: they look like move numbers, which are skipped.

## Play against an engine

The [README](README.md#play-against-an-engine) presents Play > Play against an engine... and its box. The details:

* **What the box offers.** It depends on what the engine announced when it started (its UCI `option` lines): the box uses the first of the following settings that it finds. An engine that announces `UCI_LimitStrength` and `UCI_Elo` gets the Elo field, with the `min` and `max` of its `UCI_Elo`. Otherwise, an engine that announces `Elo`, `SelfElo` and `OppoElo`, as Maia-3 does, gets the Elo field with the `min` and `max` of its `Elo`, 0 and 5000 for Maia-3. Otherwise, an engine that announces `Skill Level` gets a field for that level, with its `min` and `max`, under `Its Skill Level, from 0 to 20: it has no Elo setting.` (for 0 to 20). A setting whose `min` is not below its `max` leaves no choice, and does not count. Any other engine, Lc0 itself included, plays at full strength, as with Play > Play this colour. The box then says `This engine has no strength setting that Nibbler-NG knows: it plays at full strength.`, and names the settings that Nibbler-NG knows. Until the engine has answered `uciok` and `readyok`, the box says `Waiting for the engine...`, then it is redrawn.
* **The Maia line.** `Maia` is not an engine: the line stands for the Maia networks (see [Maia networks included](ENGINES.md#maia-networks-included) in ENGINES.md), and for the engine that runs them, whose file name must contain `lc0`. Nibbler-NG uses the running engine if it meets this condition, otherwise an engine of this kind that comes with Nibbler-NG, otherwise the first one that Nibbler-NG knows. If there is none, the list does not show this line. A click on the line starts that engine if it is not running, and the box then asks for an Elo, from that of the lowest network to that of the highest. The engine must be of the Lc0 family (see `leelaish_names` in [ENGINES.md](ENGINES.md#setting-up-an-engine)) and announce `WeightsFile` and `ClearTree`: otherwise the box says `This engine cannot play the Maia networks: they need Lc0 0.31 or later.` `Maia` is only in this box, never in Engine > Choose known engine...
* **Why these settings.** `UCI_LimitStrength` and `UCI_Elo` come first, because they are the two settings that the UCI protocol itself defines to limit the strength of an engine. The same code therefore serves every engine that follows the protocol, with the bounds that each one announces. The strength of Maia-3, a human-like engine that you install yourself (see [Other engines](ENGINES.md#other-engines) in ENGINES.md), can only be set with its `Elo`. This option sets both `SelfElo`, the Elo of the side to move, and `OppoElo`, that of the other side. The engine thus plays as a player of that Elo against an opponent of the same Elo. `Skill Level`, which Stockfish has as well as `UCI_Elo`, is not an Elo but a level, on a scale that changes from one engine to the next. The box offers it only for an engine that has no Elo setting, and the status bar then names it, as in `Skill Level 5`. Other ways to set the strength, such as personalities or an Elo under yet another name, are specific to each engine. Each would need code of its own, so Nibbler-NG leaves them out.
* **Engines tested.** On Linux, with their official builds: Stockfish 19, which accepts 1320 to 3190, and the four [extra engines](ENGINES.md#extra-engines), Arasan 26.1 (1000 to 3450), Fairy-Stockfish 14 (500 to 2850), Gaia 4.5.1 (580 to 2640) and Velvet 8.1.1 (1225 to 3000). Lc0 0.32.1 announces neither of the two UCI settings above. Maia-3 was not run here. Its sources (CSSLab/maia3, commit 1e13597 of 25 May 2026) show what it announces, and what it does with `setoption` and `go`. This was then reproduced by a fake engine that announces the same. None of these engines has a `Skill Level` without an Elo setting: this case was tested in the same way.
* **An Elo is a rough guide.** The engine alone turns the number into a way of playing, on a scale of its own. The Stockfish project says of its scale: "This Elo rating has been calibrated at a time control of 120s+1s and anchored to CCRL 40/4" ([UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html)). This is a rating among engines, at the time control of games between engines. A rough test of ours used a position where a knight can take a hanging queen, played 12 times per setting at 0.3 seconds per move. Stockfish 19 at 1320 and Arasan 26.1 at 1000 each took the queen 6 times. A lower number on one engine does not promise a weaker opponent than a higher one on another.
* **What is sent to the engine.** The strength is not sent when the game starts, nor while the opening book gives the moves. Nibbler-NG sends it once, before the first search of the game. An engine with the two UCI settings gets `setoption name UCI_LimitStrength value true` and `setoption name UCI_Elo value 1500` (for 1500), and each of its moves is then requested with `go movetime 1000`. Maia-3 gets `setoption name Elo value 1500`, and each move is requested with `go nodes 1`, which Maia-3 answers at once, without searching. An engine with a Skill Level gets `setoption name Skill Level value 5` (for 5), and each move is requested with `go movetime 1000`. For Maia, the engine gets `setoption name WeightsFile value` followed by the file of the network nearest to the Elo typed, or of the higher one when two are equally near (`maia-1300.pb.gz` for 1250). It then gets `setoption name ClearTree value true`, and each move is requested with `go nodes 1`. To see these exchanges, choose Dev > Logging > Use logfile..., which writes them to a file where the lines sent to the engine start with `-->`.
* **Why ClearTree.** When its network changes, Lc0 starts a new cache of evaluations but keeps its search tree. A search of a position that is already in that tree is then answered from it. Without `ClearTree`, with Lc0 0.32.1, a Maia network asked for one node played the best move of the analysis made just before. Conversely, an analysis showed the move of that network. Nibbler-NG therefore sends `ClearTree` after each change of network that the game makes: when it loads a Maia network, and when it puts yours back.
* **One second per move.** At a chosen Elo or Skill Level, the engine plays by time, whatever is set in Engine > Limit - auto-eval / play and Engine > Limit by time instead of nodes. There are two reasons for this. A limited Stockfish picks its weakened move at a low depth, then goes on searching up to its limit. With the 10,000,000 nodes that a new engine gets for play, it took 12.7 seconds per move at Elo 1320, on one thread. And Arasan ignores a limit in nodes. The time per move is in the `play_movetime` key of `config.json`, in milliseconds: 1000 by default, or any number from 1 up. No menu sets it. Maia-3 is the exception: like the Maia networks, it plays with a limit of one node. Its `go` ignores any limit except `infinite`, which waits for a `stop`, and the example in its README asks for one node.
* **Full strength back before any other search.** The chosen strength only applies to the moves that the engine plays against you in that game. Before any other search (Analysis > Go, Analysis > Go and lock engine, Analysis > Auto-evaluate line, Play > Start self-play), Nibbler-NG first restores the engine's settings. `UCI_LimitStrength` and `UCI_Elo` return to the values of your `engines.json` if you set them there, otherwise to `false` and to the default that the engine announced. `Skill Level` and the `Elo` of Maia-3 are restored in the same way. Since `Elo` also changed `SelfElo` and `OppoElo`, these two then return to the values of your `engines.json` if you set them there. `WeightsFile` returns to your network, or to the default that Lc0 announced, `<autodiscover>`. The reason: at the end of a search, a limited Stockfish puts its weakened move at the top of its lines. In our test, with the limit left on, the analysis of the starting position showed 1. d4 or 1. c4 at the top 3 times out of 4, instead of 1. e4.
* **Never saved.** The strength is kept in memory with the game, never in `engines.json`. `config.json` only keeps the last Elo typed, under `play_elo`, and the last Skill Level typed, under `play_skill`. The box offers them again, brought within the bounds of the engine, or of Maia. Until you have typed a Skill Level, the box offers the middle of the scale of the engine, 10 for 0 to 20. If you restart the engine (Engine > Restart engine, which first asks whether to leave the game), it gets the strength again at its next move of the game.
* **The game and its end.** The box starts the game as File > New game does, turns the board to your side as Display > Flip board does, and makes the engine play the other side as Play > Play this colour does. The strength then lasts as long as the game. After you take back a move or run an analysis, Play > Play this colour (F9) makes the engine play at that strength again, for either side, and the status bar shows it. The strength is dropped when another game is opened (File > New game, a PGN, a FEN, a game or a puzzle from Lichess) or started from the box, or when you resign (Play > Resign). The strength only applies to the engine that it was chosen for. If you choose another engine once you have left the game, that engine continues the game at full strength, with its own limit.
* **The analysis stays hidden during the game.** While the engine plays one side of a game started from the box, Nibbler-NG does not show the analysis of the engine, unless the position on the board ends the game. The evaluation bar keeps the stripes of a position without evaluation, and the infobox has no lines. No arrow is drawn, whether it comes from the engine, from Display > Book frequency arrows or from Lichess > Lichess frequency arrows. The graph has the moves without their evaluations, and the status bar never adds `(stopped)` once a search is over. The one exception is Display > Piece-click spotlight: a click on one of your pieces draws an arrow for each of its moves. These arrows are all drawn as for a position that the engine has not looked at: in the colour of a move without analysis (`terrible_colour`, `#cc6666` by default), with a `?` in each arrowhead. This applies whatever the engine knows of these moves, even after an analysis of the position followed by Play > Play this colour. A click on an arrowhead plays the move, and Display > Arrows still hides all the arrows. The engine still searches and sends its lines, which Nibbler-NG keeps as usual. They appear as soon as you leave the game, or as soon as it is over (checkmate, stalemate, insufficient material, the 50-move rule, a threefold repetition). They also provide the `[%eval]` of a saved PGN (File > PGN saved statistics > Evaluation). The game counts as started from the box until another one is opened or started, or until you resign: after a halt, Play > Play this colour resumes it, and hides the analysis again. A game played with Play > Play this colour alone, without the box, shows everything, as do the analysis and self-play.
* **The engine's turn.** While it is the engine's turn in a game started from the box, a click on the board neither selects nor moves anything. The status bar then says `Wait for the engine's move.` for 2 seconds. This applies whether the engine is searching or waiting, or the opening book gives its move. Pieces cannot be dragged either. Before this change, a click or a drag could move one of the engine's pieces on its behalf. That move counted as yours, and it was your turn again. The move that the engine was searching for was dropped, since its position was no longer on the board. Only the mouse is blocked: the moves of the engine and of the book are played as before. A game played with Play > Play this colour alone, without the box, still lets you move the pieces of the engine.
* **A human pace.** In a game started from the box, each move of the engine, whether searched or taken from the opening book, is played after a wait. This wait is drawn at random for each move, uniformly between the values of the `play_delay_min` and `play_delay_max` keys of `config.json`, in milliseconds: 500 and 1500 by default. No menu sets these keys. The wait counts from your last move, or from the start of the game, so an engine that took longer is not slowed down further. At one second per move, the engine's move therefore comes after one to one and a half seconds. Each key takes any number from 0 to 60000, and the first must not be above the second, otherwise both go back to their defaults. With 0 for both, the move is played at once. If you resign or leave the game meanwhile, the move is never played. There is no such wait in a game played with Play > Play this colour alone, nor in self-play.
* **Settings during the game.** A setting sent to the engine with `setoption`, such as Engine > MultiPV, Engine > Threads, Engine > Hash, Engine > Weights > Lc0 WeightsFile... or an option of Lc0, does not stop the game. While the engine is searching, the setting waits in a queue, and is sent after the `bestmove` of that search, before the next `go`. The move found is still played, and the setting applies from the next search. Outside a game started from the box, a setting stops the engine first.
* **The question.** Before anything that would end the game, Nibbler-NG asks for confirmation, with `confirm()`: `Leave the game against the engine?`, translated like the menus (`Quitter la partie contre le moteur ?` in French). Electron 45 shows it in a system box, attached to the window, with two buttons, OK and Cancel. Their labels depend on the system, not on the language chosen in Nibbler-NG. Windows writes them in its own language, GTK on Linux translates only Cancel (`Ok` and `Annuler` in French), and macOS shows `OK` and `Cancel`. OK stops the engine, as Analysis > Halt does, so that its analysis is shown again, then the action goes on. Cancel, or the Escape key, leaves everything as it was. Nothing is asked once the game is over, or when no game started from the box is being played.
* **What triggers the question.** These menu entries, and their shortcuts, trigger the question before anything is done: File > New game, File > New 960 game, the entries of the File and Lichess menus that open a game, a position, a puzzle or Lichess games, Tree > Show PGN games list, Tree > Delete node (except at the root, where it only deletes the moves that follow, and the game goes on), Analysis > Go, Analysis > Go and lock engine, Analysis > Halt, the two Analysis > Auto-evaluate line entries, Analysis > Forget all analysis, Play > Start self-play, Play > Halt, Play > Play against an engine..., Play > Mate puzzles > New puzzle, Play > Mate puzzles > Install the puzzle database..., Engine > Choose engine..., Engine > Choose known engine..., Engine > Install the extra engines..., Engine > Weights > Set to \<auto>, Engine > Unset (the Syzygy path), Engine > Custom scripts, Engine > Restart engine, Engine > Soft engine reset, Dev > Reload engines.json (and restart engine), Dev > List sent options, Lichess > Create or set the API token... and Dev > Show log. For File > Open PGN... and Engine > Choose engine..., the question comes once the file is chosen. Moving through the game (Tree menu and its arrow keys, a click in the moves or on the graph, the mouse wheel over the board or the graph) triggers the question once the new position is chosen. Cancel then takes the board back to the position that the game had reached. A burst of the mouse wheel triggers the question only once: a notch turned before your answer, as its `timeStamp` shows, waited while the question was open, and is dropped. A FEN typed under the board and confirmed with Enter, or a file dropped on the window, triggers the question too. Nothing else does: neither the settings above, nor the Display menu, nor Play > Play this colour.
* **Resign.** Play > Resign, just below Play > Play against an engine..., is enabled only during a game started from the box, even one resumed with Play > Play this colour. The interface tells the main process of Electron each time such a game starts or stops (`ack_play_game`). Play > Resign asks its own question, `Resign the game?`, in the same kind of box, instead of `Leave the game against the engine?`. This question also uses `confirm()`, and is translated like the menus (`Abandonner la partie ?` in French). OK sets the `Result` tag of the game: `0-1` if the engine played Black, `1-0` if it played White. OK also stops the engine, as Analysis > Halt does, even during a search, whose move is then not played. Finally, Nibbler-NG forgets the game and its strength: from then on, Play > Play this colour (F9) makes the engine play at full strength, with the analysis shown. The tree and the position on the board stay as they are, as after a checkmate. The PGN export keeps the tag, and writes the result after the last move of the main line. This applies even when the game that you resigned is a variation, played after a move taken back. The one exception is a main line that ends in checkmate or a draw, which then gives the result. Nothing else is written: the PGN standard records a resignation by the result alone (sections 8.1.1.7 and 8.2.6), and its `Termination` tag, which is optional, would only say `normal` (section 9.8.1). The status bar shows `You resigned: 0-1` for 5 seconds. Cancel, or the Escape key, changes nothing.
* **The result in the status bar.** A game started from the box can end on the board by checkmate, stalemate, insufficient material, the 50-move rule or a threefold repetition. The status bar then gives the reason, followed by the result from your point of view, in the same yellow: `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, `Stalemate: draw, 1/2-1/2`, and `Insufficient Material`, `50 Move Rule` or `Triple Repetition` followed by `: draw, 1/2-1/2`. The result stays as long as such a position is on the board, even in a variation played after the game, until another game is opened or started. For a game played with Play > Play this colour alone, an opened PGN and a resigned game, only the reason is shown. Your side is the one that the engine does not play. In a game started from the box, Play > Play this colour makes the engine play the side to move, and gives you the other side, on any position that does not end the game. If you use it on your own turn, you change sides, both for this result and for the colour that Play > AI game analysis... then suggests.
* **Options changed in the meantime.** Something else may change the same options, such as Engine > Weights > Lc0 WeightsFile... during the game, or a custom script (Engine > Custom scripts) once you have left the game. Nibbler-NG detects this before the next move of the game, and sends the strength again. A network chosen in the menu is yours from then on: it is the one that comes back for the analysis.
* **The box.** An Elo, or a Skill Level, that is not a whole number within the bounds is refused, with a message in red: `Please enter a whole number from 1320 to 3190.` Pressing Enter in the field checks the number, then asks for the colour: `Now click White, Black or Random.` A click on an engine of the list does what Engine > Choose known engine... does: for an engine that Nibbler-NG has never started, the box of its node limit appears first, then the box of the game comes back. With no engine running, the box only lists the known engines, if there are any, and points you to Engine > Choose engine... The Lichess puzzle of the day does not block the box: the new game takes the place of the puzzle.
* **What it does not do.** No clock, no player rating, no Chess960, no handicap other than the strength. A game started from the box is an ordinary game of Nibbler-NG, from the starting position, that you can save, analyse or leave at any time.
* **Nothing leaves your machine.** The engine runs on your computer and the networks are files of the application: the box and the game make no request.

## Engines included

[ENGINES.md](ENGINES.md#engines-included) presents the engines that come with Nibbler-NG: what each archive holds, the first launch, their updates, a new release in another folder, their licences and their provenance. Under the hood:

* **Where.** The `engines` folder is next to `nibbler-ng.exe` on Windows, and next to `nibbler-ng` on Linux (`/opt/nibbler-ng/engines` or `~/.local/share/nibbler-ng/engines` with `install.sh`). Its own `engines.json` lists the engines in the format of the `engines.json` of the settings folder, with paths relative to the `engines` folder and a `name`, shown in Engine > Choose known engine... On macOS, this folder is in `Nibbler-NG.app/Contents/Resources`, and only holds `engines.json`, which gives the paths of Homebrew.
* **Missing files on Windows.** The `engines.json` of the `engines` folder lists under `requires` the DLLs that Lc0 needs: `MSVCP140.dll`, `VCRUNTIME140.dll`, `VCRUNTIME140_1.dll` and `VCOMP140.DLL`. Before it starts an included engine, Nibbler-NG looks for them next to the engine, then in `%SystemRoot%\System32`. If one is missing, Nibbler-NG does not start that engine and says which files Windows lacks. At startup, it says so in blue and, if no engine has been chosen yet, starts the next engine instead. When you choose that engine, it says so in a box.
* **Homebrew on macOS.** Nibbler-NG looks for Lc0, Stockfish and Fairy-Stockfish in `/opt/homebrew/bin` (Apple Silicon), then in `/usr/local/bin` (Intel). The `engines.json` of macOS marks Fairy-Stockfish with `"extra": true`, like the extra engines of Windows and Linux. Nibbler-NG therefore does not start it by itself, and asks for its node limit the first time you choose it.
* **Lc0 on Linux.** The `engines.json` of the Linux archive names one more engine, `lc0/lc0`, with `"built": true`. No archive holds this engine: Nibbler-NG looks for it in the settings folder, in `~/.config/Nibbler-NG/lc0/lc0`, where `install_lc0.sh` puts it (see [Installation scripts](#installation-scripts)). It is listed once it is there, under the name `Lc0 0.32.1, built by install_lc0.sh`. As with an extra engine, Nibbler-NG does not start it by itself on first launch, and asks for its node limit the first time you choose it. It is not in the `engines` folder of the settings folder, which Engine > Install the extra engines... replaces entirely.

## Extra engines

[ENGINES.md](ENGINES.md#extra-engines) presents the four extra engines: why these four, how to install them, their settings, what they need, their licences, their updates and our tests. Under the hood:

* **How Nibbler-NG finds them.** The `engines.json` of the `engines` folder, which comes with Nibbler-NG, already names the four, each with `"extra": true`, and Nibbler-NG only lists the engines whose executable exists (see [Engines included](#engines-included)). It looks for an extra engine in two places: the `engines` folder of Nibbler-NG, where the archive can be unpacked by hand, then the `engines` folder of the settings folder, where the menu puts it. An engine that is in both is listed once, from the folder of Nibbler-NG. Without the archive, none is listed. The archive holds the `engines` folder alone, with one folder per engine and no `engines.json`.
* **The installation from the menu.** `release.sh` builds the archives of extra engines first, then writes the file `extra.json` in the `engines` folder of each build of Nibbler-NG. This file gives the name, the size and the SHA256 of the archive of extra engines for the same platform. Engine > Install the extra engines... only exists where that file does, so neither on macOS nor when Nibbler-NG runs from its sources. Opening its box sends no request. When you click Download and install, the main process of Electron downloads `https://github.com/deuza/nibbler-ng/releases/download/v4.4.0/nibbler-ng-4.4.0-engines-linux.tar.gz` (for version 4.4.0 on Linux) into the folder `engines.download` of the settings folder. It uses the proxy of the system if there is one, sends no cookie, and stops if it receives more than the expected size. It then compares the size and the SHA256 of the file with those given in `extra.json`, and deletes the file if either differs, without unpacking anything. If both match, it unpacks the file into `engines.download` and writes `installed.json` there. Finally, it renames the unpacked folder to put it in place of the `engines` folder of the settings folder. This way, the engines there are either the earlier ones or the new ones, never a mix. `engines.download` is always removed in the end: if Nibbler-NG was closed in the meantime, this happens the next time it starts.
* **Updates.** `installed.json` keeps the names of the installed engines, versions included. The box of the menu entry compares them with those of the running Nibbler-NG. It then says either that the same versions are installed, or that other versions are installed and that installing replaces them.
* **What it refuses.** Nibbler-NG unpacks the archive itself (`files/src/modules/unpack.js`), with no outside program, and reads only what `release.sh` writes: regular files and folders, inside the folder `engines`. A link, a path that leads out of that folder, a file that appears twice, an encrypted or damaged entry, or any other format stops the installation, and nothing is kept. Nibbler-NG never replaces an `engines` folder of the settings folder that it did not create itself: it asks you to move that folder away. Nor does it install anything while the running engine is one from that folder: choose another engine first.
* **Nothing is run.** The installation starts no engine. An installed engine starts when you choose it, like any other.
* **Another address.** The key `extra_engines_url` of `config.json`, which no menu sets, gives another address for the archive, such as that of a mirror or of your own server, instead of that of the release. It must be a full address, starting with `http://` or `https://`. What comes from it is checked against `extra.json` in the same way, so it can only be the same archive.
* **Failures.** When an installation fails, the box says why: no network, an HTTP error (404 when the release has no such file), a download cut short, or a file that is not the expected one. In each case, it adds `Nothing was changed.` Closing the box does not stop a download: the menu entry shows the box again, and the status bar says how the download ended.

## Mate puzzles

The [README](README.md#mate-puzzles) presents Play > Mate puzzles. Under the hood:

* **The database.** The puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), which Lichess publishes under the Creative Commons CC0 licence. It is a single file, `lichess_db_puzzle.csv.zst`, which Lichess replaces from time to time. The file of 1 December 2026 holds 6,217,718 puzzles, taken from games played on Lichess. Each puzzle has themes, and a mate has one of the themes `mateIn1` to `mateIn5`, the last one for a mate in 5 or more. That file holds 1,976,774 mates: 917,785 in 1, 822,998 in 2, 200,354 in 3, 29,342 in 4 and 6,295 in 5 or more. Lichess says that each move of the solution is the only good one, except for a mate in 1, which can have several, and that "Any move that checkmates should win the puzzle".
* **The package.** Each release of Nibbler-NG comes with a package of these puzzles, `nibbler-ng-<version>-mate-puzzles.tar.gz`, the same for every system. Made from the Lichess file of 1 December 2026, the package takes up 71,475,255 bytes, and 162,918,293 bytes once unpacked. It holds a folder `puzzles`: one file per level, `mate1.csv` to `mate5.csv`, and a `README.txt` that gives the name of the Lichess file they come from, its SHA256 and its licence. Each puzzle file starts with the line `PuzzleId,FEN,Moves,Rating`, then holds one puzzle per line, with these four columns of the database. The puzzles are in the order of the database. As in the database, `FEN` is the position before the move of the opponent. `Moves`, in UCI notation, starts with that move, and the other moves are the solution. This makes 2 moves in all for a mate in 1, 4 for a mate in 2, and so on, with 10 or more for a mate in 5 or more.
* **Its manifest.** `files/src/mate_puzzles.json` gives the size and the SHA256 of the package, and the address, the SHA256 and the date of the Lichess file that it is made from. This file is part of the sources, so every copy of Nibbler-NG knows the package of its own version. This is also true on macOS, where `install_mac.sh` builds the application from the sources of the tag. Play > Mate puzzles > Install the puzzle database... only appears where this manifest is present.
* **The installation.** Opening its box sends no request. When you click Download and install, the main process of Electron downloads `https://github.com/deuza/nibbler-ng/releases/download/v<version>/nibbler-ng-<version>-mate-puzzles.tar.gz`, with the version of the running Nibbler-NG, into the folder `puzzles.download` of the settings folder. It uses the proxy of the system if there is one, sends no cookie, and stops if it receives more than the expected size. It then compares the size and the SHA256 of the file with those given in `mate_puzzles.json`, and deletes the file if either differs, without unpacking anything. If both match, it unpacks the file itself, with the same code and the same refusals as for the extra engines (see [Extra engines](#extra-engines)). It checks that the five files are there, and writes `installed.json`. Finally, it renames the unpacked folder to put it in place of the folder `puzzles` of the settings folder. This way, the puzzles there are either the earlier ones or the new ones, never a mix. `puzzles.download` is always removed in the end: if Nibbler-NG was closed in the meantime, this happens the next time it starts. A folder `puzzles` that it did not create, one without `installed.json`, is never replaced: the box asks you to move it away. Closing the box does not stop a download: the menu entry shows the box again, and the status bar says how the download ended. If a download fails, the box says why, then adds `Nothing was changed.`
* **Another address.** The key `mate_puzzles_url` of `config.json`, which no menu sets, gives the full address of the package, starting with `http://` or `https://`, instead of the release's own. What comes from it is checked against `mate_puzzles.json` in the same way, so it can only be the same package.
* **Drawing a puzzle.** New puzzle reads the file of the ticked level (`mate_puzzles_level` in `config.json`) without ever loading it entirely. It picks a byte at random among those of the puzzles, and takes the line that contains this byte, read in a window of 1 KB. Drawing a puzzle therefore takes the same time whatever the size of the file. A longer line is a little more likely to be drawn than a shorter one. In the file of 1 December 2026, the lines of a level differ in length by a factor of 1.9 at most, and so do their chances of being drawn. The mystery level first draws one of the five levels, all equally likely. A mate in 5 or more therefore comes up as often as a mate in 1, although it is about 146 times rarer in the database. If the line drawn cannot be read, another one is drawn, five at most in all.
* **The game.** Nibbler-NG first checks the puzzle, by playing it in memory from its FEN. The move of the opponent and the moves of the solution must be legal, and the last one must give checkmate, otherwise another puzzle is drawn. The game starts from that FEN and holds only the move of the opponent. The board opens on the position after that move. The board is turned so that the side to move is at the bottom, as Display > Flip board does. The solution is kept aside, like that of the puzzle of the day, and the same code judges your moves. See [Puzzle of the day](#puzzle-of-the-day) for how your moves are judged, the replies played after 500 ms, the solution, and the engine and the opening explorer, which wait for the end of the puzzle. The puzzle on screen is either a mate puzzle or the puzzle of the day: loading one replaces the other.
* **Its tags.** `Event` gives `Lichess puzzle`, then the ID of the puzzle, its level and its rating, such as `Lichess puzzle 00sHx, mate in 2 (1760)`. `Site` gives the page of the puzzle on Lichess (`https://lichess.org/training/<id>`), `Date` gives the day you load the puzzle, and `FEN` and `SetUp` give the starting position. The mystery level gives `mate in ?` and no rating until the end. At the end, the mystery level and the level of 5 or more give the length of the mate, in `Event` and in the status bar. There is no `White` and no `Black`: the package holds no players.
* **The link.** Play > Mate puzzles > See the puzzle on Lichess opens `https://lichess.org/training/<id>` in your browser, from the main process of Electron, like the other links of Nibbler-NG. The entry is greyed out while a puzzle is being solved. It is enabled once the puzzle is over, whether you solved it or had its solution shown, until the next puzzle. This applies to the puzzle of the day as well as to a mate puzzle.
* **Nothing is kept.** No history, no score and no statistics: the state of the puzzle is in memory only, as for the puzzle of the day. Only the ticked level is saved, in `config.json`.
* **Messages.** These messages appear in a box titled "Alert", in English whatever the language of the menus: `Load a puzzle first: Play > Mate puzzles > New puzzle.` when Show the solution finds no puzzle on screen, `The mate puzzles could not be read (<error>). Install them again: Play > Mate puzzles > Install the puzzle database...` when a file is missing or cannot be read, and `No mate puzzle could be read. Install them again: Play > Mate puzzles > Install the puzzle database...` when five lines drawn in a row cannot be read.
* **The package in `release.sh`.** `release.sh` builds the package from the Lichess file, which it never downloads: the maintainer places that file in `files/scripts/puzzles_zipped`, and `release.sh` checks it against the SHA256 given in `mate_puzzles.json`. The script decompresses the file with `zstd`, then filters its lines with `awk`. It keeps those that have exactly one of the themes `mateIn1` to `mateIn5`, an ID, a FEN, a rating, and as many moves in UCI notation as the level requires. Seven puzzles of the file of 1 December 2026 have the theme `mate` and no `mateIn`: they are left out. The files keep the order of the Lichess file, and the package has the date of the Lichess file, not that of the commit. The package thus depends on the Lichess file only, so its size and its SHA256 can be written in `mate_puzzles.json` before the commit of the release. If the package that `release.sh` builds is not the one described there, the script stops and gives the size and the SHA256 of its package. If the Lichess file is a new one, write these two values into `mate_puzzles.json`. With the same file, `mawk` and GNU `awk` give the same package, byte for byte.
* **A new database.** Lichess serves only the latest version of its file. For a release with newer puzzles, download that file into `files/scripts/puzzles_zipped`, write its SHA256 and its date into `mate_puzzles.json`, and commit. Run `release.sh`: it stops, and gives the size and the SHA256 of the new package. Write them into `mate_puzzles.json`, commit again, and run `release.sh` again. Keep the Lichess file: once Lichess has replaced it with a newer one, your copy is the only way to build the package of that release again.

## AI game analysis

Play > AI game analysis... makes a prompt from the game on the board and copies it to the clipboard. The code is in `files/src/renderer/77_ai_analysis.js` (the figures and the text) and in `95_hub.js` (the box, the evaluation, Lichess), and the text of the prompt in `files/src/prompts/ai_analysis.txt`. Nibbler-NG does not send the prompt anywhere.

* **The game.** The main line of the tree, from the start. It must begin at the usual starting position, and it must be over. A game is over when it ended on the board, by checkmate or a draw (stalemate, insufficient material, the 50-move rule, a threefold repetition). It is also over when its `Result` tag is `1-0`, `0-1` or `1/2-1/2`, which a resignation (Play > Resign) or a PGN gives. If one of these conditions is not met, an alert says why, and no box opens.
* **The template.** Plain text in English, the instructions for the AI. `{{NAME}}` is replaced by a value. A line that starts with `#!` is a directive, never copied: `if NAME`, `if not NAME`, `else` and `end` keep or drop a passage, and `note` is a comment. These are the markers of the templates of [ianalyze-web](https://github.com/deuza/ianalyze-web). Once its values are filled in, a line longer than 79 characters is wrapped, except in code blocks. Changing the file changes the prompt, without touching the code.
* **The evaluations.** For each position of the main line, the prompt uses the evaluation that File > Save this game... would write as `[%eval]` (see [Evaluations in the PGN](#evaluations-in-the-pgn)). This is the evaluation of the engine's first line, or the `[%eval]` read from a PGN as long as the engine has not searched the position since. A position without an evaluation gets a dash in the table, and the prompt tells the AI that the figures are partial. The engine judges a move, weak or not, only if the positions before and after it both have an evaluation. Any other move is marked `not judged` in the table, and the prompt tells the AI that the engine says nothing about it.
* **Weak moves.** For each move, Nibbler-NG computes the expected score of the side that played it, from 0 to 100, before the move and after it. It uses the formula of the graph, 100 / (1 + 10^(-pawns / 4)), where a mate counts as 100 or 0. A loss of 7 points or more makes an inaccuracy, 14 a mistake, 25 a blunder: about half a pawn, a pawn and two pawns near equality. The first move of the engine's line is never a weak move. The loss is written in pawns, or as a mate missed or allowed. The better line is that of the engine from the position before the move, 5 plies long, or 6 if the fifth is a capture, followed by the FEN of that position. When the engine has not judged all your moves, the prompt gives the count, such as `The engine judged 3 of the 8 moves of the player`. It names the weak moves among those that were judged, and tells the AI that the others may hide errors. The AI must not write that you made no error, and what it finds by itself in a move that was not judged is its own opinion, never the engine's. The final box gives the count in yellow, `Your moves judged by the engine: 3 of 8.`, or `Moves judged by the engine` with the colour Neither. Unless the engine has just evaluated the whole game, the box then adds `To have them all judged, answer Yes to "Evaluate the whole game first".` A game just played against the engine is the usual case: the engine only searched on its own turns, so no move has an evaluation both before and after it.
* **Punished or not.** A weak move whose reply is a weak move too is marked "not punished", otherwise "punished". It gets neither mark when it is the last move, or when the position after the reply has no evaluation.
* **Facts.** The prompt gives the first castling of each side, the move after which no queen is left, and the move after which the pieces (knights and bishops 3, rooks 5, queens 9, both sides together) add up to 26 or less. When one side won, it also gives the move from which the evaluation of that side stayed at 2 pawns or more, or at a mate, until the end. A win is pointed out as decided off the board if the winner was not a pawn ahead in the last position evaluated. The same goes for a draw if one side was then 3 pawns ahead.
* **The book.** With an opening book loaded (Play menu), each move of the start of the game that the book knows is marked `book`. The first move that the book does not know is marked `out of book`, with the moves that it prefers there, three at most, or with a note that it has none.
* **The players.** After a game of Play > Play against an engine... (the last one, until another game is opened), the box knows your colour. If you used Play > Play this colour during that game, this is the colour that it left you. The prompt names the engine by its UCI `id name`, with its strength: an Elo (`UCI_Elo`, or the `Elo` of Maia-3), a Skill Level, a Maia network, or full strength. After any other game, the box finds your colour by looking for the saved name in the `White` and `Black` tags.
* **The evaluation of the whole game.** If you answer Yes, the board goes back to the start, and the engine works as with Analysis > Auto-evaluate line. The limit of the box takes the place of Engine > Limit - auto-eval / play: `go nodes`, or `go movetime` with the seconds converted to milliseconds. An engine that is not of the Lc0 family first gets `setoption name MultiPV value 1`. At the end, whether the evaluation was completed or stopped, it gets the MultiPV of `engines.json`, or its own default. An engine of the Lc0 family is refused, with `Lc0 is too slow for this. Load Stockfish (Engine > Choose known engine...), or answer No.`: it keeps its many lines, and without a GPU it takes minutes per position at the default limit. A position that ends the game (checkmate, draw) is not searched. Anything that halts Auto-evaluate line (Analysis > Halt, moving through the game, another game) ends the evaluation. So does a move played on the board, although Auto-evaluate line, when used on its own, follows such a move into its variation. The engine then stops, the status bar says `AI analysis stopped: no prompt was copied.`, and nothing is copied. The move itself stays on the board. The prompt is made when the last position is reached.
* **The name of the opening.** If you have a Lichess API token and the tags of the game have no `Opening`, Nibbler-NG asks the masters database of the Lichess opening explorer, with the token. It asks about the position after each move in turn (`https://explorer.lichess.org/masters?topGames=0&fen=...`), one request per second, 40 at most, until it reaches a position that the database has no game for. The `opening` field of the last answer that has one gives the name and its ECO code. These requests run during the evaluation, or on their own if you answered No, and the prompt waits for them. If a request fails (Lichess out of reach, an HTTP error), the requests end there, and the name found so far is kept. The final box then adds, in yellow, `The name may be incomplete:` and the error, or `The opening was not named:` and the error when no name was found. While the requests run, the Lichess commands are refused, as Lichess asks for one request at a time.
* **The name of your account.** With a token and no name saved, the box asks `https://lichess.org/api/account` for the name of your account, and puts it in the field if the field is still empty.
* **What the prompt contains.** The game in PGN, main line only, without comments or variations. Its tags are PlyCount and, when the game has them, Event, Site, Date, Round, White, Black, Result, WhiteElo, BlackElo, TimeControl, Termination, ECO and Opening. White and Black take your name and that of the engine when the tags have none. The prompt also contains your name, your Elo and your question if you typed them, the engine and its limit, and the table of the figures. It never contains the token, nor anything from your settings except your answers in the box.

## Opening book included

The [README](README.md#opening-book-included) presents the opening book that comes with Nibbler-NG, and the box that offers it on first launch. The details:

* **Where.** `books/gnuchess/book.bin`, in the folder of the application: `resources/app`, next to `nibbler-ng.exe` on Windows and next to `nibbler-ng` on Linux (`/opt/nibbler-ng/resources/app` or `~/.local/share/nibbler-ng/resources/app` with `install.sh`), and `Nibbler-NG.app/Contents/Resources/app` on macOS. In this repository, `files/src/books/gnuchess/` also holds a `README.md` on its provenance.
* **First launch.** Nibbler-NG offers the book when it starts without a `config.json` in the settings folder and finds `book.bin`. The box comes after those of the node limits of the included engines. If you close one of those with Escape, the next ones do not appear, nor does the box of the book. If you choose Use this book, Nibbler-NG loads it, ticks Play > Reload book at startup and writes `config.json` at once.
* **Settings.** The book in use is recorded in `config.json` under `book_type` and `book_path`: `polyglot` or `pgn` with the path of the file, or `bundled` with an empty path for the included book. Unloading the book empties both keys. At startup, with Play > Reload book at startup, `bundled` loads the `book.bin` of the running installation. If that file is missing, Nibbler-NG says so in red, as for a book that has been moved, and stops trying. Each load writes `Loaded Polyglot book: <path>` in Dev > Show log, and each unload `Unloaded Polyglot book: <path>`, with `Book unloaded` in the status bar (`PGN` in place of `Polyglot` for a PGN book).
* **Content.** The source of the book holds 145,716 master games, from 1792 to 2000, most of them between 1980 and 1995: its theory stops in the mid-1990s. To test the book, 600 games were generated from it as in the self-play of Nibbler-NG: moves picked at random according to their weights, for both sides, up to 10 moves. Stockfish 19 evaluated the positions where the book ends, at 1.5 million nodes per position. Of these positions, 75% are within half a pawn of equality, 95% within a pawn, and none beyond 2.13 pawns. A line of the book lasts 17.5 plies on average, and reaches the limit of 10 moves in 52% of the games.
* **Size.** The book adds 1.8 MB to the compressed archives, and 2.9 MB once they are extracted.
* **Licence.** Public domain. The `copyright` file of the Debian package says: "This opening book is in the public domain." Stuart Cracraft and Simon Waters put it together and cleaned it up, from "FREE game collections" of the University of Pittsburgh chess server. In the words of Stuart Cracraft, these collections "are NOT copyrighted and are PUBLIC".
* **Provenance.** The file is the `book.bin` of the package `gnuchess-book` of Debian and Ubuntu, unchanged: its versions 1.02-2.1 and 1.02-2.2 hold the same file. The package compiles it with `gnuchess --addbook` from `book_1.02.pgn.gz`, which the GNU project publishes with its signature on <https://ftp.gnu.org/gnu/chess/>. GNU Chess keeps only the games in which at least one player is on its list of grandmasters.
* **Checksum.** 2,885,728 bytes, SHA256 `4b59fd532267a3508f63780c40fd9b91ff13f7f75654abb5c934885ae36ea6a0`. To compare it with that of the package, on Debian or Ubuntu:

```sh
apt-get download gnuchess-book
dpkg-deb --fsys-tarfile gnuchess-book_*.deb | tar -xO ./usr/share/games/gnuchess/book.bin | sha256sum
```

## Pieces and boards included

The [README](README.md#pieces-and-boards) presents the Lichess piece sets and boards that come with Nibbler-NG, in Display > Pieces and Display > Background. The details:

* **Where.** `pieces/lichess`, one folder per set, and `boards/lichess`, in the folder of the application, like the opening book (see [Opening book included](#opening-book-included)), and in `files/src` in this repository. Their files are those of the folders `public/piece` and `public/images/board` of the Lichess repository, [lichess-org/lila](https://github.com/lichess-org/lila), at its commit `f821455a3f04bf47ddf20845d6c79c9d10a106bf` of 20 December 2026, unchanged and under the same names. The code is in `files/src/modules/bundled_themes.js` (the sets and the boards, in the order of the menus), `images.js` (the pieces) and `background.js` (the two-colour boards).
* **Licences.** The `README.md` of each folder gives the author and the licence of each set or image, and says which Lichess files are left out, and why. The texts that these licences require are next to it: `pieces/lichess/LICENSES` (AGPLv3, Apache License 2.0, MIT) and `boards/lichess/LICENSE` (AGPLv3). These are all free licences: GPLv2 or later, GPLv3 or later, AGPLv3 or later, Apache 2.0, MIT, CC BY 4.0, CC BY-SA 4.0 and CC0 1.0. Section 13 of the GPLv3, the licence of Nibbler-NG, allows a work under the GPLv3 to be combined with a work under the AGPLv3.
* **Settings.** `config.json` keeps the set under `piece_set` and the board under `board_theme`, by their Lichess names (`cburnett`, `wood4`), never by a path, so that a new installation, in another folder, finds them again. `""` gives the default pieces, or the default board. So does a name that Nibbler-NG does not know, or whose files are missing, and no message is shown. Your own folder and your own image stay under `override_piece_directory` and `override_board`, the keys of the official Nibbler. Choosing your own folder sets `piece_set` to `""`, and choosing your own image sets `board_theme` to `""`. Choosing a set or a board in the menu sets `override_piece_directory` or `override_board` to `null`. In each submenu, Default resets both keys: that of the set or the board, and that of your own folder or image. If a `config.json` edited by hand sets both, your own folder or image comes first.
* **The ticks.** Each of the two submenus ticks one entry: the set or the board in use, or Default. A folder or an image of your own ticks none.
* **The two-colour boards** have no file: Nibbler-NG draws them in the same way as its default board, but with the colours of Lichess, which the `README.md` of `boards/lichess` gives. `light_square` and `dark_square`, the colours of the default board in `config.json`, stay as they are. The coordinates keep their colours on every board, dark on the light squares and light on the dark ones: on Newspaper and Khaki, they stand out less.
* **Lichess names in your own folder.** Display > Pieces > Choose pieces folder... accepts files named as in Nibbler (`K.png` for the white king, `_K.png` for the black king) or as on Lichess (`wK.svg`, `bK.svg`), in SVG or in PNG. For each piece, a Nibbler name takes precedence over a Lichess name, and SVG over PNG. A folder that lacks one of the 12 pieces is refused, with `Did not find all pieces required!`.
* **The default pieces.** The PNG files of `pieces` came into the official Nibbler with its commit `d822280` of 25 June 2019 ("replace likely non-free pieces"), which names no source for them. Their drawing is that of `merida`, in a version that differs slightly from `pieces/lichess/merida`.
* **Adding a set or a board.** Its files go into its folder, with their lines in `sha256sums.txt` and in the `README.md`, and its entry into `bundled_themes.js`. A board also needs its label in each language of `translations.js`. A set does not: its name stays the same in every language.
* **Checking the files.** In each of the two folders, `sha256sums.txt` gives the SHA256 of each file, by its path in that folder, which is also its path in the matching folder of lila. To check the files, run `sha256sum -c sha256sums.txt` in each of the two folders (`shasum -a 256 -c` on macOS). The `README.md` of `pieces/lichess` gives the commands that fetch the same files from lila, without its history, and check them against the same checksums.
* **Size.** 219 files in all: 192 SVG files of pieces (370,458 bytes), 19 images of boards (1,758,134 bytes), and the `README.md` files, the licences and the checksums. They add 2.0 MB to the Windows archive, 1.9 MB to the Linux archive, and 2.2 MB once they are extracted.

## Installation scripts

* **Where to get them.** `install.sh` and `install_mac.sh` are attached to each release, exactly as they are in this repository at the tag of that release. The `SHA256SUMS` of the release lists them, so the signature of the maintainer covers them too (see [Verifying a release](#verifying-a-release)). The address `https://github.com/deuza/nibbler-ng/releases/latest/download/` followed by the name of a script always gives the script of the latest release, the one that the README has you download with `curl -fLO`. No clone of this repository is needed, nor git, which macOS has only with Xcode or its Command Line Tools. From a clone, `bash files/scripts/install.sh` and `bash files/scripts/install_mac.sh` work the same: neither uses the other files of the clone. In a clone, these two scripts are executable, as the others of `files/scripts` are, so `./files/scripts/install_mac.sh` works too. A script downloaded on its own is not executable, whatever its mode in this repository, since a download over HTTP does not carry the mode of a file. This is why the README says `bash install_mac.sh`, which works on a file that is not executable. `install_lc0.sh` is not attached to the releases, since it reads `engines.lock`, next to it in `files/scripts` (see [Lc0 and Maia on Linux](ENGINES.md#lc0-and-maia-on-linux) in ENGINES.md).
* **`install.sh`** (Linux) first asks where to install Nibbler-NG. For all users, the default if you just press Enter: in `/opt/nibbler-ng`, with the command `/usr/local/bin/nibbler-ng`, and the menu entry and the icons in `/usr/local/share`. For you only: in `~/.local/share/nibbler-ng`, with the command `~/.local/bin/nibbler-ng`, and the menu entry and the icons in `~/.local/share`. When `$XDG_DATA_HOME` holds an absolute path, it takes the place of `~/.local/share` in both paths, as the XDG Base Directory Specification says. Before any download, the script asks for confirmation if it is about to replace an earlier installation. It refuses to replace a folder that is not an installation of Nibbler-NG. Only an installation for all users needs `sudo`, which the script asks for at once, and that installation belongs to root, as the files of a package do. The script then downloads the latest release, checks the archive against the `SHA256SUMS` list of that release, and installs it. It needs `curl` and `sha256sum`, works in a temporary folder, and removes that folder when it ends, even after an error, a refusal or Ctrl-C. An installation of the other kind is left as it is, and the script says so. An installation of the official Nibbler, in `/opt/nibbler`, is left as it is too. The script does not check the OpenPGP signature of the list of checksums: see [Verifying a release](#verifying-a-release). The menu entry starts Nibbler-NG by its full path, with `--no-sandbox`, a Chromium option that turns off the sandbox of the browser engine. When both installations exist, your menu shows the one for you only: both menu entries are named `nibbler-ng.desktop`, and the one in your home folder comes first. The command `nibbler-ng` works once its folder is in your `PATH`. The `~/.profile` that Debian gives a new account adds `~/.local/bin` at login when that folder exists, so after a first installation for you only, the command works from your next login.
* **`install_mac.sh`** (macOS) builds `Nibbler-NG.app` on your Mac from the sources of the release and from the official Electron, whose archive it checks against Electron's list of checksums. First, the script asks where to put the application. For all users of the Mac, the default if you just press Enter: in `/Applications/Nibbler-NG`, with `sudo`, which asks for the password of an administrator. The application then belongs to root, so changing or removing it takes the password of an administrator. For you only: in `~/Applications/Nibbler-NG`, without `sudo`. Before any download, the script asks for confirmation if it is about to replace an earlier `Nibbler-NG.app`. It refuses to replace one that is not Nibbler-NG, or to use a `Nibbler-NG` folder that holds no `Nibbler-NG.app`. It works in a folder of its own, which `mktemp` creates in the temporary folder of your account (or in `/tmp` when `TMPDIR` is not set). The name of that folder cannot be guessed, so no other account of the Mac can create it beforehand, or change what the script builds in it. The script takes the Electron for your processor (arm64 or x64, according to `uname -m`), and downloads the zip of the release tag from this repository. It then gives the application the identifier `com.deuza.nibbler-ng` and the icon of Nibbler-NG (see [The icon](#the-icon)). Next to the installed `Nibbler-NG.app`, the script puts `Nibbler-NG on GitHub.webloc`, a link that the Finder opens in your browser, on the page of this repository. Up to version 4.1.0, the script put `Nibbler-NG.app` straight into `~/Applications`. If you choose an installation for you only, the script removes that copy once the new one is in place. An installation of the other kind is left as it is, and the script says so. Once the application is in place, the script removes its work folder, as it does after an error, a refusal or Ctrl-C. It then shows the application in the Finder, if the Finder can be reached.
* **`install_lc0.sh`** (Linux) builds Lc0 on your computer, for your account. The Lc0 project publishes no Linux build ("Use your package manager or build from source for latest", says its [download page](https://lczero.org/play/download/)), and Debian 13 has no package of it. A build of Lc0 is made for the processor it is built on (`-march=native`), so it cannot be moved from one computer to another. This is why the Linux archive does not include Lc0, and why this script builds it on yours. The script refuses to run as root. Before any download, it checks that everything it needs is there: `git`, `g++`, `meson`, `ninja`, `python3`, `curl`, `sha256sum`, and the OpenBLAS and zlib libraries with their headers. It installs none of them and never calls `sudo`: it only names what is missing, and gives the command to run as root on Debian or Ubuntu, `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`. It also asks for confirmation if it is about to replace an earlier build of Lc0, and refuses to replace an `lc0` folder that does not contain Lc0. It then downloads the official Windows archive of Lc0 0.32.1, checks it against its SHA256 in `engines.lock`, and takes its network, 791556. It fetches the sources of Lc0 at the two commits that `engines.lock` names, those of the version in the Windows archive, and builds them with the BLAS backend of Lc0, on OpenBLAS. Meson downloads abseil-cpp and Eigen for the build, and checks them against the hashes that the sources of Lc0 give. The script then gathers Lc0, its licence (`COPYING`) and the network in one folder, and asks Lc0 for a move. Once it has one, this folder becomes `lc0` in the settings folder, in place of an earlier one. The settings folder is in `~/.config`, or in `$XDG_CONFIG_HOME` when that variable holds an absolute path. The script works in a temporary folder, which grows to about 150 MB, and removes that folder when it ends, even after an error, a refusal or Ctrl-C. On a Debian 13 that had nothing but these packages, the whole run took less than two minutes on four cores. Once built, Lc0 needs the OpenBLAS library to run: keep the package `libopenblas0` if you remove the others. Lc0 takes the most recent network of its folder: to give it another one, use Engine > Weights > Lc0 WeightsFile... (see [Networks and builds of Lc0](ENGINES.md#networks-and-builds-of-lc0) in ENGINES.md).
* **As root.** Run the scripts from your own account: `install.sh` and `install_mac.sh` use `sudo` only for an installation for all users, and when they run as root, they install without it. `install_lc0.sh` refuses to run as root. Do not start Nibbler-NG as root: Electron refuses to start it as root without `--no-sandbox` (`Running as root without --no-sandbox is not supported`), and that option turns off the sandbox of Chromium. The menu entry that `install.sh` creates passes that option, but the command `nibbler-ng` does not.
* **Removing Nibbler-NG.** After an installation for all users by `install.sh`, run `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`. After an installation for you only, run `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`. On macOS, move the `Nibbler-NG` folder of `/Applications` or of `~/Applications` to the Trash. The settings of each account stay in its settings folder (see [Settings files](#settings-files)), with the extra engines and the mate puzzles installed from the menus, and Lc0 if `install_lc0.sh` built it. The README gives the whole procedure, Windows included: [Uninstalling Nibbler-NG](README.md#uninstalling-nibbler-ng).

## Shortcuts on Windows

The Windows archive installs nothing: Nibbler-NG runs from the folder it was extracted into, and is not in the list of installed applications of Windows. Two things make it easier to find:

* **The link in the archive.** Next to `nibbler-ng.exe`, `Nibbler-NG on GitHub.url` is an Internet Shortcut, a text file that Windows opens in the default browser, on the page of this repository. `builder.py` writes it in the Windows build only. On macOS, `install_mac.sh` puts `Nibbler-NG on GitHub.webloc` next to the application.
* **The shortcuts.** When you ask for them, Nibbler-NG writes two shortcuts, for your account only and without administrator rights. One is `Nibbler-NG.lnk` in `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Nibbler-NG`, the folder of Nibbler-NG in the Start menu of your account, next to a copy of `Nibbler-NG on GitHub.url`. The other is `Nibbler-NG.lnk` on your desktop (the folder `desktop` that Electron gives, `app.getPath("desktop")`). They start `nibbler-ng.exe` from its folder, with the icon of Nibbler-NG (see [The icon](#the-icon)). They are outside the settings folder of Nibbler-NG (see [Settings files](#settings-files)), and nothing is sent over the network to make them.
* **When Nibbler-NG asks.** Once: on first launch, after the box of the opening book, or, for an installation that already has its settings, the next time it starts. The box offers Add the shortcuts or No shortcuts. As soon as the box appears, `config.json` records `"no"` (`windows_shortcuts`), which becomes `"yes"` if you choose Add the shortcuts. Closing the box with Escape is therefore a no, and Nibbler-NG then never asks again. If you close an earlier box of the first launch with Escape, the question waits until the next time Nibbler-NG starts. File > Add to Start menu and desktop makes the shortcuts at any time: it writes those that are missing, replaces those that exist, and sets the answer to yes.
* **Your other shortcuts.** Once Nibbler-NG has written its own shortcuts, from the box or from File > Add to Start menu and desktop, it moves the other shortcuts that open a `nibbler-ng.exe` to the Recycle Bin. This file can be that of this copy or of another, even one that no longer exists. Nibbler-NG looks for these shortcuts on your desktop, and in the folder `Programs` of the Start menu of your account and its subfolders. The box says beforehand how many there are, the status bar says how many were moved, and you can restore them from the Recycle Bin. A shortcut that gives arguments to `nibbler-ng.exe`, such as a game to open, stays, and so does one that Windows cannot move to the Recycle Bin. Nibbler-NG deletes nothing else, and leaves alone its settings folder, which holds no icon.
* **The icon pinned to the taskbar.** Windows keeps it as a shortcut, in `%APPDATA%\Microsoft\Internet Explorer\Quick Launch\User Pinned`, and the taskbar shows the icon of this shortcut in place of that of the window. Only you can pin an icon, or unpin it. Each time Nibbler-NG writes its shortcuts, it leaves the pinned icon where it is, but makes it open this copy, with the icon of Nibbler-NG.
* **Another copy.** The shortcuts open the copy that made them, and a new version is extracted into a folder of its own (`nibbler-ng-X.Y.Z-windows`). So, as long as the answer is yes, Nibbler-NG reads the target of its two shortcuts each time it starts. If one of them opens another copy, a box shows the two copies and gives you the choice. With Open this copy, the existing shortcuts then open the running copy (a shortcut that you deleted is not created again). With Leave them as they are, the answer becomes no. Nibbler-NG compares the paths without regard to case, as Windows does. If they differ, it then compares the final paths that Windows gives for the two files. A copy reached through a mapped network drive, a drive made by `subst` or a junction is therefore not taken for another one.
* **A shortcut that cannot be written** is named in a message, the others are written all the same, and nothing goes to the Recycle Bin.
* **Removing them.** Delete `Nibbler-NG` from the desktop, then delete the folder `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Nibbler-NG`. To remove the whole of Nibbler-NG: [Uninstalling Nibbler-NG](README.md#uninstalling-nibbler-ng).

## The icon

The icon of Nibbler-NG, a Bengal cat nibbling a pawn, was drawn for it. Its files in this repository:

* **`files/res/nibbler.svg`** is the drawing. `install.sh` installs it on Linux, with `files/res/nibbler.png`, the same drawing at 512 by 512 pixels.
* **`files/res/nibbler-small.svg`** is the head of the cat alone, larger, for the smallest sizes, where the pawn would not show. The two files below use it.
* **`files/src/nibbler.ico`** is for Windows, in 14 sizes from 16 to 256 pixels, with the head alone up to 24 pixels. It is the icon of the window of Nibbler-NG and of its shortcuts. When Nibbler-NG runs from a network folder, its shortcuts keep the icon of `nibbler-ng.exe`. This is because Windows, by default, does not show a shortcut icon whose file is on another computer (its policy `EnableShellShortcutIconRemotePath`).
* **`files/res/macos/nibbler.icns`** is for macOS, from 16 to 1024 pixels, with the head alone at 16 points, and the margins that Apple gives to its icons: the same drawings with `0 0 1024 1024` as their `viewBox`. `install_mac.sh` puts it in `Nibbler-NG.app`, and names it in the `Info.plist` of the application (`CFBundleIconFile`), in place of the icon of Electron.

Each image of these files is one of the two drawings, rendered by Chromium at the size of the image. Neither `nibbler-small.svg` nor `nibbler.icns` goes into the Windows and Linux archives, where nothing would use them.

The file `nibbler-ng.exe` itself keeps the icon of Electron, which File Explorer shows. It is the `electron.exe` of the official archive of Electron, renamed and not changed by a single byte, as anyone can check. An icon of its own would change it.

## Verifying a release

Do not take a release on trust: verify it. Each release comes with `SHA256SUMS`, the list of the checksums of its archives and of its two installation scripts, and `SHA256SUMS.asc`, the signature of that list by the maintainer's OpenPGP key:

```text
root@deuza.net
F04C 74F3 6625 0DE2 A309  1E46 A91A D62A 5CB8 9279
```

Since version 3.0.0, this key has also signed the tags and the commits of this repository. It is published in the Web Key Directory of [deuza.net](https://deuza.net) and on [keys.openpgp.org](https://keys.openpgp.org). In the folder where you downloaded the files of the release:

```bash
gpg --auto-key-locate clear,wkd,nodefault --locate-external-keys root@deuza.net
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c --ignore-missing SHA256SUMS
```

`gpg --verify` must report a good signature from `root@deuza.net`, made by the key whose fingerprint is shown above, and `sha256sum` must report `OK` for each file you downloaded. On Windows, `Get-FileHash nibbler-ng-4.4.0-windows.zip -Algorithm SHA256` in PowerShell gives the checksum to compare with that of the same file in `SHA256SUMS`, and Gpg4win provides `gpg`. On macOS, `shasum -a 256` takes the place of `sha256sum`: `grep ' install_mac.sh$' SHA256SUMS | shasum -a 256 -c -` checks the script, and Homebrew provides `gpg` (`brew install gnupg`).

gpg may add a warning that the key "is not certified with a trusted signature". This warning does not concern the signature, which is valid. It means that nothing on your machine yet states that this key really belongs to the maintainer, since anyone can create a key with any name. The fingerprint lets you check whose key it is: compare the one shown by gpg with the one above, which is also given in the release notes. If they match and you have an OpenPGP key of your own, you can use it to certify the maintainer's key, on your machine only, and the warning goes away:

```bash
gpg --lsign-key F04C74F366250DE2A3091E46A91AD62A5CB89279
```

Without a key of your own, the warning stays, but you can ignore it once you have checked the fingerprint.

## Build it yourself

You do not have to take the archives on trust either: you can build them yourself, from the signed tag, and compare them with the published ones.

### 1. The tools

The archives are built by the script `files/scripts/release.sh`.

The script needs `git`, `curl`, `sha256sum`, `python3`, `zip`, GNU `tar`, `gzip` and `zstd` (for the package of mate puzzles), plus `find`, `sort`, `touch` (GNU coreutils, for `touch -d @SECONDS`), `chmod`, `awk` and `sed`. It is written for a POSIX shell and has been tested on Debian.

On Debian or Ubuntu, some of these tools come with any installation. This command, run as root, installs the others, along with `gpg`, which `git verify-tag` uses at step 2:

```bash
apt install git curl gnupg python3 zip zstd
```

### 2. The sources

```bash
git clone https://github.com/deuza/nibbler-ng.git
cd nibbler-ng
git verify-tag v4.4.0
git checkout v4.4.0
```

`git verify-tag` checks the signature of the tag against the keys of your gpg keyring, so the maintainer's key must be there first. If gpg answers `No public key`, get the key with the first command of "Verifying a release", or from a keyserver:

```bash
gpg --keyserver hkps://keys.openpgp.org --recv-keys F04C74F366250DE2A3091E46A91AD62A5CB89279
```

Then run `git verify-tag v4.4.0` again. It must report a good signature from `root@deuza.net`. If it shows a `Primary key fingerprint` line, that line must give the fingerprint shown in "Verifying a release". As with `gpg --verify`, the warning about certification may also appear, for the same reason.

### 3. The engines

If the release comes with engines, that is, if its `files/scripts/engines.lock` lists some, place their official archives in `files/scripts/engines_zipped` before you run `release.sh`. The script checks them but never downloads them. The same goes for the extra engines, some of which are published as bare executables. From the root of the clone:

```bash
mkdir -p files/scripts/engines_zipped
awk '$1 == "archive" || $1 == "file" { print $5 }' files/scripts/engines.lock |
	(cd files/scripts/engines_zipped && xargs -n 1 curl -fLO)
```

### 4. The file of Lichess

The package of mate puzzles is made from a Lichess file, which `files/src/mate_puzzles.json` names (see [Mate puzzles](#mate-puzzles)). Like the engines, this file must be in place before you run the script, which checks it but never downloads it:

```bash
mkdir -p files/scripts/puzzles_zipped
curl -fL -o files/scripts/puzzles_zipped/lichess_db_puzzle.csv.zst https://database.lichess.org/lichess_db_puzzle.csv.zst
```

Lichess serves only the latest version of that file. Once a newer version has replaced the one used for the release, `release.sh` refuses it, since its SHA256 differs. In that case, `SKIP_MATE_PUZZLES=1 sh files/scripts/release.sh` builds the other files, which are the same as in the release, without the package of mate puzzles.

For a release with newer puzzles, see "A new database" in [Mate puzzles](#mate-puzzles).

### 5. The build

From the root of the clone:

```bash
sh files/scripts/release.sh
```

`files/scripts/release.sh` then:

* Refuses to build if `files/src`, `files/res`, `files/engines`, `files/scripts/engines.lock`, `files/scripts/install.sh`, `files/scripts/install_mac.sh`, `files/misc/screenshots` or the files at the root of the repository that go into the archives (see below) differ in any way from the commit.
* Downloads the official Electron archives named in `files/scripts/builder.py`, and checks them against Electron's own list of checksums.
* Checks the files of the engines, extra engines included, against the SHA256 checksums given in `files/scripts/engines.lock`, and stops if one is missing or differs. For a missing file, it gives its official address.
* Checks the Lichess file against the SHA256 given in `files/src/mate_puzzles.json`, and stops if the Lichess file is missing or differs, unless `SKIP_MATE_PUZZLES=1` is set.
* Runs `builder.py`, then puts the engines in the `engines` folder of each build, with the sources of Lc0, which git fetches at the commits given in `engines.lock`. It does the same for the extra engines, in an `engines` folder of their own. It then creates the two archives of extra engines, and writes the name, the size and the SHA256 of each in the `engines/extra.json` of the Nibbler-NG of the same platform. Finally, it creates the two archives of Nibbler-NG in `files/scripts/dist`. In all these archives, permissions, file order and owners are normalised, and every date is that of the commit. If you set `SOURCE_DATE_EPOCH`, it takes the place of that date: leave it unset to get the published archives.
* Builds the package of mate puzzles from the Lichess file, with the date of that file, and checks it against `mate_puzzles.json` (see [Mate puzzles](#mate-puzzles)). It then copies `install.sh` and `install_mac.sh` into `files/scripts/dist`, as they are in the commit. Finally, it writes the `SHA256SUMS` of the seven files, or of the other six with `SKIP_MATE_PUZZLES=1`.

At the top of each archive of Nibbler-NG, next to the executable, `builder.py` puts the licence of Nibbler-NG, `LICENSE.md` (GPL v3), and its documentation: `README.md`, `ENGINES.md`, `TECHNICAL.md`, their French versions and `CHANGELOG.md`, the same files as in the repository. The screenshots that the README and ENGINES show come with them, in `files/misc/screenshots`, where these documents look for them. The licence of Electron (MIT), which its archive names `LICENSE`, is renamed `LICENSE.electron.txt`, as electron-builder does, so that it does not pass for that of Nibbler-NG. Next to it, `LICENSES.chromium.html` gives the licences of Chromium and of the libraries it uses.

### 6. The comparison

Download the `SHA256SUMS` of the release from its page, and check your archives against it:

```bash
(cd files/scripts/dist && sha256sum -c --ignore-missing /path/to/the/downloaded/SHA256SUMS)
```

Each of your files must report `OK`.

Built with the same tools (GNU tar, gzip and Info-ZIP zip), your archives are identical to the published ones, byte for byte, so the two `SHA256SUMS` files are identical too. If your versions of these tools give a different archive, compare the contents instead. Whatever the tools, the contents must be identical, except for one file (see below):

```bash
mkdir published mine
tar -xzf /path/to/the/downloaded/nibbler-ng-4.4.0-linux.tar.gz -C published
tar -xzf files/scripts/dist/nibbler-ng-4.4.0-linux.tar.gz -C mine
diff -r published mine && echo "Identical contents"
```

One file then differs: `engines/extra.json`, which holds the SHA256 of your own archive of extra engines. Compare the contents of that archive with those of the published one in the same way.

## Running from the sources

To run Nibbler-NG straight from the sources, install Electron 45.8.2 (for instance `npm install -g electron@45.8.2`), then run `electron .` in `files/src`. Nibbler-NG then has no `engines` folder, but it has the opening book, which is part of the sources. It also has Play > Mate puzzles > Install the puzzle database..., since `files/src/mate_puzzles.json` is part of the sources too. This entry downloads the package of the release whose version `files/src/package.json` gives. Nibbler-NG uses the same settings folder as an installed copy. On Linux, to keep the settings of the two apart, set `XDG_CONFIG_HOME` to another folder. As root, Chromium also needs `--no-sandbox`. Only when it runs from the sources does Nibbler-NG check its translations at startup. It then writes in the terminal, for each language, the entries that French has and that language lacks (`Español missing: Coordinates`, for instance). At present, every language has them all, so it writes nothing. An entry added to the menus needs a translation in each of these languages, short enough for its menu. Within a submenu, two entries must not share a label in any language, since Nibbler-NG finds the entries to tick or to enable by their translated label.

## Testing a change

**In an installed release.** The sources are the `resources/app` folder of an installation. Keep a copy of it, then copy `files/src` over it. On Windows, in PowerShell, from the root of the clone, with the folder of the release in `$R`:

```powershell
Copy-Item -Recurse "$R\resources\app" "$R\resources\app.before-test"
robocopy files\src "$R\resources\app" /MIR
```

To go back, delete `app` and rename `app.before-test` to `app`. To start from new settings, rename the settings folder while Nibbler-NG is closed (`Rename-Item "$env:APPDATA\Nibbler-NG" "Nibbler-NG.before-test"`): Nibbler-NG then starts as on first launch. Renaming it back restores your settings.

**Lichess errors.** They are hard to get on purpose, and causing a 429 would abuse Lichess. Simulate them instead, in the console of the interface: Dev > Toggle Developer Tools, Console tab (if it refuses to paste, type `allow pasting`). First save the real function, with `nibbler_fetch = window.fetch.bind(window)`, then replace it:

| Paste in the console | Then a Lichess command gives |
| --- | --- |
| `window.fetch = () => Promise.resolve(new Response("", {status: 429}))` | `Lichess says: too many requests. Please wait a minute.`, then `Lichess asked Nibbler-NG to slow down. Please wait <n> seconds.` |
| `window.fetch = () => Promise.reject(new TypeError("Failed to fetch"))` | `Could not reach Lichess.` |
| `window.fetch = () => Promise.resolve(new Response("<html>oops</html>"))` | `Lichess sent a reply that Nibbler-NG cannot read.` |
| `window.fetch = (u, o) => new Promise(r => setTimeout(r, 20000)).then(() => nibbler_fetch(u, o))` | each request waits 20 seconds, which leaves time to see `Nibbler-NG is already waiting for Lichess. Please wait.` |

`window.fetch = nibbler_fetch` puts things back. The opening explorer goes through the same function, and the check for a new version, made by the main process, is not affected.

**An engine that quits.** Kill the process of the engine during an analysis, with the Task Manager of Windows for instance, or `kill -9` on Linux and macOS. Nibbler-NG then shows `The engine has quit unexpectedly.` once and halts the analysis, and Engine > Restart engine starts the engine again. When Nibbler-NG stops an engine itself, because you choose another one or close the window, nothing is shown.

**A PGN that comes too late.** A PGN is read in the background, and its game then replaces the one on the board. To simulate a slow disk with any file, paste `hub.open("<PGN>"), hub.new_game()` in the console, on one line, with the path of the file in place of `<PGN>` (on Windows, write each `\` of the path as `\\`). The file has not been read yet when the new game begins, and that new game must stay. With `hub.load_from_fenbox("<FEN>")` in place of `hub.new_game()`, the position of the FEN must stay.

**A pieces folder that cannot be read.** Copy the folder `pieces` of the sources, then write some text into the `K.png` of the copy. Chromium refuses that image, so Display > Pieces > Choose pieces folder... must refuse the copy with `Some of the pieces in that folder could not be loaded.` and keep the pieces in use. A PNG cut in half is not enough: Chromium still loads it, and the folder is accepted.

**The included sets and boards.** Choose Display > Pieces > Cburnett, then Display > Background > Wood 4. The pieces and the board change at once, and each of the two submenus ticks only the entry that you chose in it. After a restart, both are still there and still ticked, and `config.json` has `"piece_set": "cburnett"` and `"board_theme": "wood4"`. A copy of `files/src/pieces/lichess/merida`, chosen with Display > Pieces > Choose pieces folder..., gives its pieces, with no entry of Display > Pieces ticked. Without its `wQ.svg`, the same folder is refused, with `Did not find all pieces required!`, and the pieces stay as they were.

**On Linux without a screen.** Nibbler-NG runs under a virtual screen (`xvfb-run`), driven by Playwright (`_electron.launch`), with `--no-sandbox` as root and `XDG_CONFIG_HOME` pointing to a new folder for settings of its own. The menus are clicked from the main process (`Menu.getApplicationMenu()`), and `hub`, `config` and `engineconfig` can be read in the page. A question of the interface, such as `Leave the game against the engine?`, comes from `confirm()`, which Electron 45 turns into a `dialog.showMessageBox()` of the main process. Replace that function there, and make it answer `{response: 0}` for OK or `{response: 1}` for Cancel. The boxes of the interface do not wrap their lines, and they hide what goes beyond their right edge. Measure each new box at the default width of the window, 1280 pixels (`fullbox_content.scrollWidth - fullbox_content.clientWidth` must be 0 or less). To check what an engine really receives, wrap the `stdin.write` of its process (`hub.engine.exe`). A `setoption` sent while a search is running waits in a queue, and leaves it only when that search has ended.

## The website

The website of Nibbler-NG, [www.nibbler-ng.net](https://www.nibbler-ng.net), is a home page and a manual, in English and in French. Its sources are in `files/website`, which the archives of a release do not hold.

**One text.** The manual is this documentation: `README.md`, `ENGINES.md`, `TECHNICAL.md` and their French versions, cut into pages, with the screenshots of `files/misc/screenshots`. A change to the documentation is a change to the site, and nothing is written twice. The page of the menus and their shortcuts is generated from `main.js`. Only the two home pages, `home.en.html` and `home.fr.html`, have a text of their own. The engines that they list, with the version and the site of each, come from `ENGINES.md`.

**Building it.** `build.py` needs Python 3.9 or later and markdown-it-py. On Debian or Ubuntu, as root, `apt install python3-markdown-it` installs both. From the root of the repository:

```bash
python3 files/website/build.py
```

The site is then in `files/website/dist`, where it replaces the one built before. If you give a folder as an argument to the command, the site goes there instead, and that folder must not exist yet. It only appears once everything has been checked. The site can be read straight from the disk: open its `index.html`.

**Putting it online.** Copy the contents of the folder to the root of the web server. These are plain files, with no program to run and no database. `404.html` is the page to show for addresses that do not exist: with Apache, `ErrorDocument 404 /404.html`. The pages give `https://www.nibbler-ng.net` as their address (`site`, in `pages.py`): the server must redirect `http://` and `nibbler-ng.net` to it. The site has no script, no cookie and no tracker, and takes nothing from another site, not even its fonts, so the server can send the strictest `Content-Security-Policy` with it: `default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`.

**After each release**, build it again, from the tag of that release. There is nothing to edit, because no version number is written in its sources. The version of Nibbler-NG, with the links to its archives, comes from `files/src/package.json`, those of the engines from `ENGINES.md`, and that of Electron from `README.md` and `TECHNICAL.md`.

**Changing it.** `pages.py` defines which sections make up each page, and what the site says in place of words such as "this README". `build.py` stops, and says why, if a section of the documentation is on no page, if a screenshot is shown nowhere, if a link leads to a page or a section that does not exist, or if `README.md` no longer says what the home page says. The look is in `page.html` and `static/site.css`, with the colours of the icon. `static/social.png`, the picture that a social network shows next to the address, is a screenshot of `social.html`.

**Its fonts** are Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono, drawn for the Braille Institute, under the SIL Open Font License, whose text comes with them (`static/fonts/OFL.txt`).

# Nibbler-NG: engines

**English** | [Français](ENGINES.fr.md)

This document gathers all that concerns the engines of Nibbler-NG: those that come with it, Lc0 and Maia on Linux, why no engine comes with it on macOS and how to install those of Homebrew, the extra engines that it installs, the Maia networks, how to set up an engine, and what you download yourself. The [README](README.md) explains how to install and use Nibbler-NG, and [TECHNICAL.md](TECHNICAL.md) how it works inside. Menu names are those of the English menus.

## Contents

* [Engines included](#engines-included)
* [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)
* [macOS](#macos)
* [Extra engines](#extra-engines)
* [Maia networks included](#maia-networks-included)
* [Setting up an engine](#setting-up-an-engine)
* [To download yourself](#to-download-yourself)
  * [Other engines](#other-engines)
  * [Networks and builds of Lc0](#networks-and-builds-of-lc0)
  * [Syzygy tablebases](#syzygy-tablebases)

## Engines included

The Windows and Linux archives come with engines, so that Nibbler-NG can analyse as soon as it starts. They are the official builds, unchanged, chosen among those that need the least: any x64 processor, no graphics card.

| Archive | Engines | In the `engines` folder |
| --- | --- | --- |
| Windows | Lc0 0.32.1, CPU build (DNNL), with the network 791556, and Stockfish 19 | `lc0`, `stockfish` |
| Linux | Stockfish 19 | `stockfish` |

* **First start.** When no engine has been chosen yet, Nibbler-NG starts the first engine of that list that can run: Lc0 on Windows, Stockfish on Linux. It then asks for the node limit of each engine of the list that can run, one box per engine, starting with the one it has started (see [Safe defaults](README.md#safe-defaults) in the README): afterwards, you only have to choose one in Engine > Choose known engine..., where each has its name and its folder. An engine you have chosen is never replaced.
* **First start.** An engine gets its entry in the `engines.json` of the settings folder when its box shows, and each value you click is written at once. Each box gives the folder and the file of its engine, and its name (`Stockfish 19, bundled with Nibbler-NG`, for instance), then offers 1, 1,000, 10,000, 100,000, 1,000,000 and 10,000,000 nodes, or Unlimited. If you close a box without choosing (Escape), the next boxes do not show, and Nibbler-NG asks for those limits the first time you choose those engines.
* **Lc0 on Windows** needs the Microsoft Visual C++ Redistributable (x64). Without it, Nibbler-NG starts Stockfish instead and says which files are missing. Microsoft provides it on its [download page](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist), whose permanent link to the latest x64 version is <https://aka.ms/vc14/vc_redist.x64.exe>. Once it is installed, choose Lc0 in Engine > Choose known engine... An older version of the Redistributable may be too old for Lc0: if Lc0 still does not start, install the latest one from the same page.
* **Stockfish on Linux** needs glibc 2.35 or later (`ldd --version` shows yours).
* **Your own engines and networks** work too: Engine > Choose engine... and Engine > Weights. In Engine > Choose known engine..., a right-click removes the settings of an engine that comes with Nibbler-NG, as for any other engine, but that engine stays in the list.
* **Updates.** Only stable releases of the engines are included, never a release candidate nor a development build. Nibbler-NG never updates the engines it comes with: a new version of an engine comes with a new release of this fork. The folders have no version number, so an engine keeps its settings from one release to the next when the new release is installed in the same place, as `install.sh` does when you make the same choice, for all the users or for you only.
* **A new release in another folder.** The engines are remembered by their full path, in `engines.json` and under `path` in `config.json`. A new release extracted into another folder (the folders of the archives carry the version) keeps starting the engine of the old folder while that folder exists, and says "Engine not found..." once it is deleted. Choose the engine of the new folder in Engine > Choose known engine...: Nibbler-NG asks for its node limit, as for any new engine. The opening book included, remembered by its type, is found again without this step.
* **Licences and sources.** Lc0 and Stockfish are free software under the GPL v3, like Nibbler-NG. The `stockfish` folder holds the licence (`Copying.txt`) and the complete sources of Stockfish, as the Stockfish project publishes them. The `lc0` folder holds the licence of Lc0 (`COPYING`), those of the libraries it comes with (DNNL under the Apache 2.0 licence, mimalloc under the MIT licence), and the sources of Lc0 0.32.1 in `lc0/src`.
* **Provenance.** `release.sh` checks the official archives of the engines against the SHA256 of `files/scripts/engines.lock`, which also gives their official addresses (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md): this fork vouches for where the engines come from, not for how they were built.
* **More details**, on the `engines` folder and its `engines.json`, the files that Lc0 needs on Windows, and where Nibbler-NG looks for the engines of Homebrew and for the Lc0 built on Linux: [Engines included](TECHNICAL.md#engines-included) in TECHNICAL.md.

## Lc0 and Maia on Linux

* **Lc0 on Linux.** The Lc0 project publishes no Linux build, and Debian has no package of it: no Lc0 comes with the Linux archive. `bash files/scripts/install_lc0.sh`, from a clone of this repository, builds Lc0 0.32.1 on your computer in a few minutes, and puts it in your settings folder, in `~/.config/Nibbler-NG/lc0`, with the network 791556. At its next start, Nibbler-NG lists it in Engine > Choose known engine..., and `Maia` in the box of Play > Play against an engine... (see [Maia networks included](#maia-networks-included)). Run the script from your own account, not as root. It installs no package: it says which ones are missing, and on Debian or Ubuntu root installs them all with `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`. For a stronger network, see [Networks and builds of Lc0](#networks-and-builds-of-lc0).

## macOS

* **macOS.** No engine comes with the macOS version. If [Homebrew](https://brew.sh/) has installed Lc0 or Stockfish (`brew install lc0 stockfish`), Nibbler-NG starts it on the first start, Lc0 first, and lists both in Engine > Choose known engine... Without them, Nibbler-NG starts without an engine: choose one with Engine > Choose engine...
* **Homebrew on macOS.** Homebrew keeps them up to date, and their paths do not change, so they keep their settings. Homebrew installs a network with Lc0, which Lc0 finds by itself: the line `Found pb network file: ...` names it at startup. Gatekeeper does not block these engines, which come from Homebrew.

## Extra engines

On Windows and on Linux, Nibbler-NG can install four more engines. All four are free software and have an Elo setting, so each is one more opponent for Play > Play against an engine... They are the official builds, unchanged, for any x64 processor. They are not in the archive of Nibbler-NG, which stays lighter for those who do not want them: each release has an archive of them for Windows and one for Linux, about 185 MB each.

| Engine | Elo setting | At a chosen Elo | Good to know |
| --- | --- | --- | --- |
| [Arasan](https://www.arasanchess.org/) 26.1 | 1000 to 3450 | Takes about its second per move | Nibbler-NG limits it by time: the number of its limit is in milliseconds, not in nodes. Its own opening book is turned off, so that it analyses the openings too |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) 14 | 500 to 2850 | Takes its second per move | A Stockfish of 2021 that also plays chess variants, with a lower floor than Stockfish |
| [Gaia](https://github.com/jromang/gaiachess) 4.5.1 | 580 to 2640 | Answers at once | On Linux, needs the ALSA sound library (`libasound.so.2`), which a desktop has |
| [Velvet](https://github.com/mhonert/velvet-chess) 8.1.1 | 1225 to 3000 | Answers at once | |

To install them:

1. **Choose Engine > Install the extra engines...** A box names the four engines and says what would be downloaded, from where, and into which folder. Nothing is downloaded before you click.
2. **Click Download and install.** Nibbler-NG downloads the archive of your platform from the release of your version, on GitHub, and shows how far it is. It then checks that the file is exactly the one this version was built with, and unpacks it. A file that fails this check is deleted, and nothing of it is used. Cancel stops at any moment, and nothing is changed.
3. **That is all.** Without a restart, the four engines are in Engine > Choose known engine... and in the box of Play > Play against an engine... The first time you choose one, Nibbler-NG asks for its node limit, as for any new engine.

Good to know:

* **Where they go.** Into the folder `engines` of your settings folder: `%APPDATA%\Nibbler-NG\engines` on Windows, `~/.config/Nibbler-NG/engines` on Linux. No administrator right is needed, and each user of the computer installs their own.
* **Nothing to set.** Each engine tells Nibbler-NG the lowest and the highest Elo it accepts, and the box of the game shows them.
* **An Elo is a rough guide.** Each of these engines has its own scale (see [Play against an engine](README.md#play-against-an-engine) in the README).
* **A new version of Nibbler-NG** finds the extra engines already installed, since they are in your settings folder. If it comes with other versions of these engines, the box of Engine > Install the extra engines... says so, and Download and install replaces them.
* **By hand.** The same archives are attached to each release: `nibbler-ng-4.1.0-engines-windows.zip` and `nibbler-ng-4.1.0-engines-linux.tar.gz`. Unpacked into the folder of Nibbler-NG, the one that holds `nibbler-ng.exe` or `nibbler-ng`, an archive gives the same four engines at the next start, to all the users of that installation. On Linux: `tar -xzf nibbler-ng-4.1.0-engines-linux.tar.gz -C nibbler-ng-4.1.0-linux`, or `sudo tar -xzf nibbler-ng-4.1.0-engines-linux.tar.gz -C /opt/nibbler-ng` after `install.sh` for all the users. `install.sh` replaces the folder of the earlier installation, with the engines unpacked there.
* **To remove an engine**, right-click it in Engine > Choose known engine..., which removes its settings, then delete its folder in `engines`. To remove the four, do the same for each, then delete the folder `engines` of your settings folder.
* **macOS.** There is no such archive for macOS, and no such entry in the Engine menu.
* **Why these four.** Play > Play against an engine... only handles `UCI_LimitStrength` and `UCI_Elo` (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md), so an extra engine must announce both. It must also be free software, in a stable version, built by its author for Windows and for Linux, published at a stable address, and run on any x64 processor. Arasan, Fairy-Stockfish, Gaia and Velvet meet all of that. Engines that set their strength another way, or that are built for one platform only, are left out, whatever their merits: for many more engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **The four engines.** Each one has its folder in `engines`:

| Engine | Version | Licence | `UCI_Elo` announced | Official build | Folder |
| --- | --- | --- | --- | --- | --- |
| [Arasan](https://github.com/jdart1/arasan-chess) | 26.1 | MIT | 1000 to 3450 | The whole archive, of which Nibbler-NG lists `arasanx-64` | `arasan` |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) | 14 | GPL v3 | 500 to 2850 | `x86-64` | `fairy-stockfish` |
| [Gaia](https://github.com/jromang/gaiachess) | 4.5.1 | GPL v3 | 580 to 2640 | `compat` | `gaia` |
| [Velvet](https://github.com/mhonert/velvet-chess) | 8.1.1 | GPL v3 | 1225 to 3000 | `nopopcnt` | `velvet` |

* **First use.** An extra engine gets its entry in the `engines.json` of the settings folder, and the box of its node limit, the first time it is chosen. The first start of Nibbler-NG neither starts an extra engine nor asks for its node limit, even when the archive was unpacked by hand before that start: only the engines included get their boxes then.
* **Their settings.** Two entries of the `engines.json` of the `engines` folder carry settings, copied to your own `engines.json` at the first use. Arasan gets four. Its option `OwnBook` is set to `false`: with its own book, Arasan answers a position of that book at once, without a search, and the analysis of an opening would show nothing. And it is limited by time, as Engine > Limit by time instead of nodes does (`limit_by_time`): Arasan does not read the `nodes` of a `go` command, and searched about 3,000 nodes whatever the number asked, from 1 to 10,000,000. For Arasan, the numbers of Engine > Limit - normal and of Engine > Limit - auto-eval / play, and those of the box of its first use, are thus milliseconds: 10,000 is ten seconds per search. Its limit for automatic analysis and play (`search_nodes_special`) is therefore set to 10,000, and its MultiPV to 3: without a MultiPV in its entry, Nibbler-NG would take it for a new engine and give it its 10,000,000, which would be close to three hours per move. Gaia is started with `--no-gui`: its executable is also a chess program with a board of its own, and this argument makes it an engine and nothing else. When it starts, Gaia writes two `info string` lines to its error output, about the way it shares its network in memory: they are not errors.
* **At a chosen Elo.** Each move is asked with `go movetime 1000`, as for Stockfish. Fairy-Stockfish takes the whole second and Arasan about 0.85 second. Gaia and Velvet answer in a few milliseconds.
* **What we saw.** On Linux, with the official builds, each engine on one thread, with the rough test of [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md: a position where a knight can take a queen left hanging, tried 12 times per setting at 0.3 second a move. The last column is the same position searched 6 times after a limited move, once `UCI_LimitStrength` is back to `false` and nothing else:

| Engine | Queen taken at its lowest Elo | Higher | Queen taken once the limit is removed |
| --- | --- | --- | --- |
| Arasan 26.1 | 6 times out of 12 at 1000 | 11 out of 12 at 1300 | 6 out of 6 |
| Fairy-Stockfish 14 | Never at 500 | 12 out of 12 at 1320 | 6 out of 6 |
| Gaia 4.5.1 | 12 out of 12 at 580 | 12 out of 12 at 1320 | 6 out of 6 |
| Velvet 8.1.1 | 12 out of 12 at 1225 | 12 out of 12 at 1320 | 6 out of 6 |

* **What this test does not say.** It looks at one blunder, not at a game: we played no match, and it does not rank these engines. It shows that the same number does not mean the same thing from one engine to the next, and that each of the four gets its full strength back for the analysis.
* **What they need.** On Linux, Arasan and Gaia need glibc 2.34 or later and Fairy-Stockfish glibc 2.29 or later, less than the Stockfish included. Arasan also needs the C++ library of the system (`libstdc++.so.6`) and Gaia the ALSA sound library (`libasound.so.2`). Velvet needs nothing. On Windows, the four executables only ask for libraries of Windows itself, so their entries have no `requires`.
* **Licences and sources.** Arasan is under the MIT licence: its folder holds its licence (`LICENSE`) and the rest of its official archive, and its sources are in its repository. Fairy-Stockfish, Gaia and Velvet are under the GPL v3, like Nibbler-NG: the folder of each holds its sources in `src`, at the commit of the version, with its licence (`src/Copying.txt` for Fairy-Stockfish, `src/LICENSE` for the two others).
* **Provenance.** As for the engines included, `release.sh` checks the official files against the SHA256 of `files/scripts/engines.lock`, which also gives their official addresses and the commits of the sources (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md): this fork vouches for where the engines come from, not for how they were built.
* **Updates.** Only stable releases, as for the engines included. A new version of an engine comes with a new release of this fork, whose `engines.json` names it. The extra engines installed from the menu stay in the settings folder from one release of Nibbler-NG to the next, each with its settings. `installed.json` keeps the names of the engines installed, versions included: the box of the menu compares them with those of the Nibbler-NG that runs, and says either that the same versions are installed, or that other versions are and that installing replaces them. Until then, an engine installed keeps running in its earlier version, under the name that the new `engines.json` gives it: Nibbler-NG never replaces it by itself. An archive unpacked by hand goes with the folder of Nibbler-NG: unpack the one of the new release into the new folder.
* **Removing an engine.** An extra engine that was never chosen leaves the two lists as soon as its folder is deleted. One that was used also has an entry in the `engines.json` of the settings folder, which keeps it in the lists: right-click it in Engine > Choose known engine... to remove that entry, then delete its folder. To remove all that the menu installed, do the same for each engine, then delete the `engines` folder of the settings folder.
* **Nothing leaves your machine.** Gaia announces an option `OnlineTB`, for endgame tablebases read online, off by default. Nibbler-NG does not set it.
* **More details**, on how Nibbler-NG finds them, the download from the menu and its check, what the installation refuses, another address, and its failures: [Extra engines](TECHNICAL.md#extra-engines) in TECHNICAL.md.

## Maia networks included

Nibbler-NG comes with the nine networks of [Maia](https://maiachess.com), a project of the University of Toronto. They are networks for Lc0, each trained on the games of Lichess players of one rating, from 1100 to 1900, to play as those players do. Play > Play against an engine... lists them as one more engine, `Maia`, when Nibbler-NG knows an Lc0 (see [Play against an engine](README.md#play-against-an-engine) in the README).

* **Which Lc0.** Lc0 0.31 or later, in a file whose name contains `lc0`: the one included on Windows, the one of Homebrew on macOS, or on Linux, where no Lc0 comes with Nibbler-NG, the one that `install_lc0.sh` builds (see [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)), or your own. With an older Lc0, the box says so after the click on `Maia`.
* **Which network.** There is one network per hundred, from 1100 to 1900, and the nearest to the Elo you type plays: 1240 gives the network 1200, 1250 the network 1300. The status bar names it.
* **How they play.** Without any search, as their authors use them: a network gives its move at once, and always the same move in the same position. The opening book varies its first moves, and Play > Temperature the others.
* **A label, not a rating.** The number of a network is the rating of the players it learnt from, not its own rating. On Lichess, in December 2026, the bot that plays the network 1100 was rated about 1500 in blitz and in rapid, and the one that plays the network 1900 between 1600 and 1800.
* **Your network stays yours.** A Maia network is given to Lc0 for the moves of the game only. Before any analysis, Lc0 gets back its own network, the one you chose in Engine > Weights or the one it finds by itself, and no Maia network is ever saved in its settings.
* **Licence and authors.** The networks are free software under the GPL v3, like Nibbler-NG. They are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, who publish them in the repository [maia-chess](https://github.com/CSSLab/maia-chess).
* **Where.** `networks/maia`, in the folder of the application, the one that holds the opening book (see [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md): the nine networks, `maia-1100.pb.gz` to `maia-1900.pb.gz`, their licence (`LICENSE`) and a `README.md` on their provenance. The box goes by the files named `maia-<number>.pb.gz` that it finds there: their numbers give the bounds of the Elo, and the network that plays.
* **Out of the reach of Lc0.** Left to itself, Lc0 looks for a network next to its own executable, and takes the most recent file it finds. These ones are kept in the folder of the application, where Lc0 does not look: Lc0 never loads one by itself, and only gets one for the moves of a game against Maia.
* **Which Lc0.** Maia needs the `ClearTree` option of Lc0, which it has had since version 0.31 and only announces when it is started with `--show-hidden`: Nibbler-NG passes that flag to an engine whose file name contains `lc0`. Lc0 0.32.1 has it: it is the version that comes with the Windows archive, and that of Homebrew in December 2026. On Linux, no Lc0 comes with Nibbler-NG, and Debian has no package of it: `install_lc0.sh` builds that version (see [Installation scripts](TECHNICAL.md#installation-scripts) in TECHNICAL.md), and any other Lc0 from 0.31 will do. Without `ClearTree`, the box says so after the click on `Maia`, and only offers the other engines.
* **How a network plays.** At one node (`go nodes 1`), as its authors say: "a nodes limit of 1 is what we use". The network gives the move it finds the most likely, without any search, so the same position always gets the same move. The opening book varies the first moves. Play > Temperature varies the others, at some cost to their quality: at 1.0, in two series of 16 games, the network 1100 answered 1. e4 with four then five different moves, e5 most often (12 then 6 times), and at 0, with e5 in all 12 games.
* **A label, not a rating.** The number of a network is the rating of the Lichess players whose games trained it. The authors add: "the models are also stronger than the rating they are trained on since they make the _average_ move of a player at that rating". On Lichess, their bots `maia1`, `maia5` and `maia9` play the networks 1100, 1500 and 1900 with an opening book: on 12 December 2026, they were rated 1477, 1419 and 1618 in blitz, and 1500, 1644 and 1759 in rapid.
* **No network under 1100.** Maia has no network for Lc0 under 1100. Maia-2 and Maia-3, the later models of the same team, are not networks for Lc0: they run with Python and PyTorch, which Nibbler-NG does not come with.
* **Size.** The nine networks weigh 11.6 MB, in the archives as once extracted: they are already compressed.
* **Licence.** GPL-3.0, the licence of the repository of their authors, whose `LICENSE` file is in the folder, unchanged. That repository also holds the code that trained them.
* **Authors.** Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, who ask to be cited by their paper: [Aligning Superhuman AI with Human Behavior: Chess as a Model System](https://arxiv.org/abs/2006.01855) (KDD 2020).
* **Provenance.** The files are those of the release v1.0 of the repository [CSSLab/maia-chess](https://github.com/CSSLab/maia-chess), unchanged, and the same as those of its `maia_weights` folder.
* **Checksums.** 11,573,815 bytes in all. SHA256:

| File | Bytes | SHA256 |
| --- | --- | --- |
| `maia-1100.pb.gz` | 1,313,193 | `e1cf1cd0c96b8a4fa6a275f4b9fd54ed1ffebf9fe44641b9fceded310e9619c4` |
| `maia-1200.pb.gz` | 1,249,692 | `ead4ba953f233ae732999ebc1e2b675378148527ebcfad2f0acbc5e4c224d98e` |
| `maia-1300.pb.gz` | 1,244,431 | `36195f87bf4761834baa0bf87472b18509a7261a9d7d6f1a8443261369a733f2` |
| `maia-1400.pb.gz` | 1,328,977 | `d5353ea6766356dad2d28920c6692f37a5f30963767f1a3105d33b4d0af011e8` |
| `maia-1500.pb.gz` | 1,258,199 | `35ab6f20421d59e1df3b17c5a5016947af4c6761368ef84044a9a9c7619a9a00` |
| `maia-1600.pb.gz` | 1,313,870 | `d2c9e5948581acf4b9fc0b1e720c5dc0fe64ce80cfc4a239d3f8a42e1176c876` |
| `maia-1700.pb.gz` | 1,313,415 | `d277eacd792d340a30abb464dc65127254e65cac57abca17facc469889b96478` |
| `maia-1800.pb.gz` | 1,289,431 | `0031ad7c4256b1fd09fbebd28418d644d68b26cd2a45df4967ccf5c7ec9c4965` |
| `maia-1900.pb.gz` | 1,262,607 | `e2f565f42d7cd9f122557e6dc4eb84e5bbaedceda1d404dc485d3611c7c97a12` |

To compare them with those of the authors, in an empty folder:

```sh
for n in 1100 1200 1300 1400 1500 1600 1700 1800 1900
do
    curl -sSLO "https://github.com/CSSLab/maia-chess/releases/download/v1.0/maia-$n.pb.gz"
done
sha256sum maia-*.pb.gz
```

**More details**, on the line `Maia` of the box, what Lc0 is sent for each move of a game against Maia, and why `ClearTree`: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

## Setting up an engine

The Engine menu covers the common settings: threads, hash, MultiPV, the Syzygy path, the weights file (Lc0 WeightsFile, Stockfish EvalFile), the backend and the other options of Lc0, such as Contempt and Score Type, and the limits. Engine > Limit - normal is that of the analysis (Ctrl/Cmd+U for unlimited), Engine > Limit - auto-eval / play that of automatic analysis and play, in nodes or, with Engine > Limit by time instead of nodes, in milliseconds. A game at a strength you chose has its own limit (see [Play against an engine](README.md#play-against-an-engine) in the README). For a traditional engine such as Stockfish, set MultiPV to 1, and set Threads and Hash (more is better), for maximum strength. With a graphics card, 2 threads are usually enough for Lc0, and more can make it weaker.

Any other UCI option goes in `engines.json`: see [Settings files](TECHNICAL.md#settings-files).

Lc0 also reads an `lc0.config` file placed in the same folder as its executable, which holds command-line flags, one per line (`#` starts a comment).

**A new engine.** Its entry starts with a limit of 1 node for Engine > Limit - normal (`search_nodes`) and of 10,000 nodes for Engine > Limit - auto-eval / play (`search_nodes_special`). Nibbler-NG treats an engine as Leela-like when the name it gives (UCI `id name`) contains one of the words of the `leelaish_names` key of `config.json`: Lc0, Leela and Ceres. When it starts any other engine whose entry has no MultiPV yet, it sets its MultiPV to 3 and its limit for automatic analysis and play to 10,000,000 nodes. With Engine > Limit by time instead of nodes (`limit_by_time`), both limits are milliseconds, sent to the engine as `go movetime`. A game at a chosen strength has its own limit (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md).

* Lc0 can run out of memory if a search goes on for too long. Set a node limit in Engine > Limit - normal, for instance 10,000,000.

## To download yourself

These work with Nibbler-NG too, but you download them yourself.

### Other engines

Any UCI engine works: Engine > Choose engine..., then its executable. Nibbler-NG installs four of them itself, when you ask for them (see [Extra engines](#extra-engines)). A few other free ones, under the GPL v3 licence:

* [Rodent IV](https://chessengeria.eu/post/final-rodent-review), in its final version, for Windows, Linux and macOS: its personalities play in the style of famous players (Tal, Morphy, Petrosian...)
* [Texel](https://github.com/peterosterlund2/texel), ready-built for Windows and Linux
* [Berserk](https://github.com/jhonnold/berserk), one of the strongest, ready-built for Windows

To find others, the [CCRL](https://www.computerchess.org.uk/ccrl/4040/) rating list ranks the engines it has tested.

### Networks and builds of Lc0

The Lc0 included runs on the processor, and so does the one that `install_lc0.sh` builds on Linux. The project lists its [best networks](https://lczero.org/play/networks/bestnets/) by size: choose the largest that your hardware supports, knowing that only the medium and small ones suit a processor, then Engine > Weights > Lc0 WeightsFile... With a graphics card, the [releases of Lc0](https://github.com/LeelaChessZero/lc0/releases) offer Windows builds that use it: `gpu-nvidia-cuda` for NVIDIA cards, and `onnx-dml` for any card that supports DirectX 12.

### Syzygy tablebases

[get-tablebases](https://github.com/deuza/get-tablebases), by the maintainer of Nibbler-NG, downloads them from the mirror of Lichess, checks their MD5 and resumes an interrupted download, with a script for PowerShell and one for sh. They take 938 MiB up to 5 pieces, 150 GiB up to 6 pieces, and 16.87 TiB up to 7 pieces. Then choose their folder in Engine > Choose Syzygy path...

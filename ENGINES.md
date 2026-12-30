# Nibbler-NG: engines

**English** | [Français](ENGINES.fr.md)

This document covers everything about the engines of Nibbler-NG: the included ones, Lc0 and Maia on Linux, why none is included on macOS and how to install those of Homebrew, the extra engines, the Maia networks, how to set up an engine, what you can download yourself, and where to learn more about Lc0 and Stockfish. The [README](README.md) explains how to install and use Nibbler-NG, and [TECHNICAL.md](TECHNICAL.md) how it works internally. Menu names are those of the English menus.

## Contents

* [At a glance](#at-a-glance)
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
* [Going further](#going-further)
  * [Lc0](#lc0)
  * [Stockfish](#stockfish)
  * [On another computer](#on-another-computer)

## At a glance

| Engine | Windows | Linux | macOS |
| --- | --- | --- | --- |
| [Lc0](https://lczero.org/) | Included (0.32.1) | Built on your computer by `install_lc0.sh` (0.32.1) | `brew install lc0` |
| [Stockfish](https://stockfishchess.org/) | Included (19) | Included (19) | `brew install stockfish` |
| [Maia](https://maiachess.com) | With the included Lc0 | With the Lc0 built by `install_lc0.sh` | With the Lc0 from Homebrew |
| Extra engines | [Arasan](https://www.arasanchess.org/), [Fairy-Stockfish](https://fairy-stockfish.github.io/), [Gaia](https://github.com/jromang/gaiachess) and [Velvet](https://github.com/mhonert/velvet-chess): Engine > Install the extra engines... | The same four, from the same menu | Fairy-Stockfish only: `brew install fairy-stockfish` |

The engines you can play against at the Elo you choose, in Play > Play against an engine..., sorted by lowest Elo:

| Engine | Elo | Where |
| --- | --- | --- |
| Fairy-Stockfish | 500 to 2850 | Extra engine, and Homebrew on macOS |
| Gaia | 580 to 2640 | Extra engine |
| Arasan | 1000 to 3450 | Extra engine |
| Maia | 1100 to 1900 | Networks included, for use with Lc0 |
| Velvet | 1225 to 3000 | Extra engine |
| Stockfish | 1320 to 3190 | Included, and Homebrew on macOS |

Lc0 itself has no Elo setting: in that box, it plays at full strength. An Elo is a rough guide: each engine has its own scale (see [Play against an engine](README.md#play-against-an-engine) in the README).

## Engines included

The Windows and Linux archives come with engines, so that Nibbler-NG can analyse as soon as it starts. They are the official builds, unchanged, chosen to run on any x64 processor, without a graphics card.

| Archive | Engines | In the `engines` folder |
| --- | --- | --- |
| Windows | [Lc0](https://lczero.org/) 0.32.1, CPU build (DNNL), with the network 791556, and [Stockfish](https://stockfishchess.org/) 19 | `lc0`, `stockfish` |
| Linux | [Stockfish](https://stockfishchess.org/) 19 | `stockfish` |

* **First launch.** As long as you have not chosen an engine, Nibbler-NG starts the first engine in this list that can run: Lc0 on Windows, Stockfish on Linux. It then asks for the node limit of each engine that can run, one box per engine, beginning with the one it has started (see [Safe defaults](README.md#safe-defaults) in the README). After that, you only have to choose one in Engine > Choose known engine..., where each is listed with its name and its folder. An engine you have chosen is never replaced.
* **The boxes of the first launch.** When the box of an engine appears, Nibbler-NG adds that engine to the `engines.json` of the settings folder, and each value you click is saved there at once. Each box gives the folder, the file and the name of its engine (`Stockfish 19, bundled with Nibbler-NG`, for instance), then offers 1, 1,000, 10,000, 100,000, 1,000,000 and 10,000,000 nodes, or Unlimited. If you close a box without choosing (Escape), the next ones do not appear, and Nibbler-NG asks for those limits the first time you choose those engines.
* **Lc0 on Windows** needs the Microsoft Visual C++ Redistributable (x64). Without it, Nibbler-NG starts Stockfish instead and says which files are missing. Microsoft provides it on its [download page](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist), whose permanent link to the latest x64 version is <https://aka.ms/vc14/vc_redist.x64.exe>. Once it is installed, choose Lc0 in Engine > Choose known engine... A Redistributable that is already installed may be too old for Lc0: if Lc0 still does not start, install the latest one from the same page.
* **Stockfish on Linux** needs glibc 2.35 or later (`ldd --version` shows yours).
* **Lc0 on Linux.** The Linux archive does not include Lc0: `install_lc0.sh` builds it on your computer (see [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)).
* **macOS.** The macOS version includes no engine: Nibbler-NG uses those of Homebrew (see [macOS](#macos)).
* **Your own engines and networks** work too: Engine > Choose engine... and Engine > Weights. In Engine > Choose known engine..., a right-click removes the settings of an included engine, as for any other engine, but that engine stays in the list.
* **Updates.** Only stable releases of the engines are included, never release candidates or development builds. Nibbler-NG never updates the engines it includes: a new version of an engine arrives with a new release of Nibbler-NG. The folder names have no version number, so an engine keeps its settings from one release to the next when the new release is installed in the same place, as `install.sh` does when you make the same choice, for all users or for you only.
* **A new release in another folder.** Nibbler-NG remembers the full path of each engine, in `engines.json` and under `path` in `config.json`. A new release extracted into another folder (the folder name in each archive includes the version) therefore keeps starting the engine of the old folder as long as that folder exists, and says "Engine not found..." once it is deleted. Choose the engine of the new folder in Engine > Choose known engine...: Nibbler-NG asks for its node limit, as for any new engine. The included opening book, which Nibbler-NG remembers by its type and not by its path, is found again without this step.
* **Licences and sources.** Lc0 and Stockfish are free software under the GPL v3, like Nibbler-NG. The `stockfish` folder holds the licence (`Copying.txt`) and the sources of Stockfish, as the Stockfish project publishes them, without its network, `nn-1a298aa575a0.nnue`, built into the executable: the build of Stockfish (`make build`) downloads it from the Stockfish project and checks it, with `scripts/net.sh`. The `lc0` folder holds the licence of Lc0 (`COPYING`), those of the libraries it comes with (DNNL under the Apache 2.0 licence, mimalloc under the MIT licence), and the sources of Lc0 0.32.1 in `lc0/src`.
* **Provenance.** `release.sh` checks the official archives of the engines against the SHA256 of `files/scripts/engines.lock`, which also gives their official addresses (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md): Nibbler-NG vouches for where the engines come from, not for how they were built.
* **More details**, on the `engines` folder and its `engines.json`, the files that Lc0 needs on Windows, and where Nibbler-NG looks for the engines of Homebrew and for the Lc0 built on Linux: [Engines included](TECHNICAL.md#engines-included) in TECHNICAL.md.

## Lc0 and Maia on Linux

The Lc0 project publishes no Linux build, and Debian has no package for it, so the Linux archive does not include Lc0. `bash files/scripts/install_lc0.sh`, from a clone of this repository, builds Lc0 0.32.1 on your computer in a few minutes, and puts it in your settings folder, in `~/.config/Nibbler-NG/lc0`, with the network 791556. Maia needs nothing more: its nine networks come with Nibbler-NG.

1. **As root, install what the build needs.** The script installs no packages: it says which ones are missing. On Debian or Ubuntu, this command installs them all: `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`.
2. **Run the script from your own account, not as root.** From a clone of this repository: `git clone https://github.com/deuza/nibbler-ng.git`, then `bash nibbler-ng/files/scripts/install_lc0.sh`. It refuses to run as root.
3. **Let it work.** It downloads the official Windows archive of Lc0 0.32.1, checks it against its SHA256 and extracts its network, then fetches the sources of Lc0 and builds them for your processor. It tests the Lc0 it has built by asking it for a move, and only then puts it in place. It asks for confirmation before replacing an Lc0 that it built earlier.
4. **Restart Nibbler-NG.** Lc0 then appears in Engine > Choose known engine..., and `Maia` in the box of Play > Play against an engine... (see [Maia networks included](#maia-networks-included)). The menu lists Lc0 as `Lc0 0.32.1, built by install_lc0.sh`. The first time you choose it, Nibbler-NG asks for its node limit, as for any new engine.

Good to know:

* **A stronger network**: see [Networks and builds of Lc0](#networks-and-builds-of-lc0).
* **Keep OpenBLAS.** This Lc0 needs the OpenBLAS library to run: keep the package `libopenblas0` if you remove the others.
* **To remove it**, right-click it in Engine > Choose known engine..., which removes its settings, then delete the folder `~/.config/Nibbler-NG/lc0`.
* **More details**, on what the script checks, downloads and builds: [Installation scripts](TECHNICAL.md#installation-scripts) in TECHNICAL.md.

## macOS

The macOS version includes no engine. Install Lc0, Stockfish and Fairy-Stockfish with [Homebrew](https://brew.sh/), and Nibbler-NG will find them.

**Why.** By default, macOS blocks an application downloaded from the internet unless its developer has signed it with an Apple Developer ID and Apple has notarized it: this is Gatekeeper (see [Safely open apps on your Mac](https://support.apple.com/en-us/102445), by Apple). Nibbler-NG has no such signature, which is why `install_mac.sh` builds it on your Mac. An engine downloaded with a web browser is subject to the same check, but Gatekeeper does not block those that come from Homebrew.

To install them:

1. **Install Homebrew.** In the Terminal, run the command that [brew.sh](https://brew.sh/) gives: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`. It waits for you to press Return before it starts, may ask for your password, and installs the Command Line Tools of Xcode if they are missing.
2. **Add Homebrew to your `PATH`.** At the end, under `Next steps`, the installer gives the commands that do this: run them. Until then, the Terminal may not find `brew`.
3. **Install the three engines**: `brew install stockfish lc0 fairy-stockfish`.
4. **Start Nibbler-NG, or restart it.** As long as you have not chosen an engine, Nibbler-NG starts the Lc0 from Homebrew, then asks for the node limit of Lc0 and of Stockfish, one box per engine, as on Windows and Linux (see [Engines included](#engines-included)). The three engines then appear in Engine > Choose known engine..., as `Lc0 from Homebrew`, `Stockfish from Homebrew` and `Fairy-Stockfish from Homebrew`, and `Maia` appears in the box of Play > Play against an engine...

Fairy-Stockfish, one of the [extra engines](#extra-engines) on Windows and Linux, is also in Homebrew, in version 14.0.1, with the same Elo setting, from 500 to 2850. As on Windows and Linux, Nibbler-NG does not start it by itself, and asks for its node limit the first time you choose it, in Engine > Choose known engine... or in the box of Play > Play against an engine...

Good to know:

* **Without them**, Nibbler-NG starts without an engine: choose one with Engine > Choose engine...
* **Updates.** Homebrew keeps them up to date, and their paths do not change, so they keep their settings. To update them: `brew upgrade`.
* **Another engine from Homebrew.** Nibbler-NG does not look for it. Choose Engine > Choose engine..., press Shift-Command-G, type `/opt/homebrew/bin` and press Return, then select the engine and click Open. A link in your home folder works too, since the Finder does not show `/opt`: `ln -s /opt/homebrew/bin/<engine> ~/<engine>`. Either way, Nibbler-NG remembers the real path of the file, in the folder of its version, under `/opt/homebrew/Cellar`, which `brew upgrade` deletes along with the old version: after an update of that engine, choose it again.
* **The network of Lc0.** Homebrew installs a network along with Lc0, which finds it by itself: the line `Found pb network file: ...` names it at startup.
* **A Mac with an Intel processor.** Homebrew is installed in `/usr/local` instead of `/opt/homebrew`: Nibbler-NG looks for the three engines there too, in `/usr/local/bin`, where the other engines from Homebrew also are. Homebrew has prebuilt engines for Apple Silicon only: on Intel, it builds them from their sources, which takes longer.
* **An older macOS.** Homebrew supports macOS 15 (Sequoia) and later. On macOS 13 or 14, which Nibbler-NG accepts, the Homebrew installer warns that the installation may fail, and there are no prebuilt engines: Homebrew builds them from their sources.
* **To remove them**: `brew uninstall lc0 stockfish fairy-stockfish`, or only those you installed.

## Extra engines

On Windows and on Linux, Nibbler-NG can install four more engines. All four are free software and have an Elo setting, so each is one more opponent for Play > Play against an engine... They are the official builds, unchanged, for any x64 processor. To keep the archive of Nibbler-NG light, they are provided separately: each release has an archive of these engines for Windows and one for Linux, about 185 MB each.

| Engine | Elo setting | At a chosen Elo | Good to know |
| --- | --- | --- | --- |
| [Arasan](https://www.arasanchess.org/) 26.1 | 1000 to 3450 | Uses almost its whole second | Nibbler-NG limits it by time: its limit is in milliseconds, not in nodes. Its own opening book is turned off, so that it analyses the openings too |
| [Fairy-Stockfish](https://fairy-stockfish.github.io/) 14 | 500 to 2850 | Uses its whole second | A Stockfish from 2021 that also plays chess variants, with a lower minimum Elo than Stockfish |
| [Gaia](https://github.com/jromang/gaiachess) 4.5.1 | 580 to 2640 | Plays instantly | On Linux, needs the ALSA sound library (`libasound.so.2`), present on desktop systems |
| [Velvet](https://github.com/mhonert/velvet-chess) 8.1.1 | 1225 to 3000 | Plays instantly | |

To install them:

1. **Choose Engine > Install the extra engines...** A box presents the four engines and says what will be downloaded, from where, and into which folder. Nothing is downloaded until you click.

   ![The box of Engine > Install the extra engines..., before the download](files/misc/screenshots/en/extra-engines-box.png)

2. **Click Download and install.** Nibbler-NG downloads the archive for your platform from the GitHub release of your version, and shows its progress. It then checks that the file is exactly the one this version expects, and unpacks it. A file that fails this check is deleted without being used. Cancel stops everything at any time, and nothing is changed.

   ![The same box once the engines are installed](files/misc/screenshots/en/extra-engines-done.png)

3. **That is all.** Without restarting Nibbler-NG, you will find the four engines in Engine > Choose known engine... and in the box of Play > Play against an engine... The first time you choose one, Nibbler-NG asks for its node limit, as for any new engine.

   ![Engine > Choose known engine..., with the four extra engines](files/misc/screenshots/en/known-engines.png)

Good to know:

* **Where they go.** Into the `engines` folder of your settings folder: `%APPDATA%\Nibbler-NG\engines` on Windows, `~/.config/Nibbler-NG/engines` on Linux. No administrator rights are needed, and each user of the computer installs their own.
* **Nothing to set.** Each engine tells Nibbler-NG the lowest and the highest Elo it accepts, and the box of the game shows them.
* **An Elo is a rough guide.** Each of these engines has its own scale (see [Play against an engine](README.md#play-against-an-engine) in the README).
* **By hand.** The same archives are attached to each release: `nibbler-ng-4.4.0-engines-windows.zip` and `nibbler-ng-4.4.0-engines-linux.tar.gz`. Unpacked into the folder of Nibbler-NG, the one that holds `nibbler-ng.exe` or `nibbler-ng`, an archive adds the same four engines the next time Nibbler-NG starts, for all users of that installation. On Linux: `tar -xzf nibbler-ng-4.4.0-engines-linux.tar.gz -C nibbler-ng-4.4.0-linux`, or `sudo tar -xzf nibbler-ng-4.4.0-engines-linux.tar.gz -C /opt/nibbler-ng` after `install.sh` for all users. `install.sh` replaces the folder of the previous installation: the engines you unpacked there go with it.
* **Updates.** Only stable releases, as for the included engines. A new version of an engine arrives with a new release of Nibbler-NG, whose `engines.json` names it. A new version of Nibbler-NG finds the extra engines you have already installed, since they are in your settings folder, each with its settings. If it offers other versions of these engines, the box of Engine > Install the extra engines... says so, and Download and install replaces them. Until then, an installed engine stays at its earlier version, under the name that the new `engines.json` gives it: Nibbler-NG never replaces it by itself. Engines unpacked by hand stay in the old folder of Nibbler-NG: unpack the archive of the new release into the new folder.
* **To remove an engine**, right-click it in Engine > Choose known engine..., which removes its settings, then delete its folder in `engines`. An extra engine you have never chosen disappears from both lists as soon as its folder is deleted. One you have used also has an entry in the `engines.json` of the settings folder, which keeps it in the lists until that right-click. To remove all four, do the same for each, then delete the folder `engines` of your settings folder.
* **macOS.** There is no such archive for macOS, and no such entry in the Engine menu. Fairy-Stockfish is in Homebrew, and Nibbler-NG finds it there (see [macOS](#macos)).
* **Why these four.** An extra engine must announce `UCI_LimitStrength` and `UCI_Elo`, the two settings of the UCI protocol for an Elo, the first ones that Play > Play against an engine... looks for (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md). It must also be free software, in a stable version, built by its author for Windows and for Linux, published at a stable address, and run on any x64 processor. Arasan, Fairy-Stockfish, Gaia and Velvet meet all these conditions. Engines that set their strength another way, or that are built for one platform only, are left out, whatever their merits: for many more engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **The four engines.** Each one has its folder in `engines`:

| Engine | Version | Licence | `UCI_Elo` announced | Official build | Folder |
| --- | --- | --- | --- | --- | --- |
| [Arasan](https://github.com/jdart1/arasan-chess) | 26.1 | MIT | 1000 to 3450 | The whole archive, of which Nibbler-NG lists `arasanx-64` | `arasan` |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) | 14 | GPL v3 | 500 to 2850 | `x86-64` | `fairy-stockfish` |
| [Gaia](https://github.com/jromang/gaiachess) | 4.5.1 | GPL v3 | 580 to 2640 | `compat` | `gaia` |
| [Velvet](https://github.com/mhonert/velvet-chess) | 8.1.1 | GPL v3 | 1225 to 3000 | `nopopcnt` | `velvet` |

* **First use.** The first time you choose an extra engine, Nibbler-NG adds it to the `engines.json` of the settings folder, and a box asks for its node limit. When Nibbler-NG itself is launched for the first time, it neither starts an extra engine nor asks for its node limit, even if the archive was unpacked by hand beforehand: only the included engines have their boxes then.
* **Their settings.** Two entries of the `engines.json` of the `engines` folder carry settings, copied to your own `engines.json` on first use. Arasan has four. Its option `OwnBook` is set to `false`: with its own book, Arasan answers at once in any position of that book, without a search, and the analysis of an opening would show nothing. It is also limited by time, as with Engine > Limit by time instead of nodes (`limit_by_time`): Arasan ignores the `nodes` of a `go` command, and searched about 3,000 nodes whatever the number requested, from 1 to 10,000,000. For Arasan, the numbers in Engine > Limit - normal and in Engine > Limit - auto-eval / play, and those in the box of its first use, are therefore milliseconds: 10,000 is ten seconds per search. This is why its limit for automatic analysis and play (`search_nodes_special`) is set to 10,000, and its MultiPV to 3: without a MultiPV in its entry, Nibbler-NG would take it for a new engine and give it its 10,000,000, which would be close to three hours per move. Gaia is started with `--no-gui`: its executable is also a chess program with a board of its own, and this argument keeps only the engine. When it starts, Gaia writes two `info string` lines to its error output, about the way it shares its network in memory: they are not errors.
* **At a chosen Elo.** Each move is requested with `go movetime 1000`, as for Stockfish. Fairy-Stockfish uses the whole second and Arasan about 0.85 seconds. Gaia and Velvet answer in a few milliseconds.
* **Our tests.** On Linux, with the official builds, each engine on a single thread, with the rough test of [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md: a position where a knight can take a hanging queen, played 12 times per setting at 0.3 seconds per move. The last column gives the result of the same position, searched 6 times after a limited move, with only `UCI_LimitStrength` set back to `false`:

| Engine | Queen taken at its lowest Elo | At a higher Elo | Queen taken once the limit is removed |
| --- | --- | --- | --- |
| Arasan 26.1 | 6 times out of 12 at 1000 | 11 out of 12 at 1300 | 6 out of 6 |
| Fairy-Stockfish 14 | Never at 500 | 12 out of 12 at 1320 | 6 out of 6 |
| Gaia 4.5.1 | 12 out of 12 at 580 | 12 out of 12 at 1320 | 6 out of 6 |
| Velvet 8.1.1 | 12 out of 12 at 1225 | 12 out of 12 at 1320 | 6 out of 6 |

* **What this test does not say.** It looks at one blunder, not at a game: we played no match, and it does not rank these engines. It shows that the same number does not mean the same thing from one engine to the next, and that each of the four recovers its full strength for analysis.
* **What they need.** On Linux, Arasan and Gaia need glibc 2.34 or later and Fairy-Stockfish glibc 2.29 or later, which is older than what the included Stockfish needs. Arasan also needs the C++ library of the system (`libstdc++.so.6`) and Gaia the ALSA sound library (`libasound.so.2`). Velvet needs nothing. On Windows, the four executables only use libraries that come with Windows, so their entries have no `requires`.
* **Licences and sources.** Arasan is under the MIT licence: its folder holds its licence (`LICENSE`) and the rest of its official archive, and its sources are in its repository. Fairy-Stockfish, Gaia and Velvet are under the GPL v3, like Nibbler-NG: the folder of each holds its sources in `src`, at the commit of the version, with its licence (`src/Copying.txt` for Fairy-Stockfish, `src/LICENSE` for the two others).
* **What is missing from the sources of Gaia.** Two files are built into the executable of Gaia but are not in its sources: its network, under the GPL v3, and its 3- and 4-piece endgame tablebases, under the MIT licence. Its author publishes them on Hugging Face, and `src/README.md` and `src/build.rs` explain how to build Gaia with them:

| File | Licence | Bytes | SHA256 | Where |
| --- | --- | --- | --- | --- |
| `gaianet-t7-t8.bin` | GPL v3 | 113,250,512 | `8f8043fa7b58339b05e69764a529c1a4729d7c5e1a051f43cfa6ad7a3eddc5ea` | [gaiachess-networks](https://huggingface.co/jromanghf/gaiachess-networks) |
| `tb34-v3.gtpk` | MIT | 19,825,924 | `f2f19d2ef3024ab96d9c28090f33b81b7866620f97749d866b91bd58d2fbb24e` | [gaiatb-tb34](https://huggingface.co/datasets/jromanghf/gaiatb-tb34) |

* **Provenance.** As for the included engines, `release.sh` checks the official files against the SHA256 of `files/scripts/engines.lock`, which also gives their official addresses and the commits of the sources (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md): Nibbler-NG vouches for where the engines come from, not for how they were built.
* **Nothing leaves your machine.** Gaia announces an option `OnlineTB`, for endgame tablebases read online, off by default. Nibbler-NG does not set it.
* **More details**, on how Nibbler-NG finds them, the download from the menu and its check, what the installation refuses, how to use another address, and what happens when it fails: [Extra engines](TECHNICAL.md#extra-engines) in TECHNICAL.md.

## Maia networks included

Nibbler-NG comes with the nine networks of [Maia](https://maiachess.com), a project of the University of Toronto. They are networks for Lc0, each trained on the games of Lichess players of a given rating, from 1100 to 1900, to play as those players do. Play > Play against an engine... lists them as one more engine, `Maia`, when Nibbler-NG knows an Lc0 (see [Play against an engine](README.md#play-against-an-engine) in the README).

* **Which Lc0.** Lc0 0.31 or later, in a file whose name contains `lc0`: the one included on Windows, the one from Homebrew on macOS, the one that `install_lc0.sh` builds on Linux, where none is included (see [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)), or your own. Maia needs the `ClearTree` option of Lc0, which Lc0 has had since version 0.31 and only announces when it is started with `--show-hidden`: Nibbler-NG passes that flag to an engine whose file name contains `lc0`. Lc0 0.32.1 has it: it is the version included in the Windows archive, the one that `install_lc0.sh` builds, and the one Homebrew had in December 2026. Without `ClearTree`, the box says so when you click `Maia`, and only offers the other engines.
* **Which network.** There is one network for every 100 points, from 1100 to 1900, and the one nearest to the Elo you type plays: 1240 gives the network 1200, 1250 the network 1300. The status bar names it.
* **How a network plays.** With a limit of 1 node (`go nodes 1`), that of its authors: "a nodes limit of 1 is what we use". The network gives the move it considers the most likely, without any search, so the same position always gets the same move. The opening book varies the first moves. Play > Temperature varies the later ones, at some cost to their quality: at 1.0, in two series of 16 games, the network 1100 answered 1. e4 with four then five different moves, e5 most often (12 then 6 times), and at 0, with e5 in all 12 games.
* **A label, not a rating.** The number of a network is the rating of the players it learnt from, not its own rating. The authors add: "the models are also stronger than the rating they are trained on since they make the _average_ move of a player at that rating". On Lichess, their bots `maia1`, `maia5` and `maia9` use the networks 1100, 1500 and 1900 with an opening book: on 12 December 2026, they were rated 1477, 1419 and 1618 in blitz, and 1500, 1644 and 1759 in rapid.
* **Your network stays yours.** Lc0 uses a Maia network for the moves of the game only. Before any analysis, it goes back to its own network, the one you chose in Engine > Weights or the one it finds by itself, and no Maia network is ever saved in its settings.
* **Where.** `networks/maia`, in the folder of the application, the one that holds the opening book (see [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md): the nine networks, `maia-1100.pb.gz` to `maia-1900.pb.gz`, their licence (`LICENSE`) and a `README.md` on their provenance. The box only considers the files named `maia-<number>.pb.gz` that it finds there: their numbers give the bounds of the Elo, and the network that plays.
* **Out of the reach of Lc0.** Left to itself, Lc0 looks for a network next to its own executable, and takes the most recent file it finds. The Maia networks are kept in the folder of the application, where Lc0 does not look: it never loads one by itself, only for a game against Maia.
* **No network below 1100.** Maia has no network for Lc0 below 1100. Maia-2 and Maia-3, the later models of the same team, are not networks for Lc0: they run with Python and PyTorch, which Nibbler-NG does not include. Maia-3 runs as an engine of its own, which you can install yourself (see [Other engines](#other-engines)).
* **Size.** The nine networks take up 11.6 MB, in the archives as well as once extracted: they are already compressed.
* **Licence and authors.** The networks are free software under the GPL v3, like Nibbler-NG. GPL-3.0 is the licence of the repository of their authors, whose `LICENSE` file is in the folder, unchanged. They are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, who publish them in the repository [maia-chess](https://github.com/CSSLab/maia-chess). That repository also holds the code that trained them. The authors ask that their paper be cited: [Aligning Superhuman AI with Human Behavior: Chess as a Model System](https://arxiv.org/abs/2006.01855) (KDD 2020).
* **Provenance.** The files are those of release v1.0 of the repository [CSSLab/maia-chess](https://github.com/CSSLab/maia-chess), unchanged, and identical to those of its `maia_weights` folder.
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

To compare them with the authors' files, in an empty folder:

```sh
for n in 1100 1200 1300 1400 1500 1600 1700 1800 1900
do
    curl -sSLO "https://github.com/CSSLab/maia-chess/releases/download/v1.0/maia-$n.pb.gz"
done
sha256sum maia-*.pb.gz
```

**More details**, on the `Maia` line of the box, what is sent to Lc0 for each move of a game against Maia, and the role of `ClearTree`: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

## Setting up an engine

The Engine menu covers the common settings: threads, hash, MultiPV, the Syzygy path, the weights file (Lc0 WeightsFile, Stockfish EvalFile), the backend and the other options of Lc0, such as Contempt and Score Type, and the limits. Engine > Limit - normal is the limit for analysis (Ctrl/Cmd+U for unlimited), Engine > Limit - auto-eval / play the one for automatic analysis and play, in nodes or, with Engine > Limit by time instead of nodes, in milliseconds. A game at a chosen strength has its own limit (see [Play against an engine](README.md#play-against-an-engine) in the README). To get the most out of a traditional engine such as Stockfish, set MultiPV to 1, and Threads and Hash as high as your computer allows. With a graphics card, 2 threads are usually enough for Lc0, and more can make it weaker.

Each engine has its own settings, kept between sessions: Engine > Choose known engine... restores those of the engine you choose. An entry of the Engine menu changes a setting of the engine in use, and the status bar shows in blue the line sent to it, such as `setoption name Threads value 4`. If that engine does not have the option, nothing is sent, and the status bar says so, for example `Hash not known by this engine`. When nothing is ticked in a submenu, the engine keeps its own default.

| Entry | What it does |
| --- | --- |
| Choose engine... | Starts the engine whose executable you choose, any UCI engine. For a new engine, a box asks for its node limit |
| Choose known engine... | Goes back to an engine already used, with its own settings. A right-click removes the settings of an engine |
| Install the extra engines... | On Windows and Linux, installs four engines to play against (see [Extra engines](#extra-engines)) |
| Weights | The network of Lc0 (Lc0 WeightsFile..., option `WeightsFile`) or of Stockfish (Stockfish EvalFile..., option `EvalFile`). `Set to <auto>` lets the engine find its own again |
| Backend | For Lc0, what runs its network: the processor (`blas`, `eigen`, `onednn`) or a graphics card (`cuda`, `dx12`, `metal`, `opencl`...). Each build of Lc0 has only some of them: change it only if you know which one yours needs |
| Choose Syzygy path... | The folder of your Syzygy tablebases, or several (option `SyzygyPath`, see [Syzygy tablebases](#syzygy-tablebases)). With Unset, the engine no longer uses them |
| Limit - normal | The limit for analysis: from 1 to 1,000,000,000 nodes, or Unlimited (Ctrl/Cmd+U). Up slightly and Down slightly (Ctrl/Cmd+= and Ctrl/Cmd+-) move to the next value |
| Limit - auto-eval / play | The limit for automatic analysis and play, from 1 to 1,000,000,000 nodes. Up slightly and Down slightly: Ctrl/Cmd+] and Ctrl/Cmd+[ |
| Limit by time instead of nodes | Both limits become milliseconds, sent as `go movetime` |
| Threads | From 1 to 128 (option `Threads`). Warning about threads says why 2 are usually enough for Lc0 with a graphics card |
| Hash | The memory of the search, from 1 GB to 120 GB, or 0 GB for 1 MB (option `Hash`). I want other hash options! says where to set another value: in `engines.json` |
| MultiPV | How many lines the engine shows, from 1 to 5 (option `MultiPV`). Not for Lc0, which keeps 500 to show all its moves |
| Contempt Mode, Contempt | Lc0 only: its WDL contempt, for analysis. Contempt Mode sets the side it applies to (White analysis, Black analysis), and Contempt the simulated Elo advantage of that side, from -250 to 250 |
| WDL Calibration Elo | Lc0 only: the rapid Elo of that side, from 2000 to 3600, by which Lc0 adjusts its chances of win, draw and loss. Use default WDL turns this off. It does not weaken Lc0 |
| WDL Eval Objectivity | Lc0 only: Yes gives an objective evaluation, No the one that Lc0 uses internally, contempt included |
| Score Type | Lc0 only: the type of evaluation it gives, `WDL_mu`, the default in Nibbler-NG, or `centipawn` |
| Custom scripts | Sends files of UCI commands of your own to the engine. They are in the `scripts` folder of the settings folder, which Show scripts folder opens |
| Restart engine | Restarts the engine in use |
| Soft engine reset | Stops the search and tells the engine that a new game starts (`ucinewgame`), without restarting it |

By default, Lc0 starts with White analysis, a Contempt of 0, Use default WDL and No: there is no contempt until you set one. GM Matthew Sadler explains how he sets up the contempt of Lc0 in Nibbler, in `engines.json`: [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024). He also explains that contempt does not change the evaluation of a position by itself: it takes effect as Lc0 searches deeper, from about 10,000 nodes per move, far above the limit of 1 node that a new engine starts with.

Any other UCI option goes in `engines.json`: see [Settings files](TECHNICAL.md#settings-files). The options of Lc0 are listed on its page [Engine parameters](https://lczero.org/play/configuration/flags/), those of Stockfish on [UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html). Other pages on both engines: [Going further](#going-further).

Lc0 also reads an `lc0.config` file placed in the same folder as its executable, which holds command-line flags, one per line (`#` starts a comment).

**A new engine.** Its entry starts with a limit of 1 node for Engine > Limit - normal (`search_nodes`) and of 10,000 nodes for Engine > Limit - auto-eval / play (`search_nodes_special`). Nibbler-NG treats an engine as Leela-like when the name it gives (UCI `id name`) contains one of the words of the `leelaish_names` key of `config.json`: Lc0, Leela and Ceres. When it starts any other engine whose entry has no MultiPV yet, it sets its MultiPV to 3 and its limit for automatic analysis and play to 10,000,000 nodes. With Engine > Limit by time instead of nodes (`limit_by_time`), both limits are milliseconds, sent to the engine as `go movetime`. A game at a chosen strength has its own limit (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md).

**What is sent to the engine.** Dev > List sent options lists the options sent to the engine in use, with their values. Dev > Logging > Use logfile... writes the exchanges with the engine to a file, where the lines sent to the engine start with `-->`. Dev > Show log shows what the engine writes to its error output, with the messages of Nibbler-NG.

**Lc0 and memory.** Lc0 can run out of memory if a search goes on for too long. Set a node limit in Engine > Limit - normal, for instance 10,000,000.

**An engine that quits.** If the engine quits without being asked to (a crash, its process killed), Nibbler-NG halts the analysis and says so once: `The engine has quit unexpectedly.` Engine > Restart engine starts it again.

## To download yourself

The following work with Nibbler-NG too, but you download them yourself.

### Other engines

Any UCI engine works: choose its executable with Engine > Choose engine... Nibbler-NG can install four of them for you (see [Extra engines](#extra-engines)). Here are a few other free ones, under the GPL v3 licence:

* [Rodent IV](https://chessengeria.eu/post/final-rodent-review), in its final version, for Windows, Linux and macOS: its personalities play in the style of famous players (Tal, Morphy, Petrosian...)
* [Texel](https://github.com/peterosterlund2/texel), prebuilt for Windows and Linux
* [Berserk](https://github.com/jhonnold/berserk), one of the strongest, prebuilt for Windows

[Maia-3](https://github.com/CSSLab/maia3), a later model of the Maia team, plays like human players of the Elo you choose. It is free software under the AGPL v3 licence, but it does not come prebuilt: it runs with Python and PyTorch, and downloads its model from Hugging Face the first time it starts (see its README). Once it is installed, choose its program, such as `maia3-5m`, in Engine > Choose engine...: `which maia3-5m` gives its path on Linux and macOS, `where maia3-5m` on Windows.

To find others, the [CCRL](https://www.computerchess.org.uk/ccrl/4040/) rating list ranks the engines it has tested.

In Play > Play against an engine..., the box relies on the settings that the engine announces when it starts, and uses the first of these it finds: `UCI_LimitStrength` with `UCI_Elo`, the usual pair, then `Elo` with `SelfElo` and `OppoElo`, those of Maia-3, then `Skill Level`, a level of the engine's own and not an Elo. An engine that announces none of them plays at full strength, and the box says so. Details: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

### Networks and builds of Lc0

The included Lc0 runs on the processor, and so does the one that `install_lc0.sh` builds on Linux. The project lists its [best networks](https://lczero.org/play/networks/bestnets/) by size: choose the largest one your hardware can handle, knowing that only the medium and small ones suit a processor, then load it with Engine > Weights > Lc0 WeightsFile... With a graphics card, the [releases of Lc0](https://github.com/LeelaChessZero/lc0/releases) offer Windows builds that use it: `gpu-nvidia-cuda` for NVIDIA cards, and `onnx-dml` for any card that supports DirectX 12.

### Syzygy tablebases

[get-tablebases](https://github.com/deuza/get-tablebases), by the maintainer of Nibbler-NG, downloads them from the Lichess mirror, checks their MD5 and resumes an interrupted download. Each link below opens its script on GitHub, where the "Download raw file" button, at the top right of the script, saves it. Put it where you want the tablebases, then run it from that folder:

* **Windows**: [get-tablebases.ps1](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.ps1), in PowerShell, with `powershell -ExecutionPolicy Bypass -File .\get-tablebases.ps1`
* **Linux and macOS**: [get-tablebases.sh](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.sh), in a terminal, with `sh get-tablebases.sh`

It asks which ones you want: they take 938 MiB up to 5 pieces, 150 GiB up to 6 pieces, and 16.87 TiB up to 7 pieces. They go into a `Syzygy` folder, next to the script. Then choose that folder in Engine > Choose Syzygy path...

## Going further

To learn more about Lc0 and Stockfish, the two main engines of Nibbler-NG, and to get more out of them.

### Lc0

* [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024): GM Matthew Sadler sets Lc0 up in Nibbler, step by step, to make it play for a win
* [GM Matthew Sadler on WDL contempt](https://lczero.org/blog/2024/03/gm-matthew-sadler-on-wdl-contempt/) (2024): the Lc0 team looks back at his videos, and gives the settings it recommends since Lc0 0.31
* [Engine Chess](https://matthewsadler.me.uk/category/engine-chess/): engine games, explained by the same grandmaster
* [FAQ](https://lczero.org/play/faq/): Lc0 with or without a graphics card, the choice of a network, Lc0 or Stockfish
* [Best networks](https://lczero.org/play/networks/bestnets/): which network for which hardware
* [Engine parameters](https://lczero.org/play/configuration/flags/): all the options of Lc0
* [Technical explanation](https://lczero.org/dev/wiki/technical-explanation-of-leela-chess-zero/): how Lc0 searches, and what N, P, V, Q and U are, the figures of Display > Infobox stats
* [Transformer Progress](https://lczero.org/blog/2024/02/transformer-progress/) (2024): how its networks came to see the whole board at once
* [Blog](https://lczero.org/blog/): its news, and its matches against grandmasters, in which it starts a knight down
* [Leela Chess Zero](https://en.wikipedia.org/wiki/Leela_Chess_Zero), on Wikipedia: its history since 2018

### Stockfish

* [FAQ](https://official-stockfish.github.io/docs/stockfish-wiki/Stockfish-FAQ.html): what an evaluation of +1 means, the settings for the best analysis, what the depth means
* [UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html): all the options of Stockfish
* [Useful data](https://official-stockfish.github.io/docs/stockfish-wiki/Useful-data.html): what Threads, Hash, MultiPV and the Syzygy tablebases are worth, measured in Elo
* [Introducing NNUE Evaluation](https://stockfishchess.org/blog/2020/introducing-nnue-evaluation/) (2020): its neural network, designed to run on the processor
* [NNUE](https://official-stockfish.github.io/docs/nnue-pytorch-wiki/docs/nnue.html): that network in depth, for programmers
* [Fishtest](https://official-stockfish.github.io/docs/fishtest-wiki/Home.html): how each change is tested in games, on the computers of volunteers, yours too if you like
* [Blog](https://stockfishchess.org/blog/): what each version brings
* [Stockfish](https://en.wikipedia.org/wiki/Stockfish_%28chess%29), on Wikipedia: its history since 2008

### On another computer

[proxy_lc0](https://github.com/deuza/proxy_lc0) and [proxy_stockfish](https://github.com/deuza/proxy_stockfish), by the maintainer of Nibbler-NG, run the engine on another computer, over SSH, and Nibbler-NG uses it as if it were on yours: Lc0 on a Mac or a PC with a graphics card, Stockfish on a server with many cores. Once the proxy is set up, as its README explains, choose its program in Engine > Choose engine...

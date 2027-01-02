# Nibbler-NG: engines

**English** | [Français](ENGINES.fr.md)

This document covers the engines of Nibbler-NG: the included engines, the extra engines and the Maia networks. It explains how to get Lc0 and Maia on Linux, why no engine is included on macOS and how to install some with Homebrew, how to set up an engine, what you can download yourself, and where to learn more about Lc0 and Stockfish. The [README](README.md) explains how to install and use Nibbler-NG, and [TECHNICAL.md](TECHNICAL.md) how it works internally. Menu names are those of the English menus.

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
| [Lc0](https://lczero.org/) | Included (0.32.1) | Offered by `install_linux.sh`, built on your computer (0.32.1) | `brew install lc0` |
| [Stockfish](https://stockfishchess.org/) | Included (19) | Included (19) | `brew install stockfish` |
| [Maia](https://maiachess.com) | With the included Lc0 | With Lc0, once it is built | With Lc0 from Homebrew |
| Extra engines | [Arasan](https://www.arasanchess.org/), [Fairy-Stockfish](https://fairy-stockfish.github.io/), [Gaia](https://github.com/jromang/gaiachess) and [Velvet](https://github.com/mhonert/velvet-chess): Engine > Install the extra engines... | The same four, from the same menu | Fairy-Stockfish only: `brew install fairy-stockfish` |

On Windows and Linux, this Lc0 only uses the processor, even if you have a graphics card, and is much slower there than Stockfish. For a fast analysis, choose Stockfish (Engine > Choose known engine...) or, on Windows, a build of Lc0 that uses your card (see [Networks and builds of Lc0](#networks-and-builds-of-lc0)). Maia, however, needs Lc0, and this one is enough.

The engines you can play against at the Elo you choose, in Play > Play against an engine..., sorted by lowest Elo:

| Engine | Elo | Where |
| --- | --- | --- |
| Fairy-Stockfish | 500 to 2850 | Extra engine, and Homebrew on macOS |
| Gaia | 580 to 2640 | Extra engine |
| Arasan | 1000 to 3450 | Extra engine |
| Maia | 1100 to 1900 | Networks included, for use with Lc0 |
| Velvet | 1225 to 3000 | Extra engine |
| Stockfish | 1320 to 3190 | Included, and Homebrew on macOS |

Lc0 itself has no Elo setting: it plays at full strength. An Elo is a rough guide: each engine has its own scale (see [Play against an engine](README.md#play-against-an-engine) in the README).

## Engines included

The Windows and Linux archives come with engines, so that Nibbler-NG can analyse as soon as it starts. These engines are the official builds, unchanged, chosen to run on almost any x64 processor, without a graphics card.

| Archive | Engines | In the `engines` folder |
| --- | --- | --- |
| Windows | [Lc0](https://lczero.org/) 0.32.1, CPU build (DNNL), with network 791556, and [Stockfish](https://stockfishchess.org/) 19 | `lc0`, `stockfish` |
| Linux | [Stockfish](https://stockfishchess.org/) 19 | `stockfish` |

* **First launch.** As long as you have not chosen an engine, Nibbler-NG starts the first engine in the table above that can run: Lc0 on Windows, Stockfish on Linux. If Lc0 is already built on Linux by then, Nibbler-NG starts it instead of Stockfish. It then asks for the node limit of each engine that can run, one box per engine, beginning with the one it has started (see [Safe defaults](README.md#safe-defaults) in the README). After that, to switch to another engine, choose it in Engine > Choose known engine..., where each engine is listed with its name and its folder. An engine you have chosen is never replaced.
* **The boxes of the first launch.** When the box of an engine appears, that engine gets an entry in the settings of Nibbler-NG. The `engines.json` of the settings folder is written each time you choose a value, and when Nibbler-NG closes. Each box gives the folder, the file and the name of its engine (`Stockfish 19, bundled with Nibbler-NG`, for instance), then offers 1, 1,000, 10,000, 100,000, 1,000,000 and 10,000,000 nodes, or Unlimited, and a field for any other number. It marks the number that Nibbler-NG recommends for this engine (see [Setting up an engine](#setting-up-an-engine)). If you close a box without choosing (Escape), its engine keeps a limit of 1 node, the next boxes wait until you first choose their engines, and the opening book is not offered.
* **Lc0 on Windows** needs the Microsoft Visual C++ Redistributable (x64). Without it, Nibbler-NG starts Stockfish instead and says which files are missing. Download the Redistributable from the Microsoft [download page](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist), or use the permanent link to the latest x64 version: <https://aka.ms/vc14/vc_redist.x64.exe>. Once it is installed, choose Lc0 in Engine > Choose known engine... A Redistributable that is already installed may be too old for Lc0: if Lc0 still does not start, install the latest one from the same page.
* **Stockfish on Linux** needs glibc 2.35 or later (`ldd --version` shows yours).
* **Lc0 on Linux.** The Linux archive does not include Lc0, but it includes the script that builds it on your computer, `install_lc0.sh` (see [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)).
* **macOS.** The macOS version includes no engine: Nibbler-NG uses those you install with Homebrew (see [macOS](#macos)).
* **Your own engines and networks** work too: choose them with Engine > Choose engine... and Engine > Weights.
* **Stockfish as a referee.** With Play > Show evaluation during the game, Stockfish also evaluates your games against an engine, whichever engine you play (see [Evaluation during a game against an engine](README.md#evaluation-during-a-game-against-an-engine) in the README). Nibbler-NG uses the one that it includes, or the one from Homebrew on macOS. If there is neither, it uses one that you have already chosen in Engine > Choose engine..., as long as the name of its file starts with `stockfish`.
* **The list of known engines**, in Engine > Choose known engine..., follows what is on your disk. An engine whose file you delete leaves the list by itself, within a second or so, and comes back with its settings if its file does. Under its name, the list gives the Elo that it accepts in Play > Play against an engine..., such as `Elo 1320 to 3190`, if it has an Elo setting. For an engine that you added yourself, this appears once Nibbler-NG has started it. For an engine that Nibbler-NG finds by itself, the list also gives the recommended limit for analysis, such as `10,000,000 nodes recommended`. A right-click removes an engine from the list, along with its settings, unless it is in use. It deletes no file. If the engine is one that Nibbler-NG finds by itself (an included engine, an [extra engine](#extra-engines), Lc0 built by `install_lc0.sh` or an engine from Homebrew), its name then moves to the last line of the box: click that line to put the engines it names back in the list.
* **Updates.** Only stable releases of the engines are included, never release candidates or development builds. Nibbler-NG never updates the engines it includes: a new version of an engine arrives with a new release of Nibbler-NG. The folders of the engines have no version number in their names, so an engine keeps its settings when a new release is installed in the same place. `install_linux.sh` does this when you make the same choice, for all users or for you only.
* **A new release in another folder.** Nibbler-NG remembers the full path of each engine in `engines.json`, and that of the engine in use under `path` in `config.json`. A new release extracted into another folder (each archive has a folder named after its version) therefore keeps starting the engine of the old folder as long as it exists, and says "Engine not found..." once the old folder is deleted. Choose the engine of the new folder in Engine > Choose known engine...: Nibbler-NG asks for its node limit, as for any new engine. Its other settings (Threads, Hash, the Syzygy path...) are the default ones: set them again. Those of the old engine are still in `engines.json`, under its path. The included opening book, which Nibbler-NG remembers by its type and not by its path, is found again without this step.
* **Licences and sources.** Lc0 and Stockfish are free software under the GPL v3, like Nibbler-NG. The `stockfish` folder holds the licence (`Copying.txt`) and the sources of Stockfish, as the Stockfish project publishes them, without its network, `nn-1a298aa575a0.nnue`, which is built into the executable. Building Stockfish (`make build`) downloads this network from the Stockfish project and checks it, with `scripts/net.sh`. The `lc0` folder holds the licence of Lc0 (`COPYING`), those of the libraries it comes with (DNNL under the Apache 2.0 licence, mimalloc under the MIT licence), and the sources of Lc0 0.32.1 in `lc0/src`.
* **Provenance.** `release.sh` downloads the official archives of the engines from the addresses given in `files/scripts/engines.lock`, and checks them against the SHA256 checksums given there (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md). Nibbler-NG vouches for where the engines come from, not for how they were built.
* **More details** on the `engines` folder and its `engines.json`, the files that Lc0 needs on Windows, and where Nibbler-NG looks for the engines from Homebrew and, on Linux, for Lc0 once it is built: see [Engines included](TECHNICAL.md#engines-included) in TECHNICAL.md.

## Lc0 and Maia on Linux

The Lc0 project publishes no Linux build, and Debian has no package for it, so the Linux archive does not include Lc0. It includes the script `install_lc0.sh`, which builds Lc0 0.32.1 on your computer in a few minutes, and puts it in your settings folder, in `~/.config/Nibbler-NG/lc0`, with network 791556. Maia needs nothing more: its nine networks come with Nibbler-NG.

1. **Say yes to `install_linux.sh`.** Once Nibbler-NG is installed, the script offers to add Lc0. To add it later, or if you extracted the archive by hand, run `install_lc0.sh`, in the `engines` folder of Nibbler-NG, from your own account and not as root: `bash /opt/nibbler-ng/engines/install_lc0.sh` if Nibbler-NG is installed for all users, or `bash ~/.local/share/nibbler-ng/engines/install_lc0.sh` if it is installed for you only.
2. **Let it install what the build needs.** If packages are missing, the script shows the command that installs them, and only runs it, with `sudo`, if you answer yes. It does this on Debian, Ubuntu, Fedora, Arch Linux, openSUSE, and the distributions based on them, such as Linux Mint or Manjaro. On another distribution, it says what is missing, for root to install it. Without `sudo`, it gives the command for root to run. On Debian or Ubuntu, the command is `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`.
3. **Let it work.** The script asks for confirmation before replacing an earlier build of Lc0. It then downloads the official Windows archive of Lc0 0.32.1, checks it against its SHA256 and extracts the network. Next, it fetches the sources of Lc0 and builds them for your processor. Finally, it tests the new build by asking it for a move, and only then puts it in place.
4. **Choose Lc0 or Maia.** If you start Nibbler-NG for the first time, it starts Lc0 by itself. Otherwise, Lc0 is now in Engine > Choose known engine..., as `Lc0 0.32.1, built by install_lc0.sh`, and `Maia` is in the box of Play > Play against an engine... (see [Maia networks included](#maia-networks-included)), even if Nibbler-NG was already running. The first time you choose Lc0, Nibbler-NG asks for its node limit, as for any new engine.

Good to know:

* **A stronger network**: see [Networks and builds of Lc0](#networks-and-builds-of-lc0).
* **Updating Nibbler-NG** does not remove Lc0, which is in your settings folder. `install_linux.sh` leaves it as it is, unless the new version of Nibbler-NG is made for another version of Lc0: it then offers to build that one.
* **On a shared computer**, Lc0 is built for one account: each user who wants it runs `install_lc0.sh` from theirs.
* **Keep OpenBLAS.** Once built, Lc0 needs the OpenBLAS library to run: if you remove the packages of the build, keep that one (`libopenblas0` on Debian and Ubuntu).
* **To remove Lc0**, choose another engine if it is in use, then delete the folder `~/.config/Nibbler-NG/lc0`: Lc0 leaves the list by itself. Its settings stay, in case you build it again. To remove them too, right-click Lc0 in Engine > Choose known engine... before you delete its folder.
* **More details** on what the script checks, downloads and builds: see [Installation scripts](TECHNICAL.md#installation-scripts) in TECHNICAL.md.

## macOS

The macOS version includes no engine. Install Lc0, Stockfish and Fairy-Stockfish with [Homebrew](https://brew.sh/), and Nibbler-NG will find them.

**Why.** By default, macOS blocks an application downloaded from the internet unless its developer has signed it with an Apple Developer ID and Apple has notarized it. This check is called Gatekeeper (see [Safely open apps on your Mac](https://support.apple.com/en-us/102445), by Apple). Nibbler-NG has no such signature, which is why `install_mac.sh` builds it on your Mac. An engine downloaded with a web browser is subject to the same check, but Gatekeeper does not block those that come from Homebrew.

To install them:

1. **Install Homebrew**, on a Mac with Apple Silicon (for an Intel processor, see below). In the Terminal, run the command given on [brew.sh](https://brew.sh/): `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`. The installer waits for you to press Return before it starts, may ask for your password, and installs the Xcode Command Line Tools if they are missing.
2. **Add Homebrew to your `PATH`.** At the end, under `Next steps`, the installer gives the commands that do this: run them. Until then, the Terminal may not find `brew`.
3. **Install the three engines**: `brew install stockfish lc0 fairy-stockfish`.
4. **Start Nibbler-NG, or restart it.** As long as you have not chosen an engine, Nibbler-NG starts the Homebrew version of Lc0, then asks for the node limit of Lc0 and of Stockfish, one box per engine, as on Windows and Linux (see [Engines included](#engines-included)). The three engines then appear in Engine > Choose known engine..., as `Lc0 from Homebrew`, `Stockfish from Homebrew` and `Fairy-Stockfish from Homebrew`, and `Maia` appears in the box of Play > Play against an engine...

Fairy-Stockfish, one of the [extra engines](#extra-engines) on Windows and Linux, is also in Homebrew, in version 14.0.1, with the same Elo setting, from 500 to 2850. As on Windows and Linux, Nibbler-NG does not start it automatically. The first time you choose it, in Engine > Choose known engine... or in the box of Play > Play against an engine..., Nibbler-NG asks for its node limit.

Good to know:

* **With none of the three**, Nibbler-NG starts without an engine: choose one with Engine > Choose engine...
* **Updates.** To update the three engines, run `brew upgrade lc0 stockfish fairy-stockfish`, keeping only the names of those you installed. Their paths do not change, so they keep their settings.
* **Another engine from Homebrew.** Nibbler-NG does not look for it. Choose Engine > Choose engine..., press Shift-Command-G, type `/opt/homebrew/bin` and press Return, then select the engine and click Open. The Finder does not show `/opt`, so you can also create a link in your home folder, in the Terminal, then select that link: `ln -s /opt/homebrew/bin/<engine> ~/<engine>`. Either way, Nibbler-NG remembers the real path of the file, in the folder of its version, under `/opt/homebrew/Cellar`. `brew upgrade` deletes that folder along with the old version: after an update of that engine, choose it again.
* **The network of Lc0.** Homebrew installs a network along with Lc0, which finds it by itself: at startup, the line `Loading weights file from: ...` gives its file. Homebrew names this file `42850.pb.gz`, but as of December 2026, it holds network 753723.
* **A Mac with an Intel processor.** The installer of Homebrew refuses these Macs, with `Homebrew on macOS is only supported on Apple Silicon processors!` Download an engine yourself instead, such as [Stockfish](https://stockfishchess.org/download/), whose file for macOS holds a build for each of the two kinds of processors, then choose it with Engine > Choose engine... If macOS blocks it (see "Why" above), open System Settings > Privacy & Security, click Allow Anyway under Security, then choose the engine again and click Open Anyway (on macOS 13 and 14, Open). If your Mac already has Homebrew, in `/usr/local`, Nibbler-NG looks for the three engines there too, in `/usr/local/bin`, where the other engines from Homebrew also are. Homebrew has prebuilt engines for Apple Silicon only: on Intel, it builds them from their sources, which takes longer.
* **An older macOS.** Homebrew supports macOS 15 (Sequoia) and later. On macOS 13 or 14, which Nibbler-NG supports, the Homebrew installer warns that the installation may fail, and there are no prebuilt engines: Homebrew builds them from their sources.
* **To remove them**: `brew uninstall lc0 stockfish fairy-stockfish`, or only those you installed.

## Extra engines

On Windows and on Linux, Nibbler-NG can install four more engines. All four are free software and have an Elo setting, so each is one more opponent for Play > Play against an engine... They are the official builds, unchanged, for almost any x64 processor. To keep the archive of Nibbler-NG small, they are provided separately: each release has an archive of these engines for Windows and one for Linux, about 220 MB each.

| Engine | Elo setting | At a chosen Elo | Good to know |
| --- | --- | --- | --- |
| [Arasan](https://www.arasanchess.org/) 27.0 | 1000 to 3450 | Thinks for almost one second per move | Nibbler-NG limits it by time: its limit is in milliseconds, not in nodes. Its own opening book is turned off, so that it analyses the openings too |
| [Fairy-Stockfish](https://fairy-stockfish.github.io/) 14 | 500 to 2850 | Thinks for one second per move | Derived from Stockfish (2021 version), also plays chess variants, with a lower minimum Elo than Stockfish |
| [Gaia](https://github.com/jromang/gaiachess) 4.5.2 | 580 to 2640 | Finds its move at once | On Linux, needs the ALSA sound library (`libasound.so.2`), present on desktop systems |
| [Velvet](https://github.com/mhonert/velvet-chess) 8.1.1 | 1225 to 3000 | Thinks for almost one second per move, except for its first four moves | |

To install them:

1. **Choose Engine > Install the extra engines...** A box presents the four engines and says what will be downloaded, from where, and into which folder. Nothing is downloaded until you click.

   ![The box of Engine > Install the extra engines..., before the download](files/misc/screenshots/en/extra-engines-box.png)

2. **Click Download and install.** Nibbler-NG downloads the archive for your platform from the GitHub release of your version, and shows its progress. It then checks that the file is exactly the one this version expects, and unpacks it. A file that fails this check is deleted without being used. Cancel stops everything at any time, and nothing is changed.

   ![The same box once the engines are installed](files/misc/screenshots/en/extra-engines-done.png)

3. **That is all.** Without a restart, the four engines are now in Engine > Choose known engine... and in the box of Play > Play against an engine... The first time you choose one, Nibbler-NG asks for its node limit, as for any new engine.

   ![Engine > Choose known engine..., with the four extra engines](files/misc/screenshots/en/known-engines.png)

Good to know:

* **Where they go.** On Windows, into a folder of their own next to the included engines: `engines\extra`, in the folder that holds `nibbler-ng.exe`. If Nibbler-NG cannot write to its own folder, for instance in `C:\Program Files`, they go to `%APPDATA%\Nibbler-NG\engines`, in your settings folder, and the box says so. On Linux, they go to `~/.config/Nibbler-NG/engines`, in your settings folder, and each user of the computer installs their own. No administrator rights are needed.
* **Nothing to set.** Each engine tells Nibbler-NG the lowest and the highest Elo it accepts, and Play > Play against an engine... shows them.
* **An Elo is a rough guide.** Each of these engines has its own scale (see [Play against an engine](README.md#play-against-an-engine) in the README).
* **By hand.** The same archives are attached to each release: `nibbler-ng-4.7.0-engines-windows.zip` and `nibbler-ng-4.7.0-engines-linux.tar.gz`. Extract the archive for your platform into the folder of Nibbler-NG, the one that holds `nibbler-ng.exe` or `nibbler-ng`: the next time Nibbler-NG starts, it finds the same four engines, for all users of that installation. On Linux: `tar -xzf nibbler-ng-4.7.0-engines-linux.tar.gz -C nibbler-ng-4.7.0-linux`, or, after an installation for all users with `install_linux.sh`, `sudo tar -xzf nibbler-ng-4.7.0-engines-linux.tar.gz -C /opt/nibbler-ng`. `install_linux.sh` replaces the folder of the previous installation: the engines you extracted there are deleted with it.
* **Updates.** Only stable releases, as for the included engines. A new version of an engine arrives with a new release of Nibbler-NG, whose `engines.json` names it. If the new version of Nibbler-NG finds extra engines that you have already installed, each keeps its settings. If it offers other versions of these engines, the box of Engine > Install the extra engines... says so, and Download and install replaces them. Until then, an installed engine stays at its earlier version, under the name that the new `engines.json` gives it: Nibbler-NG never replaces an engine on its own.
* **A new release in another folder.** On Linux, the new version finds the extra engines again, since they are in your settings folder. On Windows, they stay in the folder of the version that installed them: in the new one, install them again from the menu, or copy the whole `extra` folder from the old `engines` folder to the new one. Nibbler-NG then asks for the node limit of each engine, as for any new engine. Engines extracted by hand stay in the old folder too: extract the archive of the new release into the new folder.
* **If you come from version 4.5.0 or earlier, on Windows.** The menu then put the engines in `%APPDATA%\Nibbler-NG\engines`. They still work there, and Nibbler-NG never deletes them. Once they are installed next to Nibbler-NG, the box says that you can delete this folder.
* **To remove an engine**, choose another one if it is in use, then delete its folder, shown in Engine > Choose known engine... It leaves the lists of engines by itself. Its settings stay in the `engines.json` of the settings folder, in case you install it again: Download and install, in the box of Engine > Install the extra engines..., brings it back, even though this box still says `They are installed.` To remove these settings too, right-click the engine in Engine > Choose known engine... before you delete its folder. To remove all four, delete the folder where the menu put them (see "Where they go"). To take an engine out of the lists without deleting anything, a right-click is enough (see [Engines included](#engines-included)).
* **macOS.** There is no archive of extra engines for macOS, and no entry for them in the Engine menu. Fairy-Stockfish is in Homebrew, and Nibbler-NG finds it there (see [macOS](#macos)).
* **Why these four.** An extra engine must announce `UCI_LimitStrength` and `UCI_Elo`, the two settings that the UCI protocol defines for an Elo. Play > Play against an engine... looks for these two first (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md). The engine must also be free software that runs on almost any x64 processor, in a stable version, built by its author for Windows and for Linux, and published at a stable address. Arasan, Fairy-Stockfish, Gaia and Velvet meet all these conditions. Engines that set their strength another way, or that are built for one platform only, are left out, whatever their merits: for many more engines of all levels, see [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **The four engines.** Each one has its own folder:

| Engine | Version | Licence | `UCI_Elo` announced | Official build | Folder |
| --- | --- | --- | --- | --- | --- |
| [Arasan](https://github.com/jdart1/arasan-chess) | 27.0 | MIT | 1000 to 3450 | The whole archive, of which Nibbler-NG lists `arasanx-64` | `arasan` |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) | 14 | GPL v3 | 500 to 2850 | `x86-64` | `fairy-stockfish` |
| [Gaia](https://github.com/jromang/gaiachess) | 4.5.2 | GPL v3 | 580 to 2640 | `compat` | `gaia` |
| [Velvet](https://github.com/mhonert/velvet-chess) | 8.1.1 | GPL v3 | 1225 to 3000 | `nopopcnt` | `velvet` |

* **First use.** The first time you choose an extra engine, Nibbler-NG adds it to the `engines.json` of the settings folder, and a box asks for its node limit. On first launch, Nibbler-NG neither starts an extra engine nor asks for its node limit, even if you have already extracted the archive by hand. Only the included engines get a box then.
* **Their settings.** Two of the four have settings in the `engines.json` of the `engines` folder, copied to your own `engines.json` on first use. Arasan has four. Its option `OwnBook` is set to `false`: with its own book, Arasan answers at once in any position of that book, without a search, and the analysis of an opening would show nothing. It is also limited by time, as with Engine > Limit by time instead of nodes (`limit_by_time`): Arasan ignores the `nodes` of a `go` command, and searched a few thousand nodes at most, whatever the number requested, from 1 to 10,000,000. For Arasan, the numbers in Engine > Limit - normal and in Engine > Limit - auto-eval / play, and those in the box of its first use, are therefore milliseconds, as that box says: 10,000 is ten seconds per search. This is why its limit for automatic analysis and play (`search_nodes_special`) is set to 10,000, and its MultiPV to 3. Without a MultiPV in its entry, Nibbler-NG would treat Arasan as a new engine and raise that limit to 10,000,000, which would be close to three hours per move. Nibbler-NG starts Gaia with `--no-gui`: the executable of Gaia is also a chess program with a board of its own, and this argument starts the engine alone. When it starts, Gaia writes two `info string` lines to its error output, about the way it shares its network and its endgame tablebases in memory: they are not errors.
* **At a chosen Elo.** Each move is requested with `go movetime 1000`, as for Stockfish. Fairy-Stockfish uses the whole second, Velvet about 0.9 seconds and Arasan about 0.85 seconds. Velvet plays its first four moves in a few milliseconds: then its option `SimulateThinkingTime`, which is on by default, makes it use its time. Gaia always answers in a few milliseconds.
* **Our tests.** This is the rough test of [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md, on Linux, with the official builds and a single thread per engine: a position where a knight can take a hanging queen, played 12 times per setting at 0.3 seconds per move. The last column gives the result of the same position, searched 6 times after a move at limited strength, with only `UCI_LimitStrength` set back to `false`:

| Engine | Queen taken at its lowest Elo | At a higher Elo | Queen taken once the limit is removed |
| --- | --- | --- | --- |
| Arasan 27.0 | 5 times out of 12 at 1000 | 10 out of 12 at 1300 | 6 out of 6 |
| Fairy-Stockfish 14 | Never at 500 | 12 out of 12 at 1320 | 6 out of 6 |
| Gaia 4.5.2 | 12 out of 12 at 580 | 12 out of 12 at 1320 | 6 out of 6 |
| Velvet 8.1.1 | 12 out of 12 at 1225 | 12 out of 12 at 1320 | 6 out of 6 |

* **What this test does not say.** It looks at one blunder, not at a game: we played no match, and it does not rank these engines. It shows that the same Elo does not mean the same thing from one engine to the next, and that each of the four recovers its full strength for analysis.
* **What they need.** On Linux, Arasan and Gaia need glibc 2.34 or later, and Fairy-Stockfish glibc 2.29 or later. The included version of Stockfish needs a later one than all three. Arasan also needs the C++ library of the system (`libstdc++.so.6`) and Gaia the ALSA sound library (`libasound.so.2`). Velvet needs nothing. On Windows, the four executables only use libraries that come with Windows, so their entries have no `requires`.
* **Licences and sources.** Arasan is under the MIT licence: its folder holds its licence (`LICENSE`) and the rest of its official archive, and its sources are in its repository. The official Windows archive of Arasan 27.0 lacks this licence and holds a copy of itself: the licence comes from the repository, and the copy is left out. Fairy-Stockfish, Gaia and Velvet are under the GPL v3, like Nibbler-NG: the folder of each holds its sources in `src`, at the commit of the version, with its licence (`src/Copying.txt` for Fairy-Stockfish, `src/LICENSE` for the other two).
* **What is missing from the sources of Gaia.** Two files are built into the executable of Gaia but are not in its sources: its network, under the GPL v3, and its 3- and 4-piece endgame tablebases, under the MIT licence. Its author publishes them on Hugging Face, and `src/README.md` and `src/build.rs` explain how to build Gaia with them:

| File | Licence | Bytes | SHA256 | Where |
| --- | --- | --- | --- | --- |
| `gaianet-t9.bin` | GPL v3 | 142,385,488 | `05c50cb6bd5059440965a81b47b8da329114633267bba5fd57dc486a70d7f5a8` | [gaiachess-networks](https://huggingface.co/jromanghf/gaiachess-networks) |
| `tb34-v3.gtpk` | MIT | 19,825,924 | `f2f19d2ef3024ab96d9c28090f33b81b7866620f97749d866b91bd58d2fbb24e` | [gaiatb-tb34](https://huggingface.co/datasets/jromanghf/gaiatb-tb34) |

* **Provenance.** As for the included engines, `release.sh` downloads the official files from the addresses given in `files/scripts/engines.lock`, and checks them against the SHA256 checksums given there, next to the commits of the sources (see [Build it yourself](TECHNICAL.md#build-it-yourself) in TECHNICAL.md). Nibbler-NG vouches for where the engines come from, not for how they were built.
* **Nothing leaves your machine.** Gaia announces an option, `OnlineTB`, that reads endgame tablebases online. It is off by default, and Nibbler-NG does not change it.
* **More details** on how Nibbler-NG finds the extra engines, how the menu downloads and checks them, what the installation refuses, how to use another download address, and what happens when it fails: see [Extra engines](TECHNICAL.md#extra-engines) in TECHNICAL.md.

## Maia networks included

Nibbler-NG comes with the nine networks of [Maia](https://maiachess.com), a project of the University of Toronto. They are networks for Lc0, each trained on the games of Lichess players of a given rating, from 1100 to 1900, to play as those players do. Play > Play against an engine... lists them as one more engine, `Maia`, when Lc0 is available (see [Play against an engine](README.md#play-against-an-engine) in the README).

* **Which version of Lc0.** Lc0 0.31 or later, in a file whose name contains `lc0`: the one included on Windows, the one from Homebrew on macOS, the one that `install_lc0.sh` builds on Linux, where none is included (see [Lc0 and Maia on Linux](#lc0-and-maia-on-linux)), or your own. Maia needs the `ClearTree` option of Lc0, which Lc0 has had since version 0.31 and only announces when it is started with `--show-hidden`: Nibbler-NG passes that flag to an engine whose file name contains `lc0`. Lc0 0.32.1 has it: it is the version included in the Windows archive, the one that `install_lc0.sh` builds, and the one Homebrew had in December 2026. Without `ClearTree`, Nibbler-NG says so when you click `Maia`, and only offers the other engines.
* **Which network.** There is one network for every 100 points, from 1100 to 1900. The nearest one to the Elo you type plays: 1240 gives network 1200, 1250 network 1300. The status bar names it.
* **How a network plays.** It plays with a limit of 1 node (`go nodes 1`), as its authors do: "a nodes limit of 1 is what we use". The network gives the move it considers the most likely, without any search, so the same position always gets the same move. The opening book, if one is loaded, varies the first moves. Play > Temperature varies the later ones, at some cost to their quality. At 1.0, in two series of 16 games, network 1100 answered 1. e4 with four then five different moves, most often e5 (12 then 6 times). At 0, in 12 games, it always answered with e5.
* **A label, not a rating.** The number of a network is the rating of the players it learnt from, not its own rating. The authors add: "the models are also stronger than the rating they are trained on since they make the _average_ move of a player at that rating". On Lichess, their bots `maia1`, `maia5` and `maia9` use the networks 1100, 1500 and 1900 with an opening book: on 12 December 2026, they were rated 1477, 1419 and 1618 in blitz, and 1500, 1644 and 1759 in rapid.
* **Your network stays yours.** Lc0 uses a Maia network for the moves of the game only. Before any analysis, Nibbler-NG gives Lc0 its own network back: the one you chose in Engine > Weights, or the one that Lc0 finds by itself. No Maia network is ever saved in the settings of Lc0.
* **Where.** The nine networks, `maia-1100.pb.gz` to `maia-1900.pb.gz`, are in `networks/maia`, in the folder of the application, which also holds the opening book (see [Opening book included](TECHNICAL.md#opening-book-included) in TECHNICAL.md), with their licence (`LICENSE`) and a `README.md` on their provenance. Nibbler-NG only uses the files named `maia-<number>.pb.gz` in that folder: their numbers set the lowest and the highest Elo you can type, and the network that plays.
* **Out of the reach of Lc0.** Left to itself, Lc0 looks for a network next to its own executable, and takes the most recent file it finds. The Maia networks are kept in the folder of the application, where Lc0 does not look: it never loads one by itself, only for a game against Maia.
* **No network below 1100.** Maia has no network for Lc0 below 1100. Maia-2 and Maia-3, the later models of the same team, are not networks for Lc0: they run with Python and PyTorch, which Nibbler-NG does not include. Maia-3 is an engine in its own right, which you can install yourself (see [Other engines](#other-engines)).
* **Size.** The nine networks take up 11.6 MB, in the archives as well as once extracted: they are already compressed.
* **Licence and authors.** The networks are free software under the GPL v3, like Nibbler-NG. They are the work of Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg and Ashton Anderson, who publish them in the repository [maia-chess](https://github.com/CSSLab/maia-chess), with the code that trained them. The licence of that repository is GPL-3.0, and its `LICENSE` file is in the folder of the networks, unchanged. The authors ask that their paper be cited: [Aligning Superhuman AI with Human Behavior: Chess as a Model System](https://arxiv.org/abs/2006.01855) (KDD 2020).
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

To compare these checksums with those of the authors' files, in an empty folder:

```sh
for n in 1100 1200 1300 1400 1500 1600 1700 1800 1900
do
    curl -sSLO "https://github.com/CSSLab/maia-chess/releases/download/v1.0/maia-$n.pb.gz"
done
sha256sum maia-*.pb.gz
```

**More details** on the `Maia` line of the box, what is sent to Lc0 for each move of a game against Maia, and the role of `ClearTree`: see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

## Setting up an engine

The Engine menu covers the common settings: the limits, threads, hash, MultiPV, the Syzygy path, the network (Lc0 WeightsFile..., Stockfish EvalFile...), and the backend and the other options of Lc0, such as Contempt and Score Type. Engine > Limit - normal is the limit for analysis (Ctrl/Cmd+U for unlimited), and Engine > Limit - auto-eval / play is the limit for automatic analysis and play. Both are in nodes or, with Engine > Limit by time instead of nodes, in milliseconds. In both menus, Other value... opens a box where you can type any number, and which marks the one that Nibbler-NG recommends, unless you have switched from nodes to time, or the other way round. A game at a chosen strength has its own limit (see [Play against an engine](README.md#play-against-an-engine) in the README). To get the most out of a traditional engine such as Stockfish, set MultiPV to 1, and Threads and Hash as high as your computer allows. With a graphics card, 2 threads are usually enough for Lc0, and more can make it weaker.

**Recommended limits.** For analysis, they aim at about ten seconds per position. The exact time depends on the position and on your computer.

| Engine | For analysis | For automatic analysis and play |
| --- | --- | --- |
| Stockfish, Fairy-Stockfish, Gaia and Velvet | 10,000,000 nodes | 10,000,000 nodes |
| Arasan | 10,000 milliseconds | 10,000 milliseconds |
| Lc0 on the processor: included on Windows, or built by `install_lc0.sh` on Linux | 1,000 nodes | 500 nodes |
| Lc0 from Homebrew | 10,000 nodes | 10,000 nodes |
| An engine that you added yourself | None, since its speed is not known | 10,000,000 nodes, or 10,000 for Lc0 |

To choose the limit of an engine that you added yourself, start an analysis and multiply by ten the number of nodes per second that the status bar shows (`N/s`).

Each engine has its own settings, kept between sessions: Engine > Choose known engine... restores those of the engine you choose. An entry of the Engine menu changes a setting of the engine in use, and the status bar shows in blue the line sent to it, such as `setoption name Threads value 4`. If that engine does not have the option, nothing is sent, and the status bar says so, for example `Hash not known by this engine`. When nothing is ticked in a submenu, the engine uses its own default, or a value that the submenu does not list.

| Entry | What it does |
| --- | --- |
| Choose engine... | Starts the engine whose executable you choose, any UCI engine. For a new engine, a box asks for its node limit |
| Choose known engine... | Starts an engine that Nibbler-NG already knows, with its own settings. A right-click removes an engine from the list, along with its settings, unless it is in use |
| Install the extra engines... | On Windows and Linux, installs four engines to play against (see [Extra engines](#extra-engines)) |
| Weights | The network of Lc0 (Lc0 WeightsFile..., option `WeightsFile`) or of Stockfish (Stockfish EvalFile..., option `EvalFile`). `Set to <auto>` lets the engine find its own again |
| Backend | For Lc0, what runs its network: the processor (`blas`, `eigen`, `onednn`) or a graphics card (`cuda`, `dx12`, `metal`, `opencl`...). Each build of Lc0 has only some of them: change this setting only if you know which one your build needs |
| Choose Syzygy path... | The folder or folders of your Syzygy tablebases (option `SyzygyPath`, see [Syzygy tablebases](#syzygy-tablebases)). With the entry Unset, the engine no longer uses them |
| Limit - normal | The limit for analysis: from 1 to 1,000,000,000 nodes, or Unlimited (Ctrl/Cmd+U). Other value... takes any number. Up slightly and Down slightly (Ctrl/Cmd+= and Ctrl/Cmd+-) change it in small steps |
| Limit - auto-eval / play | The limit for automatic analysis and play, from 1 to 1,000,000,000 nodes. Other value... takes any number. Up slightly and Down slightly: Ctrl/Cmd+] and Ctrl/Cmd+[ |
| Limit by time instead of nodes | Both limits become milliseconds, sent as `go movetime` |
| Threads | From 1 to 128 (option `Threads`). The entry Warning about threads says that 2 are usually enough for Lc0 with a graphics card |
| Hash | The memory of the search, from 1 GB to 120 GB, or 0 GB for 1 MB (option `Hash`). The entry I want other hash options! says where to set another value: in `engines.json` |
| MultiPV | How many lines the engine shows, from 1 to 5 (option `MultiPV`). Not for Lc0, which keeps 500 to show all its moves |
| Contempt Mode, Contempt | For Lc0: its WDL contempt, for analysis. Contempt Mode sets the side it applies to (White analysis, Black analysis), and Contempt the simulated Elo advantage of that side, from -250 to 250 |
| WDL Calibration Elo | Lc0 only: the rapid Elo of the side set by Contempt Mode, from 2000 to 3600, which Lc0 uses to adjust its chances of win, draw and loss, without weakening itself. Use default WDL turns this off |
| WDL Eval Objectivity | Lc0 only: Yes gives an objective evaluation, No the one that Lc0 uses internally, contempt included |
| Score Type | Lc0 only: the type of evaluation it gives, `WDL_mu`, the default in Nibbler-NG, or `centipawn` |
| Custom scripts | Sends your own files of UCI configuration commands to the engine. They are in the `scripts` folder of the settings folder, which the entry Show scripts folder shows. A script can make the engine write files: only run one that you have read |
| Restart engine | Restarts the engine in use |
| Soft engine reset | Stops the search and tells the engine that a new game starts (`ucinewgame`), without restarting it |

By default, Nibbler-NG starts Lc0 with White analysis, a Contempt of 0, Use default WDL, and WDL Eval Objectivity set to No: there is no contempt until you set one. GM Matthew Sadler explains how he sets up the contempt of Lc0 in Nibbler, in `engines.json`: [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024). He also explains that contempt alone does not change the evaluation of a position: it takes effect as Lc0 searches deeper, from about 10,000 nodes per move. This is far above the limit of 1 node that a new engine starts with.

Any other UCI option goes in `engines.json`: see [Settings files](TECHNICAL.md#settings-files). The options of Lc0 are listed on its page [Engine parameters](https://lczero.org/play/configuration/flags/), those of Stockfish on [UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html). Other pages on both engines: [Going further](#going-further).

Lc0 also reads a file named `lc0.config`, placed in the same folder as its executable. This file holds command-line flags, one per line. A line that starts with `#` is a comment.

**A new engine.** Its entry starts with a limit of 1 node for Engine > Limit - normal (`search_nodes`) and of 10,000 nodes for Engine > Limit - auto-eval / play (`search_nodes_special`). For Lc0 as it comes on Windows, or as `install_lc0.sh` builds it on Linux, this second limit is 500 nodes: without a graphics card, it examines about a hundred nodes per second, so 500 take it a few seconds, and 10,000 nearly two minutes. Nibbler-NG treats an engine as Leela-like when the name it gives (UCI `id name`) contains one of the words of the `leelaish_names` key of `config.json`: Lc0, Leela and Ceres. When it starts any other engine whose entry has no MultiPV yet, Nibbler-NG sets that engine's MultiPV to 3 and its limit for automatic analysis and play to 10,000,000 nodes. With Engine > Limit by time instead of nodes (`limit_by_time`), both limits are milliseconds, sent to the engine as `go movetime`. A game at a chosen strength has its own limit (see [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md).

**What is sent to the engine.** Dev > List sent options lists the options sent to the engine in use, with their values. Dev > Logging > Use logfile... writes the exchanges with the engine to a file, by default without its `info` lines. The lines sent to the engine start with `-->`. Dev > Show log shows what the engine writes to its error output, with the messages of Nibbler-NG.

**Lc0 and memory.** Lc0 can run out of memory if a search goes on for too long. Set a node limit in Engine > Limit - normal, for instance 10,000,000 with a graphics card.

**An engine that quits.** If the engine quits without being asked to (a crash, its process killed), Nibbler-NG halts the analysis and says so once: `The engine has quit unexpectedly.` If the engine says why, as Stockfish does for a position that it refuses, the message gives its reason. The status bar then says `The engine has quit (Engine > Restart engine)`, and Analysis > Go starts nothing until that entry has started the engine again.

## To download yourself

The following work with Nibbler-NG too, but you download them yourself.

### Other engines

Any UCI engine works: choose its executable with Engine > Choose engine... Nibbler-NG can install four of them for you (see [Extra engines](#extra-engines)). Here are a few other free ones, under the GPL v3 licence:

* [Rodent IV](https://chessengeria.eu/post/final-rodent-review), in its final version, for Windows and macOS: its personalities play in the style of famous players (Tal, Morphy, Petrosian...)
* [Texel](https://github.com/peterosterlund2/texel), prebuilt for Windows and Linux
* [Berserk](https://github.com/jhonnold/berserk), one of the strongest, prebuilt for Windows

[Maia-3](https://github.com/CSSLab/maia3), a later model of the Maia team, plays like human players of the Elo you choose. It is free software under the AGPL v3 licence, but it does not come prebuilt: it runs with Python and PyTorch, and downloads its model from Hugging Face the first time it starts (see its README). Once it is installed, choose its program, such as `maia3-5m`, in Engine > Choose engine...: `which maia3-5m` gives its path on Linux and macOS, `where.exe maia3-5m` on Windows.

To find others, see the [CCRL](https://www.computerchess.org.uk/ccrl/4040/) rating list, which ranks the engines it has tested. On Linux and macOS, an engine downloaded as a single file must be made executable before you choose it: `chmod +x <file>`.

The box of Play > Play against an engine... relies on the settings that the engine announces when it starts. It uses the first of these that it finds: `UCI_LimitStrength` with `UCI_Elo`, the usual pair, then `Elo` with `SelfElo` and `OppoElo`, those of Maia-3, then `Skill Level`, a level of the engine's own and not an Elo. An engine that announces none of them plays at full strength, and the box says so. Details: [Play against an engine](TECHNICAL.md#play-against-an-engine) in TECHNICAL.md.

### Networks and builds of Lc0

The included version of Lc0 runs on the processor, and so does the one that `install_lc0.sh` builds on Linux. The Lc0 project lists its [best networks](https://lczero.org/play/networks/bestnets/) by size. Choose the largest one your hardware can handle: only the medium and small ones suit a processor. Then load it with Engine > Weights > Lc0 WeightsFile... On Windows, the Lc0 project also has builds that use a graphics card, and its [download page](https://lczero.org/play/download/) says which one suits yours: `gpu-nvidia-cuda12` or `gpu-nvidia-cudnn` for NVIDIA cards, depending on their age, `onnx-dml` for AMD and Intel cards. Extract the archive into a folder of its own, run its `install.cmd` if it has one, then choose its `lc0.exe` with Engine > Choose engine...

### Syzygy tablebases

[get-tablebases](https://github.com/deuza/get-tablebases), by the maintainer of Nibbler-NG, downloads the Syzygy tablebases from the Lichess mirror, checks their MD5 and resumes an interrupted download. Each link below opens a script on GitHub: save it with the "Download raw file" button, at the top right of the script. Put it where you want the tablebases, then run it from that folder:

* **Windows**: [get-tablebases.ps1](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.ps1), in PowerShell, with `powershell -ExecutionPolicy Bypass -File .\get-tablebases.ps1`
* **Linux and macOS**: [get-tablebases.sh](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.sh), in a terminal, with `sh get-tablebases.sh`

The script asks which tablebases you want: 938 MiB for up to 5 pieces, 150 GiB for up to 6 pieces, and 16.87 TiB for up to 7 pieces. Take one of these three: its first choice, Gaviota, is another format, which Engine > Choose Syzygy path... has no use for. The Syzygy tablebases go into a `Syzygy` folder, next to the script. Then choose that folder in Engine > Choose Syzygy path...

## Going further

These pages help you learn more about Lc0 and Stockfish, the two main engines of Nibbler-NG, and get more out of them.

### Lc0

* [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024): GM Matthew Sadler sets Lc0 up in Nibbler, step by step, to make it play for a win
* [GM Matthew Sadler on WDL contempt](https://lczero.org/blog/2024/03/gm-matthew-sadler-on-wdl-contempt/) (2024): the Lc0 team looks back at his videos, and gives the settings it recommends for Lc0 0.31 and later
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

[proxy_lc0](https://github.com/deuza/proxy_lc0) and [proxy_stockfish](https://github.com/deuza/proxy_stockfish), by the maintainer of Nibbler-NG, run the engine on another computer, over SSH: Lc0 on a Mac or a PC with a graphics card, Stockfish on a server with many cores. Nibbler-NG uses that engine as if it were on your own computer. Once the proxy is set up, as its README explains, choose its program in Engine > Choose engine...

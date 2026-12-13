# Nibbler-NG : moteurs

[English](ENGINES.md) | **Français**

Ce document rassemble tout ce qui concerne les moteurs de Nibbler-NG : ceux qui sont fournis, Lc0 et Maia sous Linux, pourquoi aucun moteur n'est fourni sous macOS et comment installer ceux de Homebrew, les moteurs en plus qu'il installe, les réseaux Maia, comment régler un moteur, et ce que vous téléchargez vous-même. Le [README](README.fr.md) explique comment installer et utiliser Nibbler-NG, et [TECHNICAL.fr.md](TECHNICAL.fr.md) comment il fonctionne à l'intérieur. Les noms de menus sont ceux des menus en français (Language > Français, puis relancez Nibbler-NG).

## Sommaire

* [Moteurs fournis](#moteurs-fournis)
* [Lc0 et Maia sous Linux](#lc0-et-maia-sous-linux)
* [macOS](#macos)
* [Moteurs en plus](#moteurs-en-plus)
* [Réseaux Maia fournis](#réseaux-maia-fournis)
* [Régler un moteur](#régler-un-moteur)
* [À télécharger vous-même](#à-télécharger-vous-même)
  * [D'autres moteurs](#dautres-moteurs)
  * [Réseaux et versions de Lc0](#réseaux-et-versions-de-lc0)
  * [Tables de finales Syzygy](#tables-de-finales-syzygy)

## Moteurs fournis

Les archives Windows et Linux contiennent des moteurs, pour que Nibbler-NG puisse analyser dès son démarrage. Ce sont les versions officielles, inchangées, choisies parmi les moins exigeantes : n'importe quel processeur x64, sans carte graphique.

| Archive | Moteurs | Dans le dossier `engines` |
| --- | --- | --- |
| Windows | Lc0 0.32.1, version CPU (DNNL), avec le réseau 791556, et Stockfish 19 | `lc0`, `stockfish` |
| Linux | Stockfish 19 | `stockfish` |

* **Premier lancement.** Tant qu'aucun moteur n'a été choisi, Nibbler-NG démarre le premier moteur de cette liste qui peut fonctionner : Lc0 sous Windows, Stockfish sous Linux. Il demande ensuite la limite de nœuds de chaque moteur de la liste qui peut fonctionner, une boîte par moteur, en commençant par celui qu'il a démarré (voir [Réglages par défaut plus sûrs](README.fr.md#réglages-par-défaut-plus-sûrs) dans le README) : il vous suffit ensuite d'en choisir un dans Moteur > Choisir moteur connu..., où chacun figure avec son nom et son dossier. Un moteur que vous avez choisi n'est jamais remplacé.
* **Premier lancement.** Un moteur reçoit son entrée dans l'`engines.json` du dossier de réglages quand sa boîte s'affiche, et chaque valeur cliquée y est écrite aussitôt. Chaque boîte donne le dossier et le fichier de son moteur, et son nom (`Stockfish 19, bundled with Nibbler-NG`, par exemple), puis propose 1, 1 000, 10 000, 100 000, 1 000 000 et 10 000 000 de nœuds, ou Unlimited. Si vous fermez une boîte sans choisir (Échap), les boîtes suivantes ne s'affichent pas, et Nibbler-NG demande ces limites la première fois que vous choisissez ces moteurs.
* **Lc0 sous Windows** a besoin du Microsoft Visual C++ Redistributable (x64). Sans lui, Nibbler-NG démarre Stockfish à la place et indique les fichiers manquants. Microsoft le propose sur sa [page de téléchargement](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist), dont le lien permanent vers la dernière version x64 est <https://aka.ms/vc14/vc_redist.x64.exe>. Une fois qu'il est installé, choisissez Lc0 dans Moteur > Choisir moteur connu... Une version plus ancienne du Redistributable peut être trop ancienne pour Lc0 : si Lc0 ne démarre toujours pas, installez la plus récente depuis la même page.
* **Stockfish sous Linux** a besoin de glibc 2.35 ou plus récente (`ldd --version` affiche la vôtre).
* **Vos propres moteurs et réseaux** fonctionnent aussi : Moteur > Choisir moteur... et Moteur > Poids. Dans Moteur > Choisir moteur connu..., un clic droit retire les réglages d'un moteur fourni avec Nibbler-NG, comme pour tout autre moteur, mais ce moteur reste dans la liste.
* **Mises à jour.** Seules les versions stables des moteurs sont fournies, jamais une version candidate ni une version de développement. Nibbler-NG ne met jamais à jour les moteurs qu'il fournit : une nouvelle version d'un moteur arrive avec une nouvelle version de ce fork. Les dossiers ne portent pas de numéro de version : un moteur garde donc ses réglages d'une version à l'autre quand la nouvelle version est installée au même endroit, comme le fait `install.sh` quand vous faites le même choix, pour tous les utilisateurs ou pour vous seulement.
* **Une nouvelle version dans un autre dossier.** Les moteurs sont retenus par leur chemin complet, dans `engines.json` et sous `path` dans `config.json`. Une nouvelle version décompressée dans un autre dossier (les dossiers des archives portent la version) continue de démarrer le moteur de l'ancien dossier tant que celui-ci existe, et affiche "Engine not found..." une fois qu'il est supprimé. Choisissez le moteur du nouveau dossier dans Moteur > Choisir moteur connu... : Nibbler-NG demande sa limite de nœuds, comme pour tout nouveau moteur. Le livre d'ouverture fourni, retenu par son type, est retrouvé sans cette étape.
* **Licences et sources.** Lc0 et Stockfish sont des logiciels libres sous licence GPL v3, comme Nibbler-NG. Le dossier `stockfish` contient la licence (`Copying.txt`) et les sources complètes de Stockfish, telles que le projet Stockfish les publie. Le dossier `lc0` contient la licence de Lc0 (`COPYING`), celles des bibliothèques qui l'accompagnent (DNNL sous licence Apache 2.0, mimalloc sous licence MIT), et les sources de Lc0 0.32.1 dans `lc0/src`.
* **Provenance.** `release.sh` vérifie les archives officielles des moteurs contre les SHA256 de `files/scripts/engines.lock`, qui donne aussi leurs adresses officielles (voir [Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version) dans TECHNICAL.fr.md) : ce fork garantit d'où viennent les moteurs, pas la façon dont ils ont été construits.
* **Plus de détails**, sur le dossier `engines` et son `engines.json`, les fichiers dont Lc0 a besoin sous Windows, et l'endroit où Nibbler-NG cherche les moteurs de Homebrew et le Lc0 compilé sous Linux : [Moteurs fournis](TECHNICAL.fr.md#moteurs-fournis) dans TECHNICAL.fr.md.

## Lc0 et Maia sous Linux

* **Lc0 sous Linux.** Le projet Lc0 ne publie aucune version pour Linux, et Debian n'en a pas de paquet : aucun Lc0 n'est fourni dans l'archive Linux. `bash files/scripts/install_lc0.sh`, depuis un clone de ce dépôt, compile Lc0 0.32.1 sur votre ordinateur en quelques minutes, et le range dans votre dossier de réglages, dans `~/.config/Nibbler-NG/lc0`, avec le réseau 791556. À son lancement suivant, Nibbler-NG l'affiche dans Moteur > Choisir moteur connu..., et `Maia` dans la boîte de Jouer > Jouer contre un moteur... (voir [Réseaux Maia fournis](#réseaux-maia-fournis)). Lancez le script depuis votre compte, pas en root. Il n'installe aucun paquet : il dit lesquels manquent, et sous Debian ou Ubuntu root les installe tous avec `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`. Pour un réseau plus fort, voir [Réseaux et versions de Lc0](#réseaux-et-versions-de-lc0).

## macOS

* **macOS.** Aucun moteur n'est fourni avec la version macOS. Si [Homebrew](https://brew.sh/) a installé Lc0 ou Stockfish (`brew install lc0 stockfish`), Nibbler-NG le démarre au premier lancement, Lc0 d'abord, et affiche les deux dans Moteur > Choisir moteur connu... Sans eux, Nibbler-NG démarre sans moteur : choisissez-en un avec Moteur > Choisir moteur...
* **Homebrew sous macOS.** Homebrew les tient à jour, et leurs chemins ne changent pas : ils gardent donc leurs réglages. Homebrew installe un réseau avec Lc0, que Lc0 trouve seul : la ligne `Found pb network file: ...` le nomme au démarrage. Gatekeeper ne bloque pas ces moteurs, qui viennent de Homebrew.

## Moteurs en plus

Sous Windows et sous Linux, Nibbler-NG peut installer quatre moteurs de plus. Tous les quatre sont des logiciels libres et ont un réglage d'Elo : chacun est donc un adversaire de plus pour Jouer > Jouer contre un moteur... Ce sont les versions officielles, inchangées, pour n'importe quel processeur x64. Ils ne sont pas dans l'archive de Nibbler-NG, qui reste plus légère pour ceux qui n'en veulent pas : chaque version en propose une archive pour Windows et une pour Linux, d'environ 185 Mo chacune.

| Moteur | Réglage d'Elo | À un Elo choisi | À savoir |
| --- | --- | --- | --- |
| [Arasan](https://www.arasanchess.org/) 26.1 | 1000 à 3450 | Prend à peu près sa seconde par coup | Nibbler-NG le limite au temps : le nombre de sa limite est en millisecondes, pas en nœuds. Son propre livre d'ouverture est coupé, pour qu'il analyse aussi les ouvertures |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) 14 | 500 à 2850 | Prend sa seconde par coup | Un Stockfish de 2021 qui joue aussi des variantes des échecs, avec un plancher plus bas que Stockfish |
| [Gaia](https://github.com/jromang/gaiachess) 4.5.1 | 580 à 2640 | Répond aussitôt | Sous Linux, demande la bibliothèque de son ALSA (`libasound.so.2`), présente sur un poste de bureau |
| [Velvet](https://github.com/mhonert/velvet-chess) 8.1.1 | 1225 à 3000 | Répond aussitôt | |

Pour les installer :

1. **Choisissez Moteur > Installer les moteurs en plus...** Une boîte nomme les quatre moteurs et dit ce qui serait téléchargé, d'où, et dans quel dossier. Rien n'est téléchargé avant votre clic.
2. **Cliquez sur Download and install.** Nibbler-NG télécharge l'archive de votre plateforme depuis la release de votre version, sur GitHub, et montre où il en est. Il vérifie ensuite que le fichier est exactement celui avec lequel cette version a été construite, puis l'extrait. Un fichier qui échoue à ce contrôle est supprimé, et rien n'en est utilisé. Cancel arrête à tout moment, et rien n'est changé.
3. **C'est tout.** Sans relance, les quatre moteurs sont dans Moteur > Choisir moteur connu... et dans la boîte de Jouer > Jouer contre un moteur... La première fois que vous en choisissez un, Nibbler-NG demande sa limite de nœuds, comme pour tout nouveau moteur.

À savoir :

* **Où ils vont.** Dans le dossier `engines` de votre dossier de réglages : `%APPDATA%\Nibbler-NG\engines` sous Windows, `~/.config/Nibbler-NG/engines` sous Linux. Aucun droit d'administrateur n'est nécessaire, et chaque utilisateur de l'ordinateur installe les siens.
* **Rien à régler.** Chaque moteur indique à Nibbler-NG l'Elo le plus bas et le plus haut qu'il accepte, et la boîte de la partie les affiche.
* **Un Elo est un repère approximatif.** Chacun de ces moteurs a sa propre échelle (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README).
* **Une nouvelle version de Nibbler-NG** retrouve les moteurs en plus déjà installés, puisqu'ils sont dans votre dossier de réglages. Si elle vient avec d'autres versions de ces moteurs, la boîte de Moteur > Installer les moteurs en plus... le dit, et Download and install les remplace.
* **À la main.** Les mêmes archives sont jointes à chaque version : `nibbler-ng-4.1.0-engines-windows.zip` et `nibbler-ng-4.1.0-engines-linux.tar.gz`. Extraite dans le dossier de Nibbler-NG, celui qui contient `nibbler-ng.exe` ou `nibbler-ng`, une archive donne les quatre mêmes moteurs au démarrage suivant, à tous les utilisateurs de cette installation. Sous Linux : `tar -xzf nibbler-ng-4.1.0-engines-linux.tar.gz -C nibbler-ng-4.1.0-linux`, ou `sudo tar -xzf nibbler-ng-4.1.0-engines-linux.tar.gz -C /opt/nibbler-ng` après `install.sh` pour tous les utilisateurs. `install.sh` remplace le dossier de l'installation précédente, avec les moteurs qui y ont été extraits.
* **Pour retirer un moteur**, faites un clic droit sur lui dans Moteur > Choisir moteur connu..., ce qui retire ses réglages, puis supprimez son dossier dans `engines`. Pour retirer les quatre, faites de même pour chacun, puis supprimez le dossier `engines` de votre dossier de réglages.
* **macOS.** Il n'y a pas d'archive de ce genre pour macOS, ni d'entrée de ce genre dans le menu Moteur.
* **Pourquoi ces quatre.** Jouer > Jouer contre un moteur... ne gère que `UCI_LimitStrength` et `UCI_Elo` (voir [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md) : un moteur en plus doit donc annoncer les deux. Il doit aussi être un logiciel libre, en version stable, construit par son auteur pour Windows et pour Linux, publié à une adresse stable, et fonctionner sur n'importe quel processeur x64. Arasan, Fairy-Stockfish, Gaia et Velvet remplissent toutes ces conditions. Les moteurs qui règlent leur force autrement, ou qui ne sont construits que pour une plateforme, sont laissés de côté, quels que soient leurs mérites : pour bien plus de moteurs de tous niveaux, voyez [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **Les quatre moteurs.** Chacun a son dossier dans `engines` :

| Moteur | Version | Licence | `UCI_Elo` annoncé | Version officielle retenue | Dossier |
| --- | --- | --- | --- | --- | --- |
| [Arasan](https://github.com/jdart1/arasan-chess) | 26.1 | MIT | 1000 à 3450 | L'archive entière, dont Nibbler-NG liste `arasanx-64` | `arasan` |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) | 14 | GPL v3 | 500 à 2850 | `x86-64` | `fairy-stockfish` |
| [Gaia](https://github.com/jromang/gaiachess) | 4.5.1 | GPL v3 | 580 à 2640 | `compat` | `gaia` |
| [Velvet](https://github.com/mhonert/velvet-chess) | 8.1.1 | GPL v3 | 1225 à 3000 | `nopopcnt` | `velvet` |

* **Premier usage.** Un moteur en plus reçoit son entrée dans l'`engines.json` du dossier de réglages, et la boîte de sa limite de nœuds, la première fois qu'il est choisi. Le premier lancement de Nibbler-NG ne démarre aucun moteur en plus et ne demande pas sa limite de nœuds, même quand l'archive a été extraite à la main avant ce lancement : seuls les moteurs fournis reçoivent alors leurs boîtes.
* **Leurs réglages.** Deux entrées de l'`engines.json` du dossier `engines` portent des réglages, copiés dans votre propre `engines.json` au premier usage. Arasan en reçoit quatre. Son option `OwnBook` est mise à `false` : avec son propre livre, Arasan répond aussitôt à une position de ce livre, sans recherche, et l'analyse d'une ouverture n'afficherait rien. Et il est limité au temps, comme le fait Moteur > Limiter par temps au lieu des nœuds (`limit_by_time`) : Arasan ne lit pas le `nodes` d'une commande `go`, et a cherché environ 3 000 nœuds quel que soit le nombre demandé, de 1 à 10 000 000. Pour Arasan, les nombres de Moteur > Limite - normal et de Moteur > Limite - auto-éval / jeu, et ceux de la boîte de son premier usage, sont donc des millisecondes : 10 000 vaut dix secondes par recherche. Sa limite d'analyse automatique et de jeu (`search_nodes_special`) est de ce fait mise à 10 000, et son MultiPV à 3 : sans MultiPV dans son entrée, Nibbler-NG le prendrait pour un moteur neuf et lui donnerait ses 10 000 000, soit près de trois heures par coup. Gaia est démarré avec `--no-gui` : son exécutable est aussi un programme d'échecs avec son propre échiquier, et cet argument en fait un moteur et rien d'autre. À son démarrage, Gaia écrit deux lignes `info string` sur sa sortie d'erreur, à propos de la façon dont il partage son réseau en mémoire : ce ne sont pas des erreurs.
* **À un Elo choisi.** Chaque coup est demandé par `go movetime 1000`, comme pour Stockfish. Fairy-Stockfish prend la seconde entière et Arasan environ 0,85 seconde. Gaia et Velvet répondent en quelques millisecondes.
* **Ce que nous avons vu.** Sous Linux, avec les versions officielles, chaque moteur sur un seul thread, avec l'essai grossier de [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md : une position où un cavalier peut prendre une dame laissée en prise, jouée 12 fois par réglage à 0,3 seconde par coup. La dernière colonne est la même position cherchée 6 fois après un coup bridé, une fois `UCI_LimitStrength` revenu à `false` et rien d'autre :

| Moteur | Dame prise à son Elo le plus bas | Plus haut | Dame prise une fois la limite retirée |
| --- | --- | --- | --- |
| Arasan 26.1 | 6 fois sur 12 à 1000 | 11 sur 12 à 1300 | 6 sur 6 |
| Fairy-Stockfish 14 | Jamais à 500 | 12 sur 12 à 1320 | 6 sur 6 |
| Gaia 4.5.1 | 12 sur 12 à 580 | 12 sur 12 à 1320 | 6 sur 6 |
| Velvet 8.1.1 | 12 sur 12 à 1225 | 12 sur 12 à 1320 | 6 sur 6 |

* **Ce que cet essai ne dit pas.** Il regarde une gaffe, pas une partie : nous n'avons joué aucun match, et il ne classe pas ces moteurs. Il montre que le même nombre ne veut pas dire la même chose d'un moteur à l'autre, et que chacun des quatre retrouve sa pleine force pour l'analyse.
* **Ce dont ils ont besoin.** Sous Linux, Arasan et Gaia ont besoin de glibc 2.34 ou plus récente et Fairy-Stockfish de glibc 2.29 ou plus récente, soit moins que le Stockfish fourni. Arasan a aussi besoin de la bibliothèque C++ du système (`libstdc++.so.6`) et Gaia de la bibliothèque de son ALSA (`libasound.so.2`). Velvet n'a besoin de rien. Sous Windows, les quatre exécutables ne demandent que des bibliothèques de Windows lui-même : leurs entrées n'ont donc pas de `requires`.
* **Licences et sources.** Arasan est sous licence MIT : son dossier contient sa licence (`LICENSE`) et le reste de son archive officielle, et ses sources sont dans son dépôt. Fairy-Stockfish, Gaia et Velvet sont sous licence GPL v3, comme Nibbler-NG : le dossier de chacun contient ses sources dans `src`, au commit de la version, avec sa licence (`src/Copying.txt` pour Fairy-Stockfish, `src/LICENSE` pour les deux autres).
* **Provenance.** Comme pour les moteurs fournis, `release.sh` vérifie les fichiers officiels contre les SHA256 de `files/scripts/engines.lock`, qui donne aussi leurs adresses officielles et les commits des sources (voir [Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version) dans TECHNICAL.fr.md) : ce fork garantit d'où viennent les moteurs, pas la façon dont ils ont été construits.
* **Mises à jour.** Seulement des versions stables, comme pour les moteurs fournis. Une nouvelle version d'un moteur arrive avec une nouvelle version de ce fork, dont l'`engines.json` la nomme. Les moteurs en plus installés depuis le menu restent dans le dossier de réglages d'une version de Nibbler-NG à l'autre, chacun avec ses réglages. `installed.json` garde les noms des moteurs installés, versions comprises : la boîte du menu les compare à ceux du Nibbler-NG en service, et dit soit que les mêmes versions sont installées, soit que d'autres versions le sont et qu'installer les remplace. D'ici là, un moteur installé continue de tourner dans son ancienne version, sous le nom que lui donne le nouvel `engines.json` : Nibbler-NG ne le remplace jamais de lui-même. Une archive extraite à la main suit le dossier de Nibbler-NG : extrayez celle de la nouvelle version dans le nouveau dossier.
* **Retirer un moteur.** Un moteur en plus qui n'a jamais été choisi quitte les deux listes dès que son dossier est supprimé. Un moteur qui a servi a aussi une entrée dans l'`engines.json` du dossier de réglages, qui le garde dans les listes : faites un clic droit sur lui dans Moteur > Choisir moteur connu... pour retirer cette entrée, puis supprimez son dossier. Pour retirer tout ce que le menu a installé, faites de même pour chaque moteur, puis supprimez le dossier `engines` du dossier de réglages.
* **Rien ne sort de votre machine.** Gaia annonce une option `OnlineTB`, pour des tables de finales lues en ligne, désactivée par défaut. Nibbler-NG ne la règle pas.
* **Plus de détails**, sur la façon dont Nibbler-NG les trouve, le téléchargement depuis le menu et son contrôle, ce que l'installation refuse, une autre adresse, et ses échecs : [Moteurs en plus](TECHNICAL.fr.md#moteurs-en-plus) dans TECHNICAL.fr.md.

## Réseaux Maia fournis

Nibbler-NG est fourni avec les neuf réseaux de [Maia](https://maiachess.com), un projet de l'université de Toronto. Ce sont des réseaux pour Lc0, chacun entraîné sur les parties de joueurs de Lichess d'un même classement, de 1100 à 1900, pour jouer comme ces joueurs. Jouer > Jouer contre un moteur... les liste comme un moteur de plus, `Maia`, quand Nibbler-NG connaît un Lc0 (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README).

* **Quel Lc0.** Lc0 0.31 ou plus récent, dans un fichier dont le nom contient `lc0` : celui qui est fourni sous Windows, celui de Homebrew sous macOS, ou sous Linux, où aucun Lc0 n'est fourni avec Nibbler-NG, celui que `install_lc0.sh` compile (voir [Lc0 et Maia sous Linux](#lc0-et-maia-sous-linux)), ou le vôtre. Avec un Lc0 plus ancien, la boîte le dit après le clic sur `Maia`.
* **Quel réseau.** Il y a un réseau par centaine, de 1100 à 1900, et le plus proche de l'Elo que vous tapez joue : 1240 donne le réseau 1200, 1250 le réseau 1300. La barre d'état le nomme.
* **Comment ils jouent.** Sans aucune recherche, comme leurs auteurs les utilisent : un réseau donne son coup aussitôt, et toujours le même coup dans la même position. Le livre d'ouverture varie ses premiers coups, et Jouer > Température les suivants.
* **Une étiquette, pas un classement.** Le nombre d'un réseau est le classement des joueurs dont il a appris, pas son propre classement. Sur Lichess, en décembre 2026, le bot qui joue le réseau 1100 était classé vers 1500 en blitz et en rapide, et celui qui joue le réseau 1900 entre 1600 et 1800.
* **Votre réseau reste le vôtre.** Un réseau Maia n'est donné à Lc0 que pour les coups de la partie. Avant toute analyse, Lc0 retrouve son propre réseau, celui que vous avez choisi dans Moteur > Poids ou celui qu'il trouve de lui-même, et aucun réseau Maia n'est jamais enregistré dans ses réglages.
* **Licence et auteurs.** Les réseaux sont des logiciels libres sous licence GPL v3, comme Nibbler-NG. Ils sont l'œuvre de Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg et Ashton Anderson, qui les publient dans le dépôt [maia-chess](https://github.com/CSSLab/maia-chess).
* **Où.** `networks/maia`, dans le dossier de l'application, celui qui contient le livre d'ouverture (voir [Livre d'ouverture fourni](TECHNICAL.fr.md#livre-douverture-fourni) dans TECHNICAL.fr.md) : les neuf réseaux, `maia-1100.pb.gz` à `maia-1900.pb.gz`, leur licence (`LICENSE`) et un `README.md` sur leur provenance. La boîte s'en tient aux fichiers nommés `maia-<nombre>.pb.gz` qu'elle y trouve : leurs nombres donnent les bornes de l'Elo, et le réseau qui joue.
* **Hors de portée de Lc0.** Livré à lui-même, Lc0 cherche un réseau à côté de son propre exécutable, et prend le fichier le plus récent qu'il y trouve. Ceux-ci sont rangés dans le dossier de l'application, où Lc0 ne regarde pas : Lc0 n'en charge jamais un de lui-même, et n'en reçoit un que pour les coups d'une partie contre Maia.
* **Quel Lc0.** Maia a besoin de l'option `ClearTree` de Lc0, qu'il possède depuis la version 0.31 et n'annonce que lorsqu'il est lancé avec `--show-hidden` : Nibbler-NG passe cette option à un moteur dont le nom de fichier contient `lc0`. Lc0 0.32.1 la possède : c'est la version fournie dans l'archive Windows, et celle de Homebrew en décembre 2026. Sous Linux, aucun Lc0 n'est fourni avec Nibbler-NG, et Debian n'en a pas de paquet : `install_lc0.sh` compile cette version (voir [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation) dans TECHNICAL.fr.md), et tout autre Lc0 à partir de la 0.31 convient. Sans `ClearTree`, la boîte le dit après le clic sur `Maia`, et ne propose que les autres moteurs.
* **Comment joue un réseau.** À un nœud (`go nodes 1`), comme le disent ses auteurs : "a nodes limit of 1 is what we use". Le réseau donne le coup qu'il juge le plus probable, sans aucune recherche : la même position reçoit donc toujours le même coup. Le livre d'ouverture varie les premiers coups. Jouer > Température varie les suivants, au prix d'une partie de leur qualité : à 1.0, sur deux séries de 16 parties, le réseau 1100 a répondu à 1. e4 par quatre puis cinq coups différents, e5 le plus souvent (12 puis 6 fois), et à 0, par e5 dans les 12 parties.
* **Une étiquette, pas un classement.** Le nombre d'un réseau est le classement des joueurs de Lichess dont les parties l'ont entraîné. Les auteurs ajoutent : "the models are also stronger than the rating they are trained on since they make the _average_ move of a player at that rating". Sur Lichess, leurs bots `maia1`, `maia5` et `maia9` jouent les réseaux 1100, 1500 et 1900 avec un livre d'ouverture : le 12 décembre 2026, ils étaient classés 1477, 1419 et 1618 en blitz, et 1500, 1644 et 1759 en rapide.
* **Pas de réseau sous 1100.** Maia n'a pas de réseau pour Lc0 sous 1100. Maia-2 et Maia-3, les modèles suivants de la même équipe, ne sont pas des réseaux pour Lc0 : ils fonctionnent avec Python et PyTorch, que Nibbler-NG ne fournit pas.
* **Taille.** Les neuf réseaux pèsent 11,6 Mo, dans les archives comme une fois décompressés : ils sont déjà compressés.
* **Licence.** GPL-3.0, la licence du dépôt de leurs auteurs, dont le fichier `LICENSE` est dans le dossier, inchangé. Ce dépôt contient aussi le code qui les a entraînés.
* **Auteurs.** Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg et Ashton Anderson, qui demandent à être cités par leur article : [Aligning Superhuman AI with Human Behavior: Chess as a Model System](https://arxiv.org/abs/2006.01855) (KDD 2020).
* **Provenance.** Les fichiers sont ceux de la version publiée v1.0 du dépôt [CSSLab/maia-chess](https://github.com/CSSLab/maia-chess), inchangés, et les mêmes que ceux de son dossier `maia_weights`.
* **Sommes de contrôle.** 11 573 815 octets en tout. SHA256 :

| Fichier | Octets | SHA256 |
| --- | --- | --- |
| `maia-1100.pb.gz` | 1 313 193 | `e1cf1cd0c96b8a4fa6a275f4b9fd54ed1ffebf9fe44641b9fceded310e9619c4` |
| `maia-1200.pb.gz` | 1 249 692 | `ead4ba953f233ae732999ebc1e2b675378148527ebcfad2f0acbc5e4c224d98e` |
| `maia-1300.pb.gz` | 1 244 431 | `36195f87bf4761834baa0bf87472b18509a7261a9d7d6f1a8443261369a733f2` |
| `maia-1400.pb.gz` | 1 328 977 | `d5353ea6766356dad2d28920c6692f37a5f30963767f1a3105d33b4d0af011e8` |
| `maia-1500.pb.gz` | 1 258 199 | `35ab6f20421d59e1df3b17c5a5016947af4c6761368ef84044a9a9c7619a9a00` |
| `maia-1600.pb.gz` | 1 313 870 | `d2c9e5948581acf4b9fc0b1e720c5dc0fe64ce80cfc4a239d3f8a42e1176c876` |
| `maia-1700.pb.gz` | 1 313 415 | `d277eacd792d340a30abb464dc65127254e65cac57abca17facc469889b96478` |
| `maia-1800.pb.gz` | 1 289 431 | `0031ad7c4256b1fd09fbebd28418d644d68b26cd2a45df4967ccf5c7ec9c4965` |
| `maia-1900.pb.gz` | 1 262 607 | `e2f565f42d7cd9f122557e6dc4eb84e5bbaedceda1d404dc485d3611c7c97a12` |

Pour les comparer à celles des auteurs, dans un dossier vide :

```sh
for n in 1100 1200 1300 1400 1500 1600 1700 1800 1900
do
    curl -sSLO "https://github.com/CSSLab/maia-chess/releases/download/v1.0/maia-$n.pb.gz"
done
sha256sum maia-*.pb.gz
```

**Plus de détails**, sur la ligne `Maia` de la boîte, ce que Lc0 reçoit pour chaque coup d'une partie contre Maia, et pourquoi `ClearTree` : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md.

## Régler un moteur

Le menu Moteur couvre les réglages courants : threads, hash, MultiPV, chemin Syzygy, fichier de réseau (Lc0 WeightsFile, Stockfish EvalFile), backend et autres options de Lc0, comme Contempt et Score Type, et les limites. Moteur > Limite - normal est celle de l'analyse (Ctrl/Cmd+U pour illimitée), Moteur > Limite - auto-éval / jeu celle de l'analyse automatique et du jeu, en nœuds ou, avec Moteur > Limiter par temps au lieu des nœuds, en millisecondes. Une partie à la force que vous avez choisie a sa propre limite (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README). Pour un moteur classique comme Stockfish, réglez MultiPV sur 1, et réglez Threads et Hash (plus c'est grand, mieux c'est), pour obtenir la force maximale. Avec une carte graphique, 2 threads suffisent en général à Lc0, et davantage peut l'affaiblir.

Toute autre option UCI se règle dans `engines.json` : voir [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages).

Lc0 lit aussi un fichier `lc0.config` placé dans le même dossier que son exécutable, qui contient des options de ligne de commande, une par ligne (`#` commence un commentaire).

**Un nouveau moteur.** Son entrée démarre avec une limite de 1 nœud pour Moteur > Limite - normal (`search_nodes`) et de 10 000 nœuds pour Moteur > Limite - auto-éval / jeu (`search_nodes_special`). Nibbler-NG traite un moteur comme Leela quand le nom qu'il donne (UCI `id name`) contient l'un des mots de la clé `leelaish_names` de `config.json` : Lc0, Leela et Ceres. Quand il démarre tout autre moteur dont l'entrée n'a pas encore de MultiPV, il règle son MultiPV sur 3 et sa limite pour l'analyse automatique et le jeu sur 10 000 000 de nœuds. Avec Moteur > Limiter par temps au lieu des nœuds (`limit_by_time`), les deux limites sont des millisecondes, envoyées au moteur par `go movetime`. Une partie à une force choisie a sa propre limite (voir [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md).

* Lc0 peut manquer de mémoire si une recherche dure trop longtemps. Fixez une limite de nœuds dans Moteur > Limite - normal, par exemple 10 000 000.

## À télécharger vous-même

Ce qui suit fonctionne aussi avec Nibbler-NG, mais se télécharge à part.

### D'autres moteurs

Tout moteur UCI fonctionne : Moteur > Choisir moteur..., puis son exécutable. Nibbler-NG en installe quatre lui-même, quand vous les demandez (voir [Moteurs en plus](#moteurs-en-plus)). Quelques autres moteurs libres, sous licence GPL v3 :

* [Rodent IV](https://chessengeria.eu/post/final-rodent-review), dans sa version finale, pour Windows, Linux et macOS : ses personnalités jouent dans le style de joueurs célèbres (Tal, Morphy, Petrosian...)
* [Texel](https://github.com/peterosterlund2/texel), prêt à l'emploi pour Windows et Linux
* [Berserk](https://github.com/jhonnold/berserk), l'un des plus forts, prêt à l'emploi pour Windows

Pour en trouver d'autres, la liste [CCRL](https://www.computerchess.org.uk/ccrl/4040/) classe les moteurs qu'elle a testés.

### Réseaux et versions de Lc0

Le Lc0 fourni tourne sur le processeur, comme celui que `install_lc0.sh` compile sous Linux. Le projet liste ses [meilleurs réseaux](https://lczero.org/play/networks/bestnets/) par taille : choisissez le plus grand que votre matériel supporte, sachant que seuls les moyens et les petits conviennent à un processeur, puis Moteur > Poids > Fichier poids Lc0... Avec une carte graphique, les [versions publiées de Lc0](https://github.com/LeelaChessZero/lc0/releases) proposent des versions Windows qui s'en servent : `gpu-nvidia-cuda` pour les cartes NVIDIA, et `onnx-dml` pour toute carte qui gère DirectX 12.

### Tables de finales Syzygy

[get-tablebases](https://github.com/deuza/get-tablebases), du mainteneur de Nibbler-NG, les télécharge depuis le miroir de Lichess, vérifie leur MD5 et reprend un téléchargement interrompu, avec un script pour PowerShell et un pour sh. Elles occupent 938 Mio jusqu'à 5 pièces, 150 Gio jusqu'à 6 pièces, et 16,87 Tio jusqu'à 7 pièces. Choisissez ensuite leur dossier dans Moteur > Choisir chemin Syzygy...

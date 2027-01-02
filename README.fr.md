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

[English](README.md) | **Français** | Site web : [www.nibbler-ng.net](https://www.nibbler-ng.net/fr/)

Nibbler-NG est une interface d'analyse en temps réel pour moteurs d'échecs : le moteur calcule en arrière-plan, et Nibbler-NG affiche son analyse de la position en continu. Il fonctionne dès le premier lancement. Les moteurs sont fournis : [Leela Chess Zero](https://lczero.org/) (Lc0) et [Stockfish](https://stockfishchess.org/) sous Windows, Stockfish sous Linux, où le script d'installation peut ajouter Lc0. Sous macOS, Nibbler-NG utilise ceux que vous installez avec Homebrew. Une bibliothèque d'ouvertures est fournie aussi, et les réglages par défaut conviennent à un ordinateur modeste. Vous pouvez ajouter tout autre moteur UCI, comme Rodent IV, Texel ou Berserk (voir [D'autres moteurs](ENGINES.fr.md#dautres-moteurs) dans ENGINES.fr.md). Vous pouvez charger et analyser des parties, demander au moteur d'examiner des coups précis, jouer contre lui au niveau de votre choix, le laisser jouer contre lui-même, et résoudre des problèmes de mat tirés de [Lichess](https://lichess.org/).

![Lc0 analysant la partie de l'Opéra, barre d'évaluation et coordonnées activées](files/misc/screenshots/fr/analysis.png)

*Lc0 0.32.1, avec le réseau 791556, analyse la partie de l'Opéra (Morphy, Paris 1858) après 8...c6 : son premier choix, 9. Fg5, est le coup que Morphy a joué. La barre d'évaluation et les coordonnées sont activées, et le graphique est tracé à partir des commentaires `[%eval]` du fichier PGN.*

Ce README explique comment installer et utiliser Nibbler-NG. [ENGINES.fr.md](ENGINES.fr.md) décrit les moteurs, fournis ou ajoutés par vous. [TECHNICAL.fr.md](TECHNICAL.fr.md) donne les détails techniques, notamment : fichiers de réglages, Electron, ce qui sort de votre machine, jeton d'API Lichess, détails des commandes Lichess et leurs messages d'erreur, recherche d'une nouvelle version, PGN, partie contre un moteur, problèmes de mat, façon dont Nibbler-NG trouve et installe ses moteurs, bibliothèque d'ouvertures fournie, scripts d'installation, vérification d'une version, construction d'une version, lancement depuis les sources, essai d'une modification, site web.

## Sommaire

* [Installation](#installation)
  * [Mettre à jour Nibbler-NG](#mettre-à-jour-nibbler-ng)
  * [Votre jeton d'API Lichess (facultatif)](#votre-jeton-dapi-lichess-facultatif)
  * [Désinstaller Nibbler-NG](#désinstaller-nibbler-ng)
* [Utiliser Nibbler-NG](#utiliser-nibbler-ng)
  * [Premiers pas](#premiers-pas)
  * [Ce que Nibbler-NG sait faire](#ce-que-nibbler-ng-sait-faire)
  * [Créer une position](#créer-une-position)
  * [Jouer contre un moteur](#jouer-contre-un-moteur)
  * [Problèmes de mat](#problèmes-de-mat)
  * [Analyse de votre partie par IA](#analyse-de-votre-partie-par-ia)
  * [Pièces et plateaux](#pièces-et-plateaux)
  * [Astuces](#astuces)
* [À télécharger vous-même](#à-télécharger-vous-même)
  * [D'autres bibliothèques d'ouvertures](#dautres-bibliothèques-douvertures)
* [Fonctionnalités optionnelles](#fonctionnalités-optionnelles)
  * [Barre d'évaluation](#barre-dévaluation)
  * [Coordonnées](#coordonnées)
  * [Évaluation pendant une partie contre un moteur](#évaluation-pendant-une-partie-contre-un-moteur)
  * [Évaluations conservées dans le PGN (`[%eval]`)](#évaluations-conservées-dans-le-pgn-eval)
  * [Ouverture et code ECO dans le PGN](#ouverture-et-code-eco-dans-le-pgn)
  * [Bibliothèque d'ouvertures rechargée au démarrage](#bibliothèque-douvertures-rechargée-au-démarrage)
  * [Recherche d'une nouvelle version](#recherche-dune-nouvelle-version)
* [Lichess](#lichess)
  * [Charger mes parties Lichess](#charger-mes-parties-lichess)
  * [Charger une partie Lichess du presse-papiers](#charger-une-partie-lichess-du-presse-papiers)
  * [Importer cette partie sur Lichess](#importer-cette-partie-sur-lichess)
  * [Envoyer cette partie vers une étude privée](#envoyer-cette-partie-vers-une-étude-privée)
  * [Problème du jour](#problème-du-jour)
  * [Explorateur d'ouvertures et flèches de fréquence](#explorateur-douvertures-et-flèches-de-fréquence)
* [Réglages par défaut plus sûrs](#réglages-par-défaut-plus-sûrs)
* [Moteurs](#moteurs)
* [Bibliothèque d'ouvertures fournie](#bibliothèque-douvertures-fournie)
* [Crédits](#crédits)

## Installation

Les archives sont jointes à chaque version, dans la section [Releases](https://github.com/deuza/nibbler-ng/releases/latest) de ce dépôt. Pour la version 4.7.0 :

* **Windows** : `nibbler-ng-4.7.0-windows.zip`. Extrayez l'archive où vous voulez, puis lancez `nibbler-ng.exe`. Si Windows affiche un avertissement, cliquez sur Informations complémentaires, puis sur Exécuter quand même : `nibbler-ng.exe` n'est pas signé. À côté de `nibbler-ng.exe`, `Nibbler-NG website.url` ouvre le site web de Nibbler-NG dans votre navigateur. Au premier lancement, Nibbler-NG propose de s'ajouter au menu Démarrer et au bureau (voir "Premiers pas").
* **Linux** : `nibbler-ng-4.7.0-linux.tar.gz`. Dans le dossier où vous avez téléchargé l'archive, extrayez-la avec `tar -xzf nibbler-ng-4.7.0-linux.tar.gz` et lancez `nibbler-ng-4.7.0-linux/nibbler-ng`. Sous Ubuntu 24.04 ou plus récent, installez Nibbler-NG avec `install_linux.sh`. Ce script, joint à chaque version, s'emploie aussi sous les autres distributions. Il télécharge la dernière version et l'installe avec une entrée de menu, au choix pour tous les utilisateurs de l'ordinateur (dans `/opt/nibbler-ng`, avec `sudo`) ou pour vous seulement (dans `~/.local/share/nibbler-ng`) : `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_linux.sh`, puis `bash install_linux.sh`. Si Ubuntu ne trouve pas `curl`, lancez d'abord `sudo apt install curl`. À la fin, le script propose d'ajouter le moteur Lc0, qu'il compile sur votre ordinateur en quelques minutes. Lancez ce script et Nibbler-NG depuis votre compte, pas en root (voir [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation)).
* **macOS** : il n'y a pas d'application prête à l'emploi, car macOS bloque les applications téléchargées qui ne sont pas signées. Le script `install_mac.sh`, joint à chaque version, construit `Nibbler-NG.app` sur votre Mac à partir des sources de la version et de l'Electron officiel. Il l'installe ensuite, avec un lien vers son site web, au choix dans `/Applications/Nibbler-NG` pour tous les utilisateurs du Mac, avec `sudo`, ou dans `~/Applications/Nibbler-NG` pour vous seulement. Dans le Terminal : `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, puis `bash install_mac.sh` (voir [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation)).

Les archives Windows et Linux contiennent aussi un dossier `engines`, à côté de l'exécutable : Lc0 et Stockfish sous Windows, Stockfish sous Linux. Sous macOS, `install_mac.sh` n'ajoute aucun moteur. Sur un Mac à puce Apple Silicon, installez [Homebrew](https://brew.sh/), lancez les commandes que son installateur donne à la fin, puis `brew install stockfish lc0 fairy-stockfish` dans le Terminal, et Nibbler-NG utilisera ces moteurs à son prochain démarrage. L'installateur de Homebrew refuse les Mac à processeur Intel : téléchargez alors un moteur vous-même (voir [macOS](ENGINES.fr.md#macos) dans ENGINES.fr.md). Sous Linux, `install_linux.sh` peut ajouter Lc0 : voir [Lc0 et Maia sous Linux](ENGINES.fr.md#lc0-et-maia-sous-linux) dans ENGINES.fr.md. Sous Windows et Linux, Nibbler-NG peut aussi installer, à la demande, quatre autres moteurs contre lesquels jouer : voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md.

Sur tous les systèmes, macOS compris, Nibbler-NG peut aussi installer, à la demande, une base de problèmes de mat : voir "Problèmes de mat".

Nibbler-NG nécessite un système 64 bits : Windows 10 ou plus récent, macOS 13 (Ventura) ou plus récent, ou Linux. Les archives Windows et Linux sont construites pour les processeurs x64. Nibbler-NG est construit sur Electron 45.8.3, une version toujours maintenue (voir [Un Electron à jour](TECHNICAL.fr.md#un-electron-à-jour)).

Chaque version est accompagnée des sommes de contrôle de ses archives et de ses deux scripts d'installation, dans une liste signée avec la clé OpenPGP du mainteneur ([Vérifier une version](TECHNICAL.fr.md#vérifier-une-version)). Vous pouvez aussi reconstruire ses archives à l'identique depuis les sources ([Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version)).

### Mettre à jour Nibbler-NG

Au démarrage, Nibbler-NG vous dit qu'une nouvelle version est sortie, mais il ne l'installe jamais (voir "Recherche d'une nouvelle version"). Installez-la comme vous avez installé celle-ci. Elle retrouve vos réglages, votre jeton d'API Lichess et les problèmes de mat, qui sont dans le dossier de réglages de votre compte.

* **Après `install_linux.sh` ou `install_mac.sh`.** Fermez Nibbler-NG, puis téléchargez de nouveau le script et lancez-le. Il remplace la version installée, et vos moteurs gardent leurs réglages.
* **Une archive extraite à la main, sous Windows ou Linux.** Extrayez la nouvelle version dans son propre dossier et lancez-la depuis ce dossier : sous Windows, vos raccourcis ouvrent encore l'ancienne. Si une boîte vous parle alors de ces raccourcis, cliquez sur Open this copy. Gardez l'ancien dossier pour l'instant : la nouvelle version démarre encore le moteur qui s'y trouve. Dans Moteur > Choisir moteur connu..., où chaque moteur est affiché avec son dossier, choisissez le moteur du nouveau dossier, puis sa limite de nœuds. Pour Nibbler-NG, c'est un nouveau moteur, avec les réglages par défaut : refaites aussi les autres (Moteur > Threads, Moteur > Hash, Moteur > Choisir chemin Syzygy...). Ne supprimez l'ancien dossier qu'après ce choix : sinon, la nouvelle version afficherait `Engine not found` et n'aurait aucun moteur. Sous Windows, les moteurs en plus restent eux aussi dans l'ancien dossier : réinstallez-les avec Moteur > Installer les moteurs en plus...

Détails : [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) et [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md.

### Votre jeton d'API Lichess (facultatif)

Il faut un jeton d'API personnel pour charger vos parties Lichess et pour consulter l'explorateur d'ouvertures de Lichess (voir "Lichess"). Il en faut un aussi pour importer une partie sur votre compte Lichess, ou pour l'envoyer vers une étude privée. Si vous n'avez besoin de rien de tout cela, passez cette étape. Sinon, créez votre jeton sur Lichess avec l'un de ces trois liens :

* [Jeton sans permission](https://lichess.org/account/oauth/token/create?description=Nibbler-NG), pour vos parties, l'explorateur d'ouvertures et l'import d'une partie sur votre compte
* [Jeton avec les deux permissions déjà cochées](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read), pour charger aussi vos études et vos problèmes
* [Jeton avec les trois permissions déjà cochées](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read&scopes[]=study:write), pour envoyer aussi une partie vers une étude privée (la troisième permet aussi de modifier et de supprimer vos études)

Copiez le jeton, collez-le dans Lichess > Créer ou définir le jeton API..., puis cliquez sur Save. Cette boîte contient aussi le troisième lien. Gardez votre jeton aussi secret qu'un mot de passe. Tous les détails : [Le jeton d'API Lichess](TECHNICAL.fr.md#le-jeton-dapi-lichess).

### Désinstaller Nibbler-NG

Nibbler-NG n'a pas de désinstalleur et n'en a pas besoin : il tient dans deux dossiers, plus ses raccourcis sous Windows ou après `install_linux.sh`. Le premier est le dossier d'installation. Le second est le dossier de réglages de votre compte. Il contient vos réglages et, si vous les avez ajoutés, votre jeton d'API Lichess, les problèmes de mat (voir "Problèmes de mat") et, sous Linux, le moteur Lc0. Les moteurs en plus, si vous les avez installés, sont dans l'un ou l'autre de ces dossiers (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md). Fermez Nibbler-NG, puis supprimez les deux dossiers.

* **Windows.** Supprimez le dossier où vous avez extrait l'archive, `nibbler-ng-4.7.0-windows`, et les raccourcis que vous avez créés vous-même. Si Nibbler-NG a créé les siens, supprimez `Nibbler-NG` du bureau et le dossier `Nibbler-NG` du menu Démarrer. Pour le trouver, tapez `%APPDATA%\Microsoft\Windows\Start Menu\Programs` dans la barre d'adresse de l'Explorateur de fichiers. Tapez ensuite `%APPDATA%` dans la même barre d'adresse et supprimez le dossier de réglages, `Nibbler-NG`. Pour Windows, Nibbler-NG n'est pas une application installée : ne le cherchez pas dans la liste des applications.
* **Linux, archive extraite à la main.** Supprimez son dossier, `nibbler-ng-4.7.0-linux`, puis le dossier de réglages : `rm -r ~/.config/Nibbler-NG`.
* **Linux, après `install_linux.sh` pour tous les utilisateurs.** `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`, puis, pour chaque utilisateur, `rm -r ~/.config/Nibbler-NG`.
* **Linux, après `install_linux.sh` pour vous seulement.** `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg ~/.config/Nibbler-NG`. Si `XDG_DATA_HOME` ou `XDG_CONFIG_HOME` est défini sur votre compte, mettez son dossier à la place de `~/.local/share` ou de `~/.config` dans ces commandes.
* **macOS.** Mettez à la corbeille le dossier `Nibbler-NG` de `/Applications`, ou celui de `~/Applications`. Puis, dans le Finder, choisissez Aller > Aller au dossier..., tapez `~/Library/Application Support`, et mettez à la corbeille le dossier `Nibbler-NG` qui s'y trouve. macOS garde parfois un petit fichier de préférences pour l'application. Vous pouvez aussi le mettre à la corbeille : `~/Library/Preferences/com.deuza.nibbler-ng.plist`.
* **Un ordinateur partagé.** Chaque compte qui a lancé Nibbler-NG a son propre dossier de réglages : chaque utilisateur supprime le sien.
* **Ce qui n'est pas à Nibbler-NG reste** : les réseaux, les tables de finales et les bibliothèques d'ouvertures que vous avez téléchargés vous-même, les fichiers PGN que vous avez enregistrés, les moteurs de Homebrew sous macOS (`brew uninstall lc0 stockfish fairy-stockfish` les retire) et, sous Linux, les paquets installés pour compiler Lc0. Votre jeton d'API Lichess, lui, reste valable sur Lichess : supprimez-le aussi là-bas, dans la liste de vos jetons (`https://lichess.org/account/oauth/token`).
* **Pour garder vos réglages** pour une autre fois, copiez `config.json`, `engines.json` et `scripts` hors du dossier de réglages avant de le supprimer.

## Utiliser Nibbler-NG

Les noms de menus ci-dessous sont ceux des menus en français. Nibbler-NG démarre en anglais : l'étape 4 des premiers pas le passe en français.

### Premiers pas

1. **Régler les limites de nœuds.** Au premier lancement, Nibbler-NG démarre l'un des moteurs fournis, ou sous macOS un moteur de Homebrew, puis vous demande une limite de nœuds pour chacun d'eux, une boîte par moteur (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md). Un nœud est une position que le moteur examine. Le moteur Lc0 fourni n'utilise pas la carte graphique : il examine une centaine de nœuds par seconde, et Stockfish plusieurs centaines de milliers. Avec la même limite, Lc0 met donc bien plus de temps. Chaque boîte conseille un nombre de nœuds pour son moteur, soit une dizaine de secondes d'analyse par position : si vous hésitez, cliquez sur celui qui est marqué `(recommended)`. Vous pouvez aussi taper un autre nombre. Avec Unlimited, l'analyse dure jusqu'à ce que vous l'arrêtiez avec la barre d'espace. Vous pourrez changer cette limite ensuite dans Moteur > Limite - normal.

   ![La boîte qui demande la limite de nœuds de Stockfish, au premier lancement](files/misc/screenshots/first-start-node-limit.png)

2. **Utiliser la bibliothèque d'ouvertures, ou non.** Après les limites de nœuds, Nibbler-NG propose sa bibliothèque d'ouvertures (voir "Bibliothèque d'ouvertures fournie"). Avec Use this book, elle est chargée maintenant et à chaque démarrage. Avec No book, elle ne l'est pas. Vous pourrez la charger plus tard avec Jouer > Utiliser la bibliothèque fournie.

   ![La boîte qui propose la bibliothèque d'ouvertures fournie, au premier lancement](files/misc/screenshots/first-start-book.png)

3. **Sous Windows, ajouter les raccourcis, ou non.** Nibbler-NG propose ensuite de s'ajouter au bureau, et au menu Démarrer dans un dossier `Nibbler-NG` qui contient aussi un lien vers son site web. Avec Add the shortcuts, les raccourcis sont créés pour votre compte seulement, sans droits d'administrateur. Avec No shortcuts, rien n'est créé : vous pourrez les ajouter à tout moment avec Fichier > Ajouter au menu Démarrer et au bureau. Les nouveaux raccourcis remplacent vos autres raccourcis vers Nibbler-NG, sur le bureau et dans le menu Démarrer, qui vont à la Corbeille. Une icône de Nibbler-NG épinglée à la barre des tâches ouvre alors la même copie. Si vous utilisiez Nibbler-NG avant l'arrivée de ces raccourcis, il vous pose la question une seule fois, au démarrage suivant. Les raccourcis ouvrent la copie de Nibbler-NG qui les a créés : si vous lancez une autre copie, par exemple une nouvelle version extraite dans son propre dossier, Nibbler-NG propose de les faire pointer vers elle. Détails : [Raccourcis sous Windows](TECHNICAL.fr.md#raccourcis-sous-windows).
4. **Choisir la langue et les tailles.** Les menus sont d'abord en anglais. Le menu Language propose 18 langues : choisissez Français, puis relancez Nibbler-NG, comme il vous le demande. Si l'échiquier et le texte sont trop petits sur votre écran, agrandissez d'abord la fenêtre, puis l'échiquier et le texte dans le menu Tailles : un échiquier trop grand pour la fenêtre cache la liste des coups. Tailles > Police infobox agrandit aussi les boîtes.
5. **Charger une partie.** Utilisez Fichier > Ouvrir PGN... (Ctrl/Cmd+O), ou déposez un fichier PGN sur la fenêtre. Vous pouvez aussi copier un PGN ou une FEN, puis utiliser Fichier > Charger FEN / PGN du presse-papiers (Ctrl/Cmd+Shift+V). Un fichier de plusieurs parties s'ouvre sous forme de liste : cliquez sur une partie pour la charger. Arbre > Afficher la liste des parties PGN (Ctrl/Cmd+P) affiche de nouveau la liste. Les parties peuvent aussi venir directement de Lichess : voir "Lichess".

   ![La liste des parties d'un fichier PGN](files/misc/screenshots/fr/pgn-games-list.png)

6. **Analyser.** Analyse > Démarrer (Ctrl/Cmd+G) lance l'analyse, qui vous suit quand vous parcourez la partie. Analyse > Arrêter (Ctrl/Cmd+H) l'arrête. La barre d'espace fait les deux, de même qu'un clic sur `HALTED (go?)` ou `ANALYSIS (halt?)` dans la barre d'état, au-dessus de l'infobox. Si vous avez fixé une limite de nœuds, l'analyse s'arrête aussi quand elle l'atteint, et ne vous suit plus : pour la relancer sur la position où vous êtes, utilisez de nouveau Analyse > Démarrer. Pour qu'elle vous suive quand même, cochez Dev > Hacks et bidouilles > Autoriser analyse arrêtée. Analyse > Démarrer et verrouiller le moteur (Ctrl/Cmd+Shift+G) garde le moteur sur la position qu'il analyse, et Analyse > Retour à la position verrouillée vous y ramène.
7. **Parcourir la partie.** Les flèches gauche et droite du clavier font reculer et avancer, les flèches haut et bas passent à la variante précédente ou suivante, et les touches Origine et Fin (Home et End) mènent au début de la partie et à la fin de la ligne. La molette de la souris, au-dessus de l'échiquier, fait aussi reculer et avancer. Cliquez sur un coup de la liste des coups, ou sur un point du graphique, pour y aller. Pour jouer un coup, faites glisser la pièce, ou cliquez sur elle puis sur la case d'arrivée, ou cliquez sur la pointe de la flèche de ce coup : un coup différent de celui de la partie ouvre une variante. Quand le roi du camp qui a le trait est en échec, la barre d'état affiche `Check!`. Elle l'affiche aussi quand vous tentez un coup qui laisserait votre roi en échec : ce coup est refusé. Pour ouvrir une autre position, tapez ou collez sa FEN sous l'échiquier, puis appuyez sur Entrée.
8. **Jouer contre le moteur.** Jouer > Jouer contre un moteur... lance une nouvelle partie contre lui : vous choisissez son niveau et votre couleur (voir "Jouer contre un moteur"). Depuis n'importe quelle position, avec Jouer > Jouer cette couleur (F9), le moteur joue le camp qui a le trait, et vous jouez l'autre. Jouer > Démarrer auto-jeu (F11) le laisse jouer les deux camps. Jouer > Arrêter arrête le moteur. Il joue dès qu'il atteint la limite réglée dans Moteur > Limite - auto-éval / jeu, sauf dans une partie dont vous avez choisi le niveau.

   ![Le menu Jouer, ouvert sur Jouer contre un moteur...](files/misc/screenshots/fr/menu-play.png)

9. **Enregistrer.** Fichier > Sauvegarder cette partie... (Ctrl/Cmd+S) écrit la partie, avec ses variantes, dans un fichier PGN. Au début, un avertissement s'affiche et rien n'est enregistré : Nibbler-NG n'enregistre que la partie en cours, et un fichier existant est remplacé en entier, avec toutes ses parties. Une fois l'avertissement lu, cliquez sur Dev > Activer sauvegarde permanente pour pouvoir enregistrer. Fichier > Copier PGN dans le presse-papiers (Ctrl/Cmd+K) copie la partie. Avant cela, Fichier > Informations de la partie... vous permet de remplir ou de corriger ce que le PGN dit de la partie : les joueurs, leur Elo, l'événement, la ronde, le lieu, la date, l'ouverture et le résultat. Une partie commencée dans Nibbler-NG porte la balise `[Site "Nibbler-NG 4.7.0"]`, avec son numéro de version. Pour une partie contre un moteur, les balises nomment aussi le moteur, avec l'Elo que vous avez choisi, et vous-même, si la boîte de Jouer > Analyse de votre partie par IA... a retenu votre nom. Une partie que vous avez ouverte garde les siennes. Détails : [Le Site d'une partie](TECHNICAL.fr.md#le-site-dune-partie) et [Les balises d'une partie enregistrée](TECHNICAL.fr.md#les-balises-dune-partie-enregistrée).

   ![La boîte de Fichier > Informations de la partie..., avec la partie de l'Opéra ouverte](files/misc/screenshots/fr/game-info.png)

### Ce que Nibbler-NG sait faire

* **Analyse en direct.** Des flèches montrent sur l'échiquier les meilleurs coups du moteur. Leur évaluation et la suite prévue s'affichent dans le panneau de droite, l'infobox. Par défaut, le nombre à la pointe d'une flèche, comme le pourcentage de l'infobox, est le score que le moteur attend du coup, pour le camp qui a le trait : 100 pour un gain, 50 pour l'égalité. La flèche bleue indique le meilleur coup. Les autres couleurs disent ce qu'un coup perd par rapport à lui, sur ces 100 points : vert pour moins de 2, jaune pour moins de 4, rouge au-delà. Une flèche rouge marquée d'un `?` ne dit rien du coup : le moteur ne l'a pas examiné. La barre d'évaluation, à côté de l'échiquier, et un graphique suivent l'évaluation tout au long de la partie. Analyse > Oublier toutes les analyses (Ctrl/Cmd+.) efface tout ce que le moteur a calculé.
* **Statistiques.** Affichage > Stats infobox affiche pour chaque coup, si le moteur les fournit, les centipions (Ctrl/Cmd+T), les nœuds (N), la profondeur, la politique (P), l'évaluation statique (V), l'évaluation (Q), l'incertitude (U), la priorité de recherche (S), les coups restants (M) et gain / nulle / perte (WDL). Analyse > PDV taux de victoire, Analyse > PDV centipions et Analyse > PDV gain / nulle / perte règlent le point de vue de ces trois chiffres. Analyse > Copier infobox dans le presse-papiers copie le panneau.
* **Se concentrer sur des coups choisis.** Cliquez sur `focus?`, au début d'une ligne de l'infobox, pour que le moteur se concentre sur ce coup, ou sur plusieurs (la commande UCI `searchmoves`), ce qui est utile quand il néglige un coup qui vous intéresse. Analyse > Afficher les boutons de focus cache ces boutons, ou les affiche de nouveau. Analyse > Inverser le focus (Ctrl/Cmd+I) inverse la sélection, et Analyse > Effacer le focus l'annule.

  ![L'infobox de Lc0 concentré sur un coup, avec les statistiques affichées](files/misc/screenshots/infobox-stats.png)

* **Analyse automatique.** Analyse > Auto-évaluer la ligne (F12) évalue la position en cours, passe à la suivante, et ainsi de suite jusqu'à la fin de la ligne. Analyse > Auto-évaluer la ligne, en arrière (Shift+F12) fait le chemin inverse. Moteur > Limite - auto-éval / jeu fixe la limite de calcul pour chaque position.
* **Les choix du moteur.** Arbre > Jouer le choix du moteur joue l'un de ses quatre premiers choix (F1 à F4). Analyse > Clics PV règle ce que fait un clic sur un coup de l'infobox : rien, aller à sa position, ou ajouter comme variante la suite qui y mène.
* **Parties et variantes.** Nibbler-NG ouvre les fichiers PGN, les PGN ou les FEN du presse-papiers, et les positions que vous composez vous-même (voir "Créer une position"). Il accepte les variantes et les sous-variantes sans limite, et le Chess960 (Fichier > Nouvelle partie 960, si le moteur le gère). Le menu Arbre permet de revenir à la ligne principale (Ctrl/Cmd+R), de promouvoir une variante en ligne principale (Ctrl/Cmd+L) ou d'un niveau (Ctrl/Cmd+Up), et de supprimer le coup en cours avec sa suite (Ctrl/Cmd+Backspace), seulement sa suite (Arbre > Supprimer les coups suivants), ou les autres lignes. Une suppression ne peut pas être annulée. Les parties d'un même fichier sont listées par pages de 100. Une partie enregistrée garde les évaluations du moteur (`[%eval]`) : vous les retrouvez sur le graphique et sur la barre d'évaluation quand vous la rouvrez.
* **Jouer.** Jouer > Jouer contre un moteur... lance une nouvelle partie contre le moteur, au niveau de votre choix (voir "Jouer contre un moteur"). Pour partir d'une position de votre choix, composez-la d'abord (voir "Créer une position"). Vous réglez un Elo pour Stockfish, pour Maia, qui utilise le moteur Lc0, et pour les autres moteurs qui ont ce réglage, ou un Skill Level pour ceux qui n'ont que celui-là. Pendant cette partie, Jouer > Reprendre le coup (Ctrl/Cmd+Entrée) reprend votre dernier coup, Jouer > Afficher l'évaluation pendant la partie dit qui a l'avantage, et Jouer > Abandonner met fin à la partie par un abandon. Jouer > Jouer cette couleur (F9) et Jouer > Démarrer auto-jeu (F11) partent de n'importe quelle position. Avec Lc0, Jouer > Température et Jouer > Décroissance temp. coups rendent son jeu moins prévisible, mais un peu moins bon, sans rien changer à l'analyse. Jouer > Problèmes de mat propose des problèmes de mat tirés de Lichess, du mat en 1 au mat en 5 ou plus, ou d'un niveau gardé secret (voir "Problèmes de mat"). Jouer > Analyse de votre partie par IA... prépare, à partir d'une partie finie, un prompt à coller dans une IA conversationnelle (voir "Analyse de votre partie par IA").
* **Moteurs.** Lc0 et Stockfish sont fournis sous Windows. Sous Linux, Stockfish est fourni, et un script compile Lc0 (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md). Vous pouvez utiliser n'importe quel autre moteur UCI : choisissez son exécutable avec Moteur > Choisir moteur... Nibbler-NG vous demande une limite de nœuds pour chaque nouveau moteur (voir "Réglages par défaut plus sûrs"). Moteur > Choisir moteur connu... permet de passer d'un moteur à l'autre, parmi ceux que Nibbler-NG connaît, chacun avec ses réglages (voir [Régler un moteur](ENGINES.fr.md#régler-un-moteur) dans ENGINES.fr.md). Pour Lc0, choisissez son réseau dans Moteur > Poids, sauf si Lc0 en trouve déjà un de lui-même. Moteur > Scripts personnalisés envoie au moteur vos propres commandes de configuration, et Moteur > Redémarrer moteur le redémarre.
* **Tables de finales et bibliothèques d'ouvertures.** Moteur > Choisir chemin Syzygy... indique au moteur où sont vos tables de finales (vous pouvez sélectionner plusieurs dossiers à la fois). La bibliothèque d'ouvertures de GNU Chess est fournie avec Nibbler-NG (voir "Bibliothèque d'ouvertures fournie"), et Jouer > Utiliser bibliothèque Polyglot... et Jouer > Utiliser bibliothèque PGN... en chargent d'autres. Jouer > Limite profondeur bibliothèque fixe jusqu'à quel coup le moteur s'en sert, et Affichage > Flèches fréquence bibliothèque montre les coups qu'elle contient. Jouer > Recharger la bibliothèque au démarrage recharge à chaque démarrage la dernière que vous avez utilisée.
* **Affichage.** Le menu Affichage permet de retourner l'échiquier (Affichage > Retourner l'échiquier, Ctrl/Cmd+F), d'afficher ses coordonnées (Affichage > Coordonnées), de choisir le type des flèches (Affichage > Type de flèche, F5 à F8) et les coups fléchés (Affichage > Filtre flèches (Lc0) et Affichage > Filtre flèches (autres)). Il permet aussi de ne montrer que les flèches de la pièce cliquée (Affichage > Surbrillance pièce-clic) et de toujours signaler le coup joué (Affichage > Toujours montrer le coup joué (si connu)). Vous pouvez aussi changer les pièces et le plateau, parmi ceux de Lichess fournis avec Nibbler-NG (Affichage > Pièces et Affichage > Arrière-plan, voir "Pièces et plateaux"). Vous pouvez également utiliser vos propres pièces (Affichage > Pièces > Choisir dossier pièces... : des fichiers SVG ou PNG nommés comme `Q.png` ou `wQ.svg` pour une dame blanche et `_Q.png` ou `bQ.svg` pour une dame noire) et votre propre image d'échiquier (Affichage > Arrière-plan > Choisir image d'arrière-plan...). Si une image du dossier de pièces ne peut pas être lue, le dossier est refusé (`Some of the pieces in that folder could not be loaded.`), et les pièces ne changent pas.
* **Tailles.** Le menu Tailles règle la taille de l'échiquier (de 416 à 1280 pixels), des polices de l'infobox et de la liste des coups, des flèches et du graphique (0 le masque). Le fichier `config.json` permet des réglages plus fins (voir [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages)).
* **Lichess.** Le menu Lichess regroupe l'essentiel de ce qui utilise Lichess. Charger mes parties Lichess charge vos parties, vos études et vos problèmes. Charger une partie Lichess du presse-papiers charge une seule partie, à partir de son adresse. Importer cette partie sur Lichess... donne à la partie ouverte une page publique sur Lichess. Envoyer cette partie vers une étude privée... la range dans une étude privée, avec ses variantes. Problème du jour charge celui de Lichess, avec la partie dont il est tiré : Nibbler-NG vérifie vos coups comme le fait Lichess, sans moteur jusqu'à la fin, et Afficher la solution vous la donne. Résultats base (maîtres) et Résultats base (joueurs) ajoutent aux coups de l'infobox les résultats de l'explorateur d'ouvertures de Lichess, pour les parties des maîtres ou de tous ses joueurs. Les coups que le moteur n'a pas encore examinés sont classés selon ces données. Les requêtes s'arrêtent d'elles-mêmes quand la base n'a plus de parties (voir "Lichess").
* **Langues.** Le menu Langue (Language en anglais) propose 18 langues. Dans chacune, tous les menus sont traduits. Les messages et les boîtes restent en anglais, sauf le message qui suit un changement de langue et les questions posées avant de quitter ou d'abandonner une partie contre un moteur.

  ![Le menu Jouer en allemand (Partie), ouvert sur Problèmes de mat (Mattaufgaben)](files/misc/screenshots/menu-mate-puzzles-de.png)

* **Site web et manuel.** Fichier > Site web et manuel ouvre [www.nibbler-ng.net](https://www.nibbler-ng.net/fr/) dans votre navigateur, avec le manuel à un clic. Le site s'ouvre en français si vos menus sont en français, et en anglais sinon.
* **Mises à jour.** Au démarrage, Nibbler-NG demande à GitHub si une nouvelle version est sortie et, si oui, propose d'ouvrir sa page (voir "Recherche d'une nouvelle version"). Il ne télécharge et n'installe jamais rien sans votre accord : seuls les moteurs en plus et les problèmes de mat se téléchargent, à votre demande (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md, et "Problèmes de mat").
* **Réglages.** Vos choix sont conservés d'un démarrage à l'autre. Dev > Afficher config.json et Dev > Afficher engines.json ouvrent le dossier où ils sont enregistrés, décrit dans [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages).
* **Journaux.** Dev > Afficher le journal affiche les messages du moteur et de Nibbler-NG. Dev > Journalisation > Utiliser fichier journal... écrit les échanges avec le moteur dans un fichier, par défaut sans ses lignes `info`.

### Créer une position

Fichier > Créer une position... (Ctrl/Cmd+B) ouvre une boîte avec son propre échiquier et une palette des douze pièces, pour composer la position de votre choix : un diagramme trouvé dans un livre, une finale, un problème. La boîte s'ouvre sur la position affichée, et votre partie ne change pas tant que vous n'avez pas cliqué sur Use this position ou sur Play it against an engine.

![La boîte de Fichier > Créer une position..., avec le cavalier blanc choisi](files/misc/screenshots/fr/set-up-position.png)

* **Les pièces.** Cliquez sur une pièce de la palette, puis sur chaque case où la poser. Un second clic sur la même case la vide, tout comme un clic droit. Vous pouvez aussi faire glisser les pièces : de la palette à l'échiquier, d'une case à l'autre, ou hors de l'échiquier pour les retirer.
* **L'échiquier.** Start position place la position de départ, Empty retire toutes les pièces, As it was rétablit la position affichée à l'ouverture de la boîte, et Flip retourne l'échiquier.
* **Trait, roques, prise en passant.** Choisissez le camp qui a le trait, puis les roques et la case de la prise en passant, parmi ceux que les pièces permettent. Le champ du dessous donne la FEN de la position : vous pouvez la copier, ou en coller une autre, qui s'affiche aussitôt sur l'échiquier.
* **Ce que la boîte refuse.** Certaines positions ne peuvent venir d'aucune partie, par exemple sans roi ou avec neuf pions blancs, et un moteur comme Stockfish s'arrête dès qu'on lui en donne une. La boîte indique alors quoi changer, par exemple `White has 2 queens and 8 pawns. An extra piece can only be a promoted pawn: remove a pawn.` En attendant, Use this position et Play it against an engine restent grisés.
* **Ensuite.** Use this position place votre position sur l'échiquier principal, dans une nouvelle partie : vous pouvez l'analyser, ou la jouer avec Jouer > Jouer cette couleur (F9). Play it against an engine fait de même, puis ouvre la boîte de Jouer > Jouer contre un moteur... : choisissez le niveau du moteur et votre couleur, et la partie commence à votre position. Ce bouton reste grisé quand la partie est déjà finie dans cette position, par un mat par exemple.
* **Une position tirée d'une partie.** Comme la boîte s'ouvre sur la position affichée, vous pouvez aussi reprendre une partie à son moment critique : ouvrez son PGN, allez à cette position, puis ouvrez la boîte et cliquez sur Play it against an engine. Pour rejouer la même position, revenez au début de votre partie et recommencez.

### Jouer contre un moteur

Jouer > Jouer contre un moteur... ouvre une boîte où vous faites trois choix, puis lance une nouvelle partie :

![La boîte de Jouer contre un moteur, avec Stockfish et un Elo de 1500](files/misc/screenshots/fr/play-box.png)

1. **Quel moteur.** La boîte affiche le moteur en service et, en dessous, les autres moteurs que Nibbler-NG connaît (ceux de Moteur > Choisir moteur connu...), avec l'Elo que chacun accepte, s'il a un réglage d'Elo. Cliquez sur l'un d'eux pour changer d'adversaire : la boîte revient dès qu'il est prêt. Si Lc0 est l'un d'eux, ou s'il est en service, une ligne `Maia` s'ajoute en tête de liste : cliquez dessus pour jouer contre les réseaux Maia, qui utilisent ce moteur (voir [Réseaux Maia fournis](ENGINES.fr.md#réseaux-maia-fournis) dans ENGINES.fr.md).

   ![La même boîte après un clic sur Maia](files/misc/screenshots/fr/play-box-maia.png)

2. **Quel niveau.** Avec un moteur qui a un réglage d'Elo, comme Stockfish, tapez un Elo entre les deux bornes affichées, de 1320 à 3190 pour Stockfish 19. Avec Maia, tapez un Elo de la même façon, de 1100 à 1900 : c'est le plus proche des neuf réseaux qui joue. Si le moteur n'a pas de réglage d'Elo mais un Skill Level, la boîte vous demande ce niveau, entre ses propres bornes. Tout autre moteur, Lc0 lui-même compris, joue à pleine force, et la boîte l'indique.
3. **Votre couleur.** Cliquez sur White (les Blancs), Black (les Noirs) ou Random (au hasard) : la partie commence aussitôt, sur un nouvel échiquier tourné de votre côté. Cancel, ou la touche Échap, ferme la boîte sans lancer de partie.

À savoir :

* **Pendant la partie.** La barre d'état affiche en bleu le niveau du moteur, par exemple `Elo 1500`, `Maia 1300` pour le réseau Maia qui joue, ou `Skill Level 5`. Elle affiche aussi `Check!` quand le roi du camp qui a le trait est en échec. Quand vous avez choisi un Elo ou un Skill Level, le moteur dispose d'une seconde par coup, quelles que soient ses limites habituelles. Maia trouve son coup en un instant. Si une bibliothèque d'ouvertures est chargée, le moteur y prend d'abord ses coups (voir "Bibliothèque d'ouvertures fournie").

  ![Une partie contre Stockfish à un Elo de 1500, avec son niveau dans la barre d'état](files/misc/screenshots/fr/play-game.png)

* **À un rythme humain.** Le moteur attend un peu avant de jouer : chacun de ses coups, ceux de la bibliothèque compris, s'affiche entre une demi-seconde et une seconde et demie après le vôtre, selon un délai tiré au hasard à chaque coup. S'il réfléchit plus longtemps, aucun délai ne s'ajoute.
* **Chacun son tour.** Tant que c'est au moteur de jouer, un clic ou un glisser-déposer sur l'échiquier reste sans effet, et la barre d'état affiche `Wait for the engine's move.`
* **L'analyse reste cachée.** Pendant la partie, la barre d'évaluation reste rayée, l'échiquier ne montre aucune flèche du moteur, de la bibliothèque ni de Lichess, et l'infobox et le graphique restent vides. Un clic sur l'une de vos pièces montre toujours où elle peut aller (Affichage > Surbrillance pièce-clic) : ces flèches sont toutes identiques, rouges et marquées d'un `?`, comme pour une position que le moteur n'a pas analysée. Tout le reste réapparaît dès que la partie est finie ou que vous la quittez. Pour voir quand même l'évaluation, cochez Jouer > Afficher l'évaluation pendant la partie (voir "Évaluation pendant une partie contre un moteur").
* **Réglages du moteur.** Changer Moteur > MultiPV, Moteur > Threads, Moteur > Hash ou la plupart des autres réglages du moteur ne met pas fin à la partie : le nouveau réglage prend effet au coup suivant du moteur.
* **La fin de la partie.** Quand la partie se termine sur l'échiquier, la barre d'état affiche la raison et le résultat, de votre point de vue : `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, ou pour une nulle, par exemple `Stalemate: draw, 1/2-1/2`. Ce message reste affiché tant que la position finale est à l'écran. Votre camp est celui que le moteur ne joue pas. Si vous avez changé de camp en cours de route avec Jouer > Jouer cette couleur (F9), c'est votre nouveau camp qui compte, pour ce résultat comme pour la couleur que Jouer > Analyse de votre partie par IA... propose ensuite.
* **Quitter la partie.** Avant toute action qui mettrait fin à la partie, Nibbler-NG vous demande : `Quitter la partie contre le moteur ?` Répondez par OK ou Annuler (Cancel sur certains systèmes). Ces actions sont notamment : parcourir la partie (flèches du clavier, menu Arbre, un clic dans les coups ou sur le graphique, la molette de la souris), commencer ou ouvrir une autre partie ou une autre position (menu Fichier, Jouer > Problèmes de mat > Nouveau problème, la FEN sous l'échiquier, un fichier déposé sur la fenêtre, Lichess), utiliser Analyse > Démarrer, Analyse > Arrêter, Jouer > Arrêter ou Jouer > Démarrer auto-jeu, changer de moteur ou le redémarrer, importer la partie sur Lichess ou l'envoyer vers une étude privée, fermer Nibbler-NG. OK quitte la partie : le moteur s'arrête, et son analyse s'affiche de nouveau. Annuler (ou Cancel), ou la touche Échap, vous ramène à la partie, là où elle en était. Rien n'est demandé une fois la partie finie.
* **Abandonner.** Jouer > Abandonner, juste en dessous de Jouer > Reprendre le coup, n'est actif que pendant la partie, et demande confirmation : `Abandonner la partie ?` Avec OK, vous perdez : `0-1` si vous jouez les Blancs, `1-0` si vous jouez les Noirs, et la barre d'état l'indique, par exemple `You resigned: 0-1`. Le moteur s'arrête, son analyse s'affiche de nouveau, et la partie est finie pour de bon : Jouer > Jouer cette couleur (F9) fait alors jouer le moteur à pleine force, analyse affichée. La position sur l'échiquier reste telle quelle, comme après un mat. Si vous enregistrez ensuite la partie (Fichier > Sauvegarder cette partie...), le fichier porte le résultat, écrit comme le veut la norme PGN pour un abandon : `[Result "0-1"]`, et `0-1` après le dernier coup. Annuler (ou Cancel), ou la touche Échap, vous ramène à la partie.
* **Seulement pour la partie.** Le niveau choisi n'est jamais enregistré dans les réglages du moteur. Avant toute autre recherche, comme Analyse > Démarrer ou Jouer > Démarrer auto-jeu, Nibbler-NG remet le moteur à pleine force : une analyse n'est jamais faite par un moteur bridé.
* **Reprendre un coup.** Jouer > Reprendre le coup (Ctrl/Cmd+Entrée) remet la partie là où elle en était avant votre dernier coup. Vous en jouez un autre, et la partie continue au même niveau, sans montrer l'analyse. Recommencez pour revenir plus loin, jusqu'à votre premier coup. C'est possible pendant que le moteur réfléchit, et aussi quand la partie vient de finir sur l'échiquier, par un mat par exemple, mais pas après Jouer > Abandonner. Les coups repris disparaissent de la partie : ils ne sont ni dans le PGN que vous enregistrez, ni dans ce que reçoit une IA ou Lichess.
* **Continuer une partie que vous avez quittée.** Jouer > Jouer cette couleur (F9) relance le moteur au même niveau, pour le camp qui a le trait, et cache de nouveau son analyse : si c'est à vous de jouer, jouez d'abord votre coup. Ce niveau est gardé jusqu'à ce qu'une autre partie soit ouverte ou lancée, ou que vous abandonniez. Une partie lancée directement avec Jouer > Jouer cette couleur, sans passer par la boîte, laisse l'analyse visible et se quitte sans confirmation.
* **Depuis une autre position.** Jouer > Jouer contre un moteur... part toujours de la position de départ habituelle. Pour toute autre position, comme une finale, un moment d'un PGN ou une position de départ de Chess960 (Fichier > Nouvelle partie 960), passez par le bouton Play it against an engine de Fichier > Créer une position... (voir "Créer une position"). Pour le Chess960, le moteur doit savoir y jouer : ce n'est pas le cas d'Arasan, et la boîte l'indique.
* **Un Elo est un repère approximatif.** Chaque moteur a sa propre échelle : deux moteurs réglés sur le même Elo n'ont pas le même niveau, et ce nombre n'est pas un classement parmi les joueurs humains. Faites des essais, et gardez pour chaque moteur la valeur qui vous convient.
* **D'autres moteurs.** La boîte demande un Elo pour tout moteur qui a les deux réglages habituels, `UCI_LimitStrength` et `UCI_Elo`, entre les bornes de ce moteur. Nibbler-NG en installe quatre à la demande, sous Windows et Linux : Arasan, Fairy-Stockfish, Gaia et Velvet (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md). La boîte demande aussi un Elo pour Maia-3, que vous pouvez installer vous-même, et un niveau pour un moteur qui n'a qu'un `Skill Level`. Pour ajouter tout autre moteur, voir [D'autres moteurs](ENGINES.fr.md#dautres-moteurs) dans ENGINES.fr.md.
* **Pour aller plus loin.** Nibbler-NG fait simple : ni profil de joueur, ni pendule, ni classement. Pour un programme complet de jeu et d'entraînement, avec de nombreux moteurs de tous niveaux, voyez [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **Plus de détails** sur les commandes envoyées au moteur, le temps par coup, le rythme de ses coups et les limites : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md.

### Problèmes de mat

Jouer > Problèmes de mat vous propose des positions où il y a un mat à trouver. Ce sont les problèmes de mat de la base de Lichess, près de deux millions, tirés de parties jouées sur Lichess, du mat en 1 au mat en 5 ou plus.

1. **Installer la base, une fois.** Jouer > Problèmes de mat > Installer la base des problèmes... ouvre une boîte qui annonce ce qui sera téléchargé, depuis quelle adresse et dans quel dossier. Le téléchargement fait environ 70 Mo, depuis la page de votre version de Nibbler-NG sur GitHub, et la base occupe environ 160 Mo dans le dossier de réglages de Nibbler-NG. Rien n'est téléchargé avant que vous cliquiez sur Download and install. D'ici là, Nouveau problème et les niveaux sont grisés. Les problèmes de mat fonctionnent sous Windows, Linux et macOS, avec ou sans moteur.

   ![La boîte de Jouer > Problèmes de mat > Installer la base des problèmes..., avant le téléchargement](files/misc/screenshots/fr/mate-install-box.png)

   ![La même boîte une fois la base installée](files/misc/screenshots/fr/mate-install-done.png)

2. **Choisir un niveau.** Cochez Mat en 1, Mat en 2, Mat en 3, Mat en 4, Mat en 5 ou plus, ou Niveau mystère. Mat en 1 est coché au départ, et Nibbler-NG garde votre choix.

   ![Jouer > Problèmes de mat, avec Mat en 2 coché](files/misc/screenshots/fr/menu-mate-puzzles.png)

3. **Nouveau problème.** Jouer > Problèmes de mat > Nouveau problème charge un problème de ce niveau, tiré au hasard. L'échiquier s'ouvre juste après le dernier coup de votre adversaire, tourné de votre côté : c'est à vous de jouer. Le coup de votre adversaire est le premier de la liste des coups. La barre d'état donne le niveau et le camp qui a le trait, par exemple "Mate in 2, White to play.". Relancez Nouveau problème pour en avoir un autre.

   ![Un mat en 2 : les Noirs jouent, après le dernier coup de l'adversaire](files/misc/screenshots/fr/mate-puzzle.png)

4. **Trouver le mat.** Jouez vos coups sur l'échiquier, comme pour le problème du jour (voir "Problème du jour") : après un bon coup, la barre d'état affiche "Correct, keep going." et votre adversaire répond. Après un mauvais coup, elle affiche "Not the move, try again." et le coup est repris. Au mat, elle affiche "Puzzle solved!". Tout coup qui fait mat résout le problème, même si ce n'est pas celui de Lichess. Comme sur Lichess, aucun moteur ne vous aide jusqu'à la fin.

   ![Le même problème, résolu en deux coups](files/misc/screenshots/fr/mate-puzzle-solved.png)

À savoir :

* **Niveau mystère.** Nibbler-NG tire d'abord au sort l'un des cinq niveaux, à chances égales, et la barre d'état affiche "Mate in ?". Vous ne connaissez la longueur du mat qu'à la fin : "Puzzle solved! It was a mate in 3.", ou "It was a mate in 3." si vous affichez la solution. Avec Mat en 5 ou plus, la longueur exacte du mat est aussi donnée à la fin.
* **Abandonner.** Jouer > Problèmes de mat > Afficher la solution ajoute la solution à la position du problème, et la flèche droite la joue coup par coup. Lichess > Problème du jour > Afficher la solution fait la même chose, et chacune des deux entrées convient aux deux sortes de problèmes.
* **Le problème sur Lichess.** Une fois le problème terminé, résolu ou sa solution affichée, Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre sa page sur Lichess dans votre navigateur. D'ici là, l'entrée est grisée. Elle fonctionne aussi pour le problème du jour.
* **La partie.** Un problème remplace la partie ouverte sans confirmation, sauf pendant une partie contre un moteur. Fichier > Sauvegarder cette partie... écrit dans le PGN l'identifiant du problème sur Lichess, son niveau et sa cote (ces deux derniers à la fin seulement pour le niveau mystère). Une fois le problème terminé, la partie est une partie ordinaire : vous pouvez l'analyser, ou la sauvegarder.
* **Rien n'est gardé.** Nibbler-NG ne garde ni historique ni score de vos problèmes : aucun fichier n'est écrit pendant que vous les jouez.
* **Une nouvelle version de Nibbler-NG.** Chaque version est publiée avec la base de problèmes de Lichess du moment. Les problèmes installés restent utilisables après une mise à jour. Pour avoir les nouveaux, réinstallez la base : la boîte indique laquelle vous avez.
* **Plus de détails** sur la base, le téléchargement et ses vérifications, et la façon dont les problèmes sont tirés au sort : [Problèmes de mat](TECHNICAL.fr.md#problèmes-de-mat) dans TECHNICAL.fr.md.

### Analyse de votre partie par IA

Jouer > Analyse de votre partie par IA... prépare, à partir d'une partie finie, un prompt pour une IA conversationnelle, comme Claude, ChatGPT, Copilot, Gemini ou Vibe (l'ancien Le Chat). Il contient des consignes qui donnent à l'IA le rôle d'un entraîneur d'échecs, la partie en PGN et les chiffres du moteur pour chaque coup. Nibbler-NG copie le prompt dans le presse-papiers, et vous le collez dans l'IA de votre choix. Nibbler-NG n'envoie rien à l'IA.

1. **Une partie finie.** La partie doit finir par un mat ou une nulle, ou avoir un résultat : une partie que vous avez abandonnée (Jouer > Abandonner), un PGN qui en donne un, comme une partie de Lichess, ou une partie à laquelle vous en donnez un dans Fichier > Informations de la partie... Elle doit aussi partir de la position de départ habituelle, pas d'une FEN, d'un problème ni du Chess960. Si votre partie ne convient pas, un message vous dit pourquoi.
2. **La boîte.** Elle vous demande, en anglais comme les autres boîtes :
   * votre nom et votre Elo approximatif, tous deux facultatifs. Donnez de préférence votre nom sur Lichess : avec un jeton d'API Lichess, le champ est déjà rempli avec le nom de votre compte, sauf si vous en avez enregistré un autre.
   * votre couleur : White (Blancs), Black (Noirs), ou Neither (aucune), pour que les deux camps soient commentés. Après une partie de Jouer > Jouer contre un moteur..., votre couleur est déjà choisie. C'est aussi le cas quand le nom enregistré est celui d'un des joueurs de la partie.
   * si Nibbler-NG doit retenir votre nom et votre Elo sur cet ordinateur : Yes (oui) par défaut. Avec No (non), ils sont oubliés.
   * la langue de la réponse, par défaut celle des menus, et si l'IA doit vous tutoyer (tu, du) ou vous vouvoyer (vous, Sie).
   * une question de votre part, facultative, à laquelle l'IA répondra à la fin.
   * si le moteur en service doit d'abord évaluer toute la partie, et avec quelle limite par position : 1 000 000 de nœuds par défaut, ou un nombre de secondes. Pour un moteur limité par le temps, comme Arasan, la boîte propose des secondes.
3. **L'évaluation.** Avec Yes, Nibbler-NG revient au début de la partie et évalue chaque position, comme le fait Analyse > Auto-évaluer la ligne. Stockfish et les moteurs du même genre ne cherchent alors qu'une ligne (MultiPV 1), ce qui va plus vite, puis reprennent votre MultiPV. Lc0 et les moteurs de sa famille sont refusés ici, car trop lents sans carte graphique : chargez d'abord Stockfish, ou répondez No. Analyse > Arrêter, tout déplacement dans la partie, ou un coup joué sur l'échiquier, arrête l'évaluation, et rien n'est copié. Avec No, le prompt reprend les évaluations déjà présentes, celles d'une analyse précédente ou les `[%eval]` d'un PGN. Le moteur ne juge alors un coup que si les positions d'avant et d'après sont toutes deux évaluées : les autres coups sont marqués `not judged` (non jugé), et l'IA est prévenue qu'ils peuvent cacher des erreurs. S'il n'y a aucune évaluation, l'IA reçoit la partie sans aucun chiffre, et la juge seule. Après une partie de Jouer > Jouer contre un moteur..., le moteur n'a calculé qu'à son tour, et aucun de vos coups n'est donc jugé : répondez Yes, sauf si Jouer > Afficher l'évaluation pendant la partie était cochée.
4. **Le prompt.** Une dernière boîte confirme que le prompt est dans le presse-papiers. Elle donne le nombre de coups évalués, le nombre de vos coups que le moteur a jugés s'il ne les a pas tous jugés, et la liste de vos coups faibles. Copy again copie de nouveau le prompt.

Bon à savoir :

* **Ce que contient le prompt.** Pour chaque coup : son évaluation, et s'il était dans la bibliothèque d'ouvertures, si vous en avez chargé une. Pour chaque imprécision, erreur ou gaffe : ce qu'elle a coûté, si l'adversaire en a profité, la meilleure ligne du moteur et la position d'avant le coup (FEN). Pour toute la partie : les roques, le moment où les dames ont quitté l'échiquier, le début de la finale, et le coup à partir duquel le gagnant a gardé un avantage décisif. Plus l'IA reçoit de faits, moins elle en invente.
* **Le nom de l'ouverture.** Avec un jeton d'API Lichess, Nibbler-NG le demande à l'explorateur d'ouvertures de Lichess, même si vous avez répondu No. Il lui envoie les premiers coups de la partie, 20 au plus. Si Lichess ne donne pas ce nom, la dernière boîte dit pourquoi. Dans ce cas, comme sans jeton, l'IA a pour consigne de décrire les premiers coups plutôt que d'inventer un nom. Pour une partie de Lichess, l'ouverture est déjà dans le PGN, sauf si vous changez ses coups.
* **Pas de pendule.** Une partie de Jouer > Jouer contre un moteur... n'a pas de pendule, et le prompt l'indique. Pour une partie de Lichess, la cadence est donnée, mais pas le temps de chaque coup.
* **Une IA peut se tromper.** Vérifiez sur l'échiquier ce qu'elle dit. Le prompt lui demande de s'en tenir aux chiffres du moteur et de vérifier son PGN, mais chaque IA le suit plus ou moins bien.
* **Plus de détails** sur les chiffres, les seuils et ce qui est demandé à Lichess : [Analyse de votre partie par IA](TECHNICAL.fr.md#analyse-de-votre-partie-par-ia) dans TECHNICAL.fr.md.

### Pièces et plateaux

En plus de ses propres pièces et de son plateau gris, Nibbler-NG est fourni avec 16 jeux de pièces et 24 plateaux de Lichess, à choisir dans Affichage > Pièces et Affichage > Arrière-plan.

* **Pièces.** Les 16 jeux d'Affichage > Pièces portent les noms que leurs auteurs leur ont donnés, les mêmes dans toutes les langues : Cburnett, Celtic, Chessnut, Fantasy, Firi, Kiwen-suwi, Letter, Merida, Mpchess, Papercut, Pirouetti, Pixel, Rhosgfx, Shapes, Spatial et Totoy. Par défaut remet les pièces de Nibbler-NG.
* **Plateaux.** Affichage > Arrière-plan propose cinq plateaux de deux couleurs (Marron, Bleu, Vert, Violet et Kaki), puis 19 plateaux en images : bois, érable, marbre, métal, cuir, toile et d'autres. Par défaut remet le plateau gris.
* **Un clic suffit.** Les pièces ou le plateau changent tout de suite, l'entrée est cochée dans le menu, et Nibbler-NG garde votre choix pour les démarrages suivants.

  ![Affichage > Pièces, Cburnett coché, sur le plateau Bois 4](files/misc/screenshots/fr/menu-pieces.png)

* **Vos propres pièces et images.** Affichage > Pièces > Choisir dossier pièces... charge votre propre dossier de pièces, des fichiers SVG ou PNG nommés comme `Q.png` pour une dame blanche et `_Q.png` pour une dame noire, ou comme chez Lichess, `wQ.svg` et `bQ.svg`. Un jeu de pièces de Lichess fonctionne donc tel quel. Affichage > Arrière-plan > Choisir image d'arrière-plan... charge une image de l'échiquier entier. Aucune entrée du menu n'est alors cochée. Pour revenir en arrière, choisissez un jeu ou un plateau du menu, ou Par défaut.
* **Une nouvelle installation.** Nibbler-NG retient le nom du jeu et du plateau, pas l'emplacement de leurs fichiers. Il les retrouve donc après une nouvelle installation, même dans un autre dossier.
* **Licences.** Les jeux et les plateaux sont libres, chacun sous la licence de ses auteurs. La liste des licences et la façon de vérifier les fichiers : [Pièces et plateaux fournis](TECHNICAL.fr.md#pièces-et-plateaux-fournis) dans TECHNICAL.fr.md.

### Astuces

* Un moteur perd une partie de ce qu'il a calculé quand la position change. Avec Affichage > Afficher PV au survol (Ctrl/Cmd+D), survolez une ligne du panneau de droite pour voir sur l'échiquier la position où elle mène, sans changer la position analysée. Pour voir ses coups se jouer un par un, choisissez Affichage > Méthode d'affichage PV > Animer. Vous pouvez arrêter le moteur pendant ce temps, pour que les lignes ne changent pas sous votre curseur.

## À télécharger vous-même

Nibbler-NG est fourni avec le nécessaire pour analyser et pour jouer, hormis les moteurs sous macOS. Ce qui suit est facultatif et se télécharge à part.

Pour d'autres moteurs, des réseaux pour Lc0 ou les tables de finales Syzygy, voir [À télécharger vous-même](ENGINES.fr.md#à-télécharger-vous-même) dans ENGINES.fr.md.

### D'autres bibliothèques d'ouvertures

Jouer > Utiliser bibliothèque Polyglot... charge n'importe quelle bibliothèque au format Polyglot (`.bin`), comme celle du paquet gratuit [Perfect 2023 books](https://sites.google.com/site/computerschess/perfect-2023-books). Jouer > Utiliser bibliothèque PGN... en construit une à partir d'un fichier PGN d'au plus 20 Mo environ (Dev > Hacks et bidouilles > Accepter toute taille fichier lève la limite). Pour une collection plus grande, comme un mois de la [Lichess Elite Database](https://database.nikonoel.fr/), qui réunit des parties des plus forts joueurs de Lichess, construisez une bibliothèque Polyglot avec `polyglot`, un paquet de Debian et d'Ubuntu : `polyglot make-book -pgn parties.pgn -bin bibliotheque.bin -max-ply 20`.

## Fonctionnalités optionnelles

Chacune est une case à cocher d'un menu, et votre choix est conservé : vous pouvez l'activer ou la désactiver à tout moment.

| Fonctionnalité | Où l'activer ou la désactiver | Par défaut |
| --- | --- | --- |
| Barre d'évaluation | Affichage > Barre d'évaluation | activée |
| Coordonnées | Affichage > Coordonnées | activées |
| Évaluation pendant une partie contre un moteur | Jouer > Afficher l'évaluation pendant la partie | désactivée |
| `[%eval]` dans le PGN enregistré, relu au chargement | Fichier > Statistiques PGN sauvegardées > Évaluation | activé |
| Ouverture et code ECO dans le PGN | Fichier > Statistiques PGN sauvegardées > Ouverture et code ECO | désactivés |
| Recherche d'une nouvelle version | Fichier > Rechercher une nouvelle version au démarrage | activée |
| Bibliothèque d'ouvertures rechargée au démarrage | Jouer > Recharger la bibliothèque au démarrage | désactivée, sauf si vous acceptez la bibliothèque fournie au premier lancement |

### Barre d'évaluation

Une barre verticale, à gauche de l'échiquier, affiche l'évaluation de la position en cours. C'est la même valeur que celle du graphique : elle évolue pendant que le moteur calcule, et elle peut aussi venir d'un fichier PGN. La part des Blancs remplit la barre par le bas, ou par le haut quand l'échiquier est retourné. Tant qu'une position n'a pas d'évaluation, la barre affiche des rayures grises. Sa largeur suit la taille des cases.

### Coordonnées

Les colonnes sont indiquées le long du bord inférieur et les rangées le long du bord gauche, dans le coin des cases : 16 étiquettes discrètes, colorées pour rester lisibles sur les cases claires comme sur les sombres. Elles suivent l'échiquier quand vous le retournez, et elles sont dessinées au-dessus des pièces et des surbrillances, si bien que leur aspect ne dépend pas du camp qui a le trait. Elles ne gênent jamais le déplacement d'une pièce à la souris.

### Évaluation pendant une partie contre un moteur

Une partie de Jouer > Jouer contre un moteur... cache normalement toute évaluation. Pour savoir qui a l'avantage pendant que vous jouez, cochez Jouer > Afficher l'évaluation pendant la partie, avant la partie ou à tout moment pendant celle-ci. Stockfish suit alors la partie à côté de votre adversaire, à pleine force, à raison de 0,3 seconde par position. Il ne joue jamais de coup. La barre d'évaluation et le graphique montrent ce qu'il trouve, et l'infobox donne :

* **L'évaluation**, en pions, du point de vue des Blancs : `+0.35` est un peu mieux pour les Blancs, `-2.10` nettement mieux pour les Noirs. `#+3` veut dire que les Blancs matent en 3 coups, et `#-3` que ce sont les Noirs.
* **La fin de la bibliothèque d'ouvertures**, si vous en avez chargé une : le premier coup qu'elle ne contient pas.
* **Les coups faibles des deux camps**, le dernier en premier, par exemple `14. Rxd5: blunder (+0.10 to -3.20)`. Ce sont, du plus léger au plus grave, une imprécision (inaccuracy), une erreur (mistake) ou une gaffe (blunder), selon la même échelle que dans l'analyse par IA.

![Une partie contre Stockfish avec son évaluation : la barre, le graphique, et les coups faibles des deux camps](files/misc/screenshots/fr/play-evaluation.png)

Les flèches et les lignes des moteurs restent cachées. Après la partie, ces évaluations restent sur le graphique, vont dans le PGN que vous enregistrez, et Jouer > Analyse de votre partie par IA... peut s'en servir sans nouvelle recherche. Stockfish occupe environ 250 Mo de mémoire, et s'arrête avec la partie. Si Nibbler-NG ne le trouve pas, l'infobox le dit, et la partie continue. Détails : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur).

### Évaluations conservées dans le PGN (`[%eval]`)

L'entrée Fichier > Statistiques PGN sauvegardées > Évaluation, cochée par défaut, enregistre l'évaluation de chaque coup dans le fichier PGN, sous la forme d'un commentaire `[%eval]`, comme dans les exports de Lichess. Quand vous rouvrez le fichier, vous retrouvez les évaluations sur le graphique et sur la barre d'évaluation, sans lancer le moteur. Dès que le moteur analyse de nouveau une position, sa propre évaluation prend le relais. Quand cette entrée est décochée, Nibbler-NG n'écrit aucun commentaire `[%eval]` et ignore ceux des fichiers qu'il ouvre. Les entrées placées au-dessus, comme EV et Centipions, écrivent les statistiques du moteur sous forme de texte, que Nibbler-NG ne relit pas. Détails : [Évaluations dans le PGN](TECHNICAL.fr.md#évaluations-dans-le-pgn).

![Le graphique tracé à partir d'un fichier PGN, moteur arrêté](files/misc/screenshots/fr/pgn-eval.png)

*Le moteur est arrêté : le graphique provient des commentaires `[%eval]` du fichier, écrits par Stockfish 19 avec Analyse > Auto-évaluer la ligne.*

### Ouverture et code ECO dans le PGN

Quand Fichier > Statistiques PGN sauvegardées > Ouverture et code ECO est cochée, une partie que vous enregistrez reçoit aussi le nom de son ouverture et son code ECO, par exemple `[ECO "C55"]` et `[Opening "Italian Game: Two Knights Defense"]`. Ces noms sont ceux de Lichess, en anglais. Ils sont fournis avec Nibbler-NG, qui ne demande rien à Internet pour cela. Pour une seule partie, vous pouvez vous passer de cette case : Fichier > Informations de la partie... affiche l'ouverture trouvée d'après les coups, et Apply l'ajoute au PGN. Si le PGN que vous avez ouvert nomme déjà son ouverture, ce nom reste, sauf si vous changez les coups. Détails : [Les balises d'une partie enregistrée](TECHNICAL.fr.md#les-balises-dune-partie-enregistrée).

### Bibliothèque d'ouvertures rechargée au démarrage

Nibbler-NG oublie la bibliothèque d'ouvertures à chaque fermeture. Avec cette option, celle qui était en service à la fermeture, Polyglot ou PGN, est rechargée au démarrage. Si vous acceptez la bibliothèque fournie au premier lancement, cette option est activée en même temps. Les chargements sont inscrits dans le journal, et si le fichier a été déplacé ou supprimé, Nibbler-NG l'indique en rouge et cesse de le chercher.

![Messages du journal quand la bibliothèque fournie est rechargée, puis quand le fichier d'une bibliothèque a disparu](files/misc/screenshots/book-reload.png)

### Recherche d'une nouvelle version

Au démarrage, Nibbler-NG demande à GitHub quelle est la dernière version publiée de Nibbler-NG. Si elle est plus récente que la vôtre, une boîte vous en informe et propose Open the download page, qui ouvre la page de cette version dans votre navigateur, ou Later. Rien n'est téléchargé ni installé. Sans connexion Internet, ou si GitHub ne répond pas, rien ne s'affiche. Pour ne plus faire cette requête, décochez Fichier > Rechercher une nouvelle version au démarrage. Détails : [Recherche d'une nouvelle version](TECHNICAL.fr.md#recherche-dune-nouvelle-version).

![La boîte qui annonce une nouvelle version](files/misc/screenshots/new-version.png)

*Pour cette capture, une version 4.3.0 a été annoncée à Nibbler-NG 4.2.0.*

## Lichess

Le menu Lichess, entre Jouer et Dev, regroupe ce qui utilise Lichess. Seuls les problèmes de mat et l'analyse par IA sont ailleurs, dans le menu Jouer. Nibbler-NG utilise Lichess à dix endroits.

| Fonction | Où | Jeton d'API Lichess | Contacte Lichess |
| --- | --- | --- | --- |
| Charger mes parties Lichess | Lichess > Charger mes parties Lichess > Toutes, Évaluées, Victoires, Défaites, Nulles, Favoris, Importées, Études, Problèmes | obligatoire, avec une permission pour Études et une autre pour Problèmes | quand vous lancez la commande |
| Charger une partie Lichess du presse-papiers | Lichess > Charger une partie Lichess du presse-papiers | inutile | quand vous lancez la commande |
| Importer cette partie sur Lichess | Lichess > Importer cette partie sur Lichess... | envoyé si vous en avez un : à l'ouverture de la boîte, pour obtenir le nom de votre compte, puis avec la partie, sauf si vous l'envoyez sans votre compte | à l'ouverture de la boîte, si vous avez un jeton ou si la partie vient de Lichess, puis quand vous envoyez la partie |
| Envoyer cette partie vers une étude privée | Lichess > Envoyer cette partie vers une étude privée... | obligatoire, avec deux permissions | à l'ouverture de la boîte, puis quand vous envoyez la partie |
| Problème du jour | Lichess > Problème du jour > Charger le problème du jour, Afficher la solution | inutile | quand vous chargez le problème |
| Problèmes de mat (voir "Problèmes de mat") | Jouer > Problèmes de mat | inutile | jamais : les problèmes viennent de la page de votre version de Nibbler-NG, sur GitHub, et Voir le problème sur Lichess ouvre la page dans votre navigateur |
| Analyse de votre partie par IA (voir "Analyse de votre partie par IA") | Jouer > Analyse de votre partie par IA... | envoyé si vous en avez un | avec un jeton seulement, pour le nom de votre compte et celui de l'ouverture |
| Explorateur d'ouvertures | Lichess > Résultats base (maîtres), Résultats base (joueurs) | obligatoire | dès que l'une des deux entrées est cochée, au démarrage et à chaque nouvelle position, sauf pendant une partie contre un moteur ou un problème, jusqu'à ce que la base n'ait plus de parties ou que Lichess refuse le jeton |
| Flèches fréquence Lichess | Lichess > Flèches fréquence Lichess (Ctrl/Cmd+E) | aucun de plus | aucune requête de plus : les flèches dessinent les résultats de l'explorateur |
| Révoquer le jeton | Lichess > Révoquer le jeton sur Lichess | le jeton lui-même, pour le révoquer | quand vous lancez la commande |

Ces fonctions partagent un seul réglage, le jeton d'API Lichess. Pour le créer, lancez Lichess > Créer ou définir le jeton API..., ou consultez [Votre jeton d'API Lichess](#votre-jeton-dapi-lichess-facultatif), dans "Installation". Lichess > Supprimer le jeton de cet ordinateur ne l'efface que de cet ordinateur : il reste valable tant que vous ne l'avez pas supprimé sur Lichess. Lichess > Révoquer le jeton sur Lichess demande à Lichess de le révoquer, puis l'efface aussi de cet ordinateur. Ces deux entrées demandent confirmation, et sont grisées tant qu'aucun jeton n'est enregistré. Ce que chaque fonction envoie à Lichess et les messages d'erreur sont décrits dans [TECHNICAL.fr.md](TECHNICAL.fr.md#lichess).

### Charger mes parties Lichess

Lichess > Charger mes parties Lichess est un sous-menu de neuf entrées : les sept types de parties des onglets d'un profil Lichess (Toutes, Évaluées, Victoires, Défaites, Nulles, Favoris et Importées), puis Études et Problèmes. Elles ont toutes besoin du jeton : sans lui, Nibbler-NG vous prévient et n'envoie rien.

1. Pour les parties et les problèmes, Nibbler-NG vous demande combien en charger. La boîte propose 100 : tapez n'importe quel nombre entier, 1 ou plus, puis cliquez sur Load ou appuyez sur Entrée. Toute autre saisie est refusée, avec un message en rouge dans la boîte. Cancel ferme la boîte et n'envoie rien. Études ne pose pas la question : les chapitres de toutes vos études sont chargés.
2. Nibbler-NG demande à Lichess à qui appartient le jeton, puis les parties, les chapitres ou les problèmes de ce compte.
3. Il les présente dans une liste. Chaque ligne commence par une date, à l'heure de votre ordinateur. Cliquez sur une ligne pour la charger. Tant que la liste n'est pas arrivée, la barre d'état affiche "Loading games from Lichess..." (ou studies, ou puzzles).

![La liste des parties d'un compte Lichess](files/misc/screenshots/fr/lichess-games.png)

*Le compte "Nibbler Fan" a été inventé pour cette capture : ses parties sont des parties célèbres, jouées de 1851 à 1925.*

Ce que vous obtenez :

* **Parties** : jusqu'au nombre demandé, les plus récentes d'abord, sans les pendules ni l'analyse de Lichess. Nibbler-NG ne garde que les échecs standard, aux cadences habituelles, et le Chess960. Une partie en cours n'est jamais chargée, car Lichess interdit toute aide extérieure pendant une partie.
* **Études** : chaque chapitre, en échecs standard ou Chess960, de vos études publiques, non répertoriées ou privées, avec ses variantes. La liste affiche l'étude et le chapitre. Un chapitre analysé par l'ordinateur de Lichess garde ses évaluations, affichées sur le graphique si l'option `[%eval]` est activée.
* **Problèmes** : les derniers problèmes que vous avez joués, les plus récents d'abord. Chacun s'ouvre à la position où vous deviez jouer, avec la solution en ligne principale, et la liste affiche son identifiant, sa cote, et si vous l'avez résolu (solved) ou non (failed).
* **La partie ouverte n'est pas touchée** tant que vous ne cliquez pas sur une ligne de la liste, mais la liste d'un fichier PGN ouvert auparavant est remplacée dès que la nouvelle apparaît. Si la liste n'a qu'une ligne, elle est chargée aussitôt et remplace la partie ouverte, sans confirmation.

Ce que chaque entrée demande à Lichess, ses filtres et le débit de Lichess sont décrits dans [Charger mes parties Lichess](TECHNICAL.fr.md#charger-mes-parties-lichess).

### Charger une partie Lichess du presse-papiers

Copiez l'adresse d'une partie Lichess, ou son identifiant de 8 lettres ou chiffres, puis lancez Lichess > Charger une partie Lichess du presse-papiers. La partie est chargée aussitôt, sans liste, à sa première position. Elle remplace la partie ouverte sans confirmation, sauf pendant une partie contre un moteur, et le moteur est arrêté. Le jeton n'est jamais envoyé, et une partie encore en cours est refusée. Pour les adresses acceptées, voir [Charger une partie Lichess du presse-papiers](TECHNICAL.fr.md#charger-une-partie-lichess-du-presse-papiers).

### Importer cette partie sur Lichess

Lichess > Importer cette partie sur Lichess... donne à la partie ouverte sa propre page sur Lichess, dont vous pouvez ensuite partager l'adresse. La partie peut être celle que vous venez de jouer contre un moteur, ou celle d'un fichier PGN, pourvu qu'elle compte au moins un coup. La commande fonctionne avec ou sans jeton d'API Lichess.

![La boîte qui affiche tout ce qui sera envoyé à Lichess](files/misc/screenshots/fr/lichess-import.png)

1. **Vérifiez ce qui sera envoyé.** La boîte affiche le nom et l'Elo des joueurs, l'événement, la ronde, le lieu, la date et le résultat. Corrigez-les à votre guise, ou videz un champ. La façon dont la partie s'est terminée, si elle est connue, et les coups de la ligne principale sont envoyés avec, sans commentaires, variantes ni évaluations.
2. **Choisissez le compte.** Avec un jeton, la partie va sur votre compte Lichess : sa page affiche le nom de ce compte, et vous êtes la seule personne à pouvoir ensuite la supprimer, depuis cette page. Pour l'envoyer sans votre compte, cliquez sur "without an account" : plus personne ne pourra alors la supprimer, pas même vous.
3. **Cliquez sur Make this game public on Lichess.** La partie n'est pas envoyée avant ce clic. Sa page s'ouvre ensuite dans votre navigateur, et la partie ne change pas dans Nibbler-NG.

À savoir :

* **La page est publique.** Tout le monde peut l'ouvrir. Pour garder une partie privée, [envoyez-la plutôt vers une étude privée](#envoyer-cette-partie-vers-une-étude-privée).
* **Une partie de Lichess n'est pas renvoyée.** La boîte vous donne sa page. Si vous changez ses coups, elle devient une nouvelle partie. Le nom des joueurs est alors retiré, puisqu'ils n'ont pas joué ces coups.
* **Une étude privée reste privée.** Pour un chapitre d'étude aussi, la boîte vous donne sa page et n'envoie rien. Elle n'envoie pas non plus une partie d'une diffusion Lichess, qui peut elle aussi être privée. Si vous en changez les coups, vous obtenez une nouvelle partie, sans le nom de l'étude ou de la diffusion.
* **Un problème n'est pas une partie.** Un problème de Lichess n'est jamais importé : la boîte vous donne sa page.

Ce qui est envoyé, et ce que Lichess en fait, sont décrits dans [Importer cette partie sur Lichess](TECHNICAL.fr.md#importer-cette-partie-sur-lichess).

### Envoyer cette partie vers une étude privée

Lichess > Envoyer cette partie vers une étude privée... copie la partie ouverte sur Lichess, mais la garde privée : elle devient un chapitre d'une étude privée, réservée à vous et aux personnes que vous y invitez. La partie doit compter au moins un coup, et la commande a besoin d'un jeton d'API Lichess qui permet de modifier vos études. Si le vôtre ne le permet pas, Nibbler-NG vous donne le lien pour en créer un autre.

![La boîte qui envoie la partie ouverte vers une étude privée](files/misc/screenshots/fr/lichess-study.png)

1. **Choisissez l'étude.** Nibbler-NG peut en créer une nouvelle, ou ajouter la partie à l'une des vôtres. Une étude contient 64 chapitres au plus. La fois suivante, la boîte propose la dernière que vous avez utilisée.
2. **Nommez le chapitre.** La boîte propose le nom des joueurs.
3. **Cliquez sur Send to this study.** La partie n'est pas envoyée avant ce clic. Le chapitre s'ouvre ensuite dans votre navigateur, à condition qu'il soit connecté à votre compte Lichess, et la partie ne change pas dans Nibbler-NG.

À savoir :

* **Vos variantes partent avec la partie.** Les statistiques du moteur cochées dans Fichier > Statistiques PGN sauvegardées (certaines le sont par défaut) partent aussi. Elles deviennent des commentaires, sauf Évaluation, que Lichess ne lit pas dans une étude. Les commentaires d'un fichier PGN que vous avez ouvert ne partent pas : Nibbler-NG ne les conserve pas.
* **Seule une étude privée est acceptée.** Une nouvelle étude est créée privée. Si vous choisissez l'une des vôtres, Nibbler-NG vérifie d'abord auprès de Lichess qu'elle est bien privée. Si elle ne l'est pas, la partie n'est pas envoyée, et la boîte vous le dit.
* **L'étude est à vous.** Sur Lichess, vous pouvez la partager, la modifier ou la supprimer quand vous voulez.
* **Protégez ce jeton.** Il permet aussi de modifier et de supprimer toutes vos études.

Ce qui est envoyé, et ce que Lichess en fait, sont décrits dans [Envoyer cette partie vers une étude privée](TECHNICAL.fr.md#envoyer-cette-partie-vers-une-étude-privée).

### Problème du jour

Lichess > Problème du jour > Charger le problème du jour charge le problème du jour de Lichess, sans jeton, avec la partie dont il est tiré et le nom de ses joueurs. L'échiquier s'ouvre à la position du problème. Cette partie remplace la partie ouverte sans confirmation, sauf pendant une partie contre un moteur, et le moteur est arrêté. La solution de Lichess est gardée à part : ni la liste des coups ni les flèches du clavier ne la dévoilent.

![Un problème du jour de Lichess, à la position où vous devez jouer](files/misc/screenshots/fr/puzzle.png)

Le coup surligné est celui de votre adversaire : c'est à vous de jouer. L'échiquier ne se tourne pas de lui-même : si vous jouez les Noirs, Affichage > Retourner l'échiquier (Ctrl/Cmd+F) met votre camp en bas. Jouez vos coups sur l'échiquier, comme sur Lichess. Après un bon coup, la barre d'état affiche "Correct, keep going." en vert, et Nibbler-NG joue la réponse de la solution une demi-seconde plus tard. Après un mauvais coup, elle affiche "Not the move, try again." en rouge, et le coup est repris une demi-seconde plus tard, mais il reste dans la liste des coups. Au dernier coup de la solution, ou dès que vous faites mat, elle affiche "Puzzle solved!". Comme sur Lichess, aucun moteur ne vous aide avant la fin du problème : Analyse > Démarrer et les autres commandes qui lancent le moteur sont refusées, avec le message "Solve the puzzle first, or show its solution." en jaune. L'infobox reste vide : la liste des coups légaux trahirait celui qui fait mat. L'explorateur d'ouvertures n'interroge pas Lichess et n'affiche rien. Une fois le problème résolu, ou sa solution affichée, le moteur est de nouveau disponible et vos coups ne sont plus jugés.

![Le même problème après un bon coup, et la réponse de la solution](files/misc/screenshots/fr/puzzle-correct.png)

Pour abandonner, lancez Lichess > Problème du jour > Afficher la solution. La solution s'ajoute à la position du problème, en ligne principale, et l'échiquier y revient : la flèche droite la joue alors coup par coup. Vos essais restent dans la liste des coups, en variantes, et les coups justes que vous avez déjà joués sont gardés. La solution est déjà sur votre ordinateur : l'afficher ne la demande pas à Lichess. Une fois le problème terminé, Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre sa page sur Lichess, dans votre navigateur. Détails : [Problème du jour](TECHNICAL.fr.md#problème-du-jour).

### Explorateur d'ouvertures et flèches de fréquence

Lichess > Résultats base (maîtres) et Lichess > Résultats base (joueurs) activent l'explorateur d'ouvertures de Lichess, sur les parties des maîtres ou sur les parties classées de tous ses joueurs. Il faut un jeton d'API Lichess pour les deux : sans lui, Nibbler-NG vous prévient et ne coche rien. Retirer le jeton désactive aussi l'explorateur. Une seule des deux entrées peut être cochée. Un clic sur celle qui est cochée désactive l'explorateur, comme au départ. Quand l'explorateur est actif, les statistiques des coups les plus joués, dans l'infobox, se terminent par des chiffres comme `API win: 54.2% freq: 31% [12.3k]` : le score du coup (victoires plus la moitié des nulles), la fréquence à laquelle il est joué, et le nombre de parties. Les autres coups affichent `API: ?`. Lichess > Flèches fréquence Lichess (Ctrl/Cmd+E) dessine ces fréquences sous forme de flèches à la place de celles du moteur. Le long d'une ligne, Nibbler-NG cesse d'interroger Lichess après trois positions sans aucun coup dans la base, que ce soit au coup 5 ou au coup 40. Il recommence dès que vous remontez la ligne. Si Lichess refuse votre jeton, la barre d'état l'indique en rouge, et Nibbler-NG n'envoie plus aucune requête tant que vous n'avez pas défini un autre jeton ou coché de nouveau l'une des deux entrées. Détails : [Explorateur d'ouvertures](TECHNICAL.fr.md#explorateur-douvertures).

![Les résultats des maîtres après 1. e4, en chiffres dans l'infobox et en flèches](files/misc/screenshots/fr/online-api.png)

*Résultats base (maîtres) après 1. e4, avec Lichess > Flèches fréquence Lichess activé.*

## Réglages par défaut plus sûrs

Il n'y a rien à activer : ces réglages s'appliquent à une nouvelle installation ou à un nouveau moteur. Ceux que vous avez déjà ne changent pas.

**Un nouveau moteur ne lance pas de recherche sans fin.** Il démarre avec une limite de 1 nœud (une seule position) : sa première recherche s'arrête aussitôt, au lieu d'occuper le processeur jusqu'à ce que vous l'arrêtiez. Nibbler-NG vous demande la limite dès que vous ajoutez le moteur (Moteur > Choisir moteur...), et, au premier lancement, pour chacun de ses moteurs (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md). Cliquez sur une valeur, tapez-en une autre, ou cliquez sur Unlimited pour une recherche qui ne s'arrête jamais d'elle-même. Votre choix est enregistré aussitôt. Si vous fermez la boîte sans choisir (Échap), la limite reste à 1. Vous pouvez la modifier à tout moment dans Moteur > Limite - normal, où Autre valeur... ouvre de nouveau cette boîte. Un moteur déjà présent dans `engines.json` garde sa limite.

**L'accélération matérielle de l'interface est désactivée sur une nouvelle installation**, afin que Nibbler-NG fonctionne d'emblée sur de petites machines : la fenêtre est dessinée sans accélération matérielle (les moteurs ne sont pas concernés). Pour activer cette accélération, décochez Dev > Désactiver accélération matérielle GUI, puis relancez Nibbler-NG.

## Moteurs

L'archive Windows contient Lc0 et Stockfish, et l'archive Linux contient Stockfish. Sous Linux, le script `install_linux.sh` peut aussi compiler Lc0 sur votre ordinateur. Sous macOS, Nibbler-NG utilise les moteurs Lc0 et Stockfish de Homebrew. Sous Windows et Linux, Moteur > Installer les moteurs en plus... ajoute quatre moteurs contre lesquels jouer, à l'Elo de votre choix. Sous macOS, Homebrew en propose un, Fairy-Stockfish, que Nibbler-NG trouve aussi. Enfin, avec les neuf réseaux Maia fournis avec Nibbler-NG, Lc0 joue comme des joueurs de Lichess classés de 1100 à 1900. Ce qu'est chaque moteur, comment l'installer et le régler, ce que vous pouvez ajouter, et où en savoir plus sur Lc0 et Stockfish : [ENGINES.fr.md](ENGINES.fr.md).

![Moteur > Choisir moteur connu..., avec six moteurs](files/misc/screenshots/fr/known-engines.png)

*Sous Linux : le moteur Stockfish fourni, Lc0 compilé par `install_lc0.sh`, et les quatre moteurs en plus.*

## Bibliothèque d'ouvertures fournie

Nibbler-NG est fourni avec la bibliothèque d'ouvertures de [GNU Chess](https://www.gnu.org/software/chess/), au format Polyglot et dans le domaine public. Au premier lancement, après les limites de nœuds des moteurs, une boîte vous la propose. Use this book la charge aussitôt et active Jouer > Recharger la bibliothèque au démarrage, pour que vous la retrouviez à chaque démarrage. Avec No book, ou la touche Échap, elle n'est pas chargée.

* **À quoi elle sert.** La bibliothèque sert quand le moteur joue, avec Jouer > Jouer contre un moteur..., Jouer > Jouer cette couleur (F9) ou Jouer > Démarrer auto-jeu (F11). Tant que la position s'y trouve, et jusqu'à Jouer > Limite profondeur bibliothèque (10 coups par défaut), le moteur joue l'un des coups qu'elle contient, tiré au hasard selon son poids. Il calcule ensuite comme d'habitude. Affichage > Flèches fréquence bibliothèque trace les coups de la bibliothèque à la place de ceux du moteur. L'analyse n'utilise pas la bibliothèque.
* **Ce qu'elle contient.** 149 694 positions et 180 358 coups, tirés de 145 716 parties de maîtres. Dans la position de départ, 1. e4 et 1. d4 viennent en tête, puis 1. Cf3 et 1. c4.

  ![Les coups de la bibliothèque dans la position de départ, tracés par Affichage > Flèches fréquence bibliothèque](files/misc/screenshots/fr/book-arrows.png)

* **Plus tard.** Jouer > Utiliser la bibliothèque fournie la charge à tout moment, et un second clic sur cette entrée, ou Jouer > Décharger biblio / annuler chargement, la décharge. Avec Jouer > Recharger la bibliothèque au démarrage, la bibliothèque en service est rechargée au démarrage suivant. Une bibliothèque chargée avec Jouer > Utiliser bibliothèque Polyglot... ou Jouer > Utiliser bibliothèque PGN... prend sa place.
* **Si la boîte ne s'affiche pas.** Elle ne s'affiche qu'au premier lancement, quand Nibbler-NG ne trouve pas de `config.json` dans son dossier de réglages, et pas si vous avez fermé une boîte de limite de nœuds avec Échap. Utilisez alors Jouer > Utiliser la bibliothèque fournie.
* **Une nouvelle installation.** Nibbler-NG retient que vous utilisez la bibliothèque fournie, pas l'emplacement de son fichier. Il la retrouve donc après une nouvelle installation, même dans un autre dossier.
* **Plus de détails** sur le fichier, sa provenance et sa vérification : [Bibliothèque d'ouvertures fournie](TECHNICAL.fr.md#bibliothèque-douvertures-fournie) dans TECHNICAL.fr.md.

## Crédits

Questions, signalements de bogues et suggestions : <github@deuza.net>.

Nibbler-NG est initialement un fork de [Nibbler](https://github.com/rooklift/nibbler), créé par rooklift, dont il partage la licence GPL-3.0. Nibbler-NG est développé par DeuZa.

Les moteurs fournis avec Nibbler-NG sont l'œuvre de leurs propres projets, sous leurs propres licences (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis)) : Lc0 par le projet Leela Chess Zero, Stockfish par les développeurs de Stockfish.

La bibliothèque d'ouvertures fournie avec Nibbler-NG est celle de GNU Chess, constituée par Stuart Cracraft et Simon Waters, dans le domaine public (voir [Bibliothèque d'ouvertures fournie](TECHNICAL.fr.md#bibliothèque-douvertures-fournie)).

Les réseaux Maia fournis avec Nibbler-NG sont l'œuvre de Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg et Ashton Anderson, sous licence GPL-3.0 (voir [Réseaux Maia fournis](ENGINES.fr.md#réseaux-maia-fournis)).

Les problèmes de mat viennent de la [base de problèmes de Lichess](https://database.lichess.org/#puzzles), sous licence Creative Commons CC0 (voir "Problèmes de mat"). Le nom des ouvertures vient aussi de Lichess, de sa [liste des ouvertures](https://github.com/lichess-org/chess-openings), dans le domaine public (voir "Ouverture et code ECO dans le PGN").

Le dessin des pièces par défaut est celui de Merida, d'Armando Hernandez Marroquin, un jeu que Lichess propose aussi ([lichess.org](https://lichess.org)). Les 16 jeux de pièces et les 24 plateaux d'Affichage > Pièces et d'Affichage > Arrière-plan viennent de Lichess, chacun sous la licence de ses auteurs (voir [Pièces et plateaux fournis](TECHNICAL.fr.md#pièces-et-plateaux-fournis)). L'icône, un chat Bengal qui grignote un pion, a été dessinée pour Nibbler-NG.

Les captures d'écran ont été faites sous Linux, avec Nibbler-NG 4.7.0, Lc0 0.32.1 et son réseau 791556, et Stockfish 19. Elles montrent la partie de l'Opéra (Paul Morphy contre le duc de Brunswick et le comte Isouard, Paris 1858), d'autres parties célèbres jouées de 1851 à 1925, un problème du jour de Lichess, et un problème de mat de sa base de problèmes.

<p align="center">With ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>

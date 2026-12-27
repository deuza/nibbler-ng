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

[English](README.md) | **Français** | Site web : [www.nibbler-ng.net](https://www.nibbler-ng.net/fr/)

Nibbler-NG est une interface d'analyse en temps réel pour moteurs d'échecs : un moteur tourne en arrière-plan, et Nibbler-NG affiche en permanence ce qu'il pense de la position en cours. Il est prêt dès le premier lancement. Ses moteurs sont fournis : [Leela Chess Zero](https://lczero.org/) (Lc0) et [Stockfish](https://stockfishchess.org/) sous Windows, Stockfish sous Linux, et sous macOS il utilise ceux de Homebrew. Un livre d'ouverture est fourni aussi, et ses réglages ménagent un ordinateur modeste. Vous pouvez ajouter tout autre moteur UCI, comme Rodent IV, Texel ou Berserk (voir [D'autres moteurs](ENGINES.fr.md#dautres-moteurs) dans ENGINES.fr.md). Vous pouvez charger et analyser des parties, faire examiner au moteur des coups précis, jouer contre lui à la force de votre choix, le laisser jouer contre lui-même, et résoudre des problèmes de mat tirés de [Lichess](https://lichess.org/).

![Lc0 analysant la partie de l'Opéra, barre d'évaluation et coordonnées activées](files/misc/screenshots/fr/analysis.png)

*Lc0 0.32.1, avec le réseau 791556, analyse la partie de l'Opéra (Morphy, Paris 1858) après 8...c6 : son premier choix, 9. Fg5, est le coup que Morphy a joué. La barre d'évaluation et les coordonnées sont activées, et le graphique a été rempli à partir des commentaires `[%eval]` du fichier PGN.*

Ce README explique comment installer et utiliser Nibbler-NG. Ses moteurs, ceux qui sont fournis et ceux que vous ajoutez, sont décrits dans [ENGINES.fr.md](ENGINES.fr.md). Ses détails techniques (fichiers de réglages, Electron, ce qui sort de votre machine, jeton d'API Lichess, détails des commandes Lichess et leurs messages d'erreur, recherche d'une nouvelle version, PGN, partie contre un moteur, problèmes de mat, façon dont Nibbler-NG trouve et installe ses moteurs, livre d'ouverture fourni, scripts d'installation, vérification d'une version, construction d'une version, lancement depuis les sources, essai d'une modification, site web) sont dans [TECHNICAL.fr.md](TECHNICAL.fr.md).

## Sommaire

* [Installation](#installation)
  * [Votre jeton d'API Lichess (facultatif)](#votre-jeton-dapi-lichess-facultatif)
  * [Désinstaller Nibbler-NG](#désinstaller-nibbler-ng)
* [Utiliser Nibbler-NG](#utiliser-nibbler-ng)
  * [Premiers pas](#premiers-pas)
  * [Ce que Nibbler-NG sait faire](#ce-que-nibbler-ng-sait-faire)
  * [Jouer contre un moteur](#jouer-contre-un-moteur)
  * [Problèmes de mat](#problèmes-de-mat)
  * [Analyse de votre partie par IA](#analyse-de-votre-partie-par-ia)
  * [Pièces et plateaux](#pièces-et-plateaux)
  * [Astuces](#astuces)
* [À télécharger vous-même](#à-télécharger-vous-même)
  * [D'autres livres d'ouverture](#dautres-livres-douverture)
* [Fonctionnalités optionnelles](#fonctionnalités-optionnelles)
  * [Barre d'évaluation](#barre-dévaluation)
  * [Coordonnées](#coordonnées)
  * [Évaluations conservées dans le PGN (`[%eval]`)](#évaluations-conservées-dans-le-pgn-eval)
  * [Livre d'ouverture rechargé au démarrage](#livre-douverture-rechargé-au-démarrage)
  * [Recherche d'une nouvelle version](#recherche-dune-nouvelle-version)
* [Lichess](#lichess)
  * [Charger mes parties Lichess](#charger-mes-parties-lichess)
  * [Charger une partie Lichess du presse-papiers](#charger-une-partie-lichess-du-presse-papiers)
  * [Problème du jour](#problème-du-jour)
  * [Explorateur d'ouvertures et flèches de fréquence](#explorateur-douvertures-et-flèches-de-fréquence)
* [Réglages par défaut plus sûrs](#réglages-par-défaut-plus-sûrs)
* [Moteurs](#moteurs)
* [Livre d'ouverture fourni](#livre-douverture-fourni)
* [Crédits](#crédits)

## Installation

Les archives sont jointes à chaque version, dans la section [Releases](https://github.com/deuza/nibbler-ng/releases/latest) de ce dépôt. Pour la version 4.4.0 :

* **Windows** : `nibbler-ng-4.4.0-windows.zip`. Extrayez-la où vous voulez et lancez `nibbler-ng.exe`. À côté, `Nibbler-NG on GitHub.url` ouvre la page de ce dépôt dans votre navigateur. Au premier lancement, Nibbler-NG propose de s'ajouter au menu Démarrer et au bureau (voir "Premiers pas").
* **Linux** : `nibbler-ng-4.4.0-linux.tar.gz`. Extrayez-la avec `tar -xzf nibbler-ng-4.4.0-linux.tar.gz` et lancez `nibbler-ng-4.4.0-linux/nibbler-ng`. Vous pouvez aussi passer par le script `install.sh`, joint lui aussi à chaque version, qui télécharge la dernière version et l'installe avec une entrée de menu, au choix pour tous les utilisateurs de l'ordinateur (dans `/opt/nibbler-ng`, avec `sudo`) ou pour vous seulement (dans `~/.local/share/nibbler-ng`) : `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install.sh`, puis `bash install.sh`. Lancez-le, ainsi que Nibbler-NG, depuis votre compte, pas en root (voir [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation)).
* **macOS** : il n'y a pas d'application prête à l'emploi, car macOS bloque une application non signée téléchargée telle quelle. Le script `install_mac.sh`, joint à chaque version, construit `Nibbler-NG.app` sur votre Mac à partir des sources de la version et de l'Electron officiel, puis le range, avec un lien vers ce dépôt, au choix dans `/Applications/Nibbler-NG` pour tous les utilisateurs du Mac, avec `sudo`, ou dans `~/Applications/Nibbler-NG` pour vous seulement. Dans le Terminal : `curl -fLO https://github.com/deuza/nibbler-ng/releases/latest/download/install_mac.sh`, puis `bash install_mac.sh` (voir [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation)).

Les archives Windows et Linux contiennent aussi un dossier `engines`, à côté de l'exécutable : Lc0 et Stockfish sous Windows, Stockfish sous Linux. Sous macOS, `install_mac.sh` n'ajoute aucun moteur : installez [Homebrew](https://brew.sh/), puis lancez `brew install stockfish lc0 fairy-stockfish` dans le Terminal, et Nibbler-NG les utilise (voir [macOS](ENGINES.fr.md#macos) dans ENGINES.fr.md). Sous Linux, `install_lc0.sh` compile Lc0 sur votre ordinateur, si vous le voulez. Voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md. Sous Windows et Linux, Nibbler-NG peut aussi installer quatre moteurs de plus contre lesquels jouer, quand vous les demandez : voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md.

Sur tous les systèmes, macOS compris, Nibbler-NG peut aussi installer une base de problèmes de mat, quand vous la demandez : voir "Problèmes de mat".

Nibbler-NG est construit sur Electron 45.8.2, une version toujours maintenue, et demande un système 64 bits : Windows 10 ou plus récent, macOS 13 (Ventura) ou plus récent, ou Linux. Les archives Windows et Linux sont construites pour les processeurs x64. Voir [Un Electron à jour](TECHNICAL.fr.md#un-electron-à-jour).

Chaque version est accompagnée de la liste des sommes de contrôle de ses archives et de ses deux scripts d'installation, signée par la clé OpenPGP du mainteneur ([Vérifier une version](TECHNICAL.fr.md#vérifier-une-version)), et ses archives peuvent être reconstruites à l'identique depuis les sources ([Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version)).

### Votre jeton d'API Lichess (facultatif)

Charger mes parties Lichess a besoin d'un jeton d'API personnel de Lichess, et l'explorateur d'ouvertures de Lichess ne fonctionnera probablement pas sans (voir "Lichess"). Si vous ne vous en servez pas, passez cette étape. Sinon, créez-le sur Lichess avec l'un de ces deux liens :

* [Jeton sans permission](https://lichess.org/account/oauth/token/create?description=Nibbler-NG), pour vos parties et l'explorateur d'ouvertures
* [Jeton avec les deux permissions déjà cochées](https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read), pour Études et Problèmes en plus

Copiez-le, collez-le dans Lichess > Créer ou définir le jeton API..., puis cliquez sur Save. Gardez-le aussi secret qu'un mot de passe. Tous les détails : [Le jeton d'API Lichess](TECHNICAL.fr.md#le-jeton-dapi-lichess).

### Désinstaller Nibbler-NG

Nibbler-NG n'a pas de désinstalleur et n'en a pas besoin : il tient dans deux dossiers, et sous Windows dans ses raccourcis, si vous l'avez laissé les créer. L'un est le dossier où il a été installé. L'autre est le dossier de réglages de votre compte, qui contient vos réglages, votre jeton d'API Lichess si vous en avez enregistré un, les moteurs en plus si vous les avez installés (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md), les problèmes de mat si vous les avez installés (voir "Problèmes de mat") et, sous Linux, le Lc0 que `install_lc0.sh` a compilé. Fermez Nibbler-NG, puis supprimez les deux.

* **Windows.** Supprimez le dossier où vous avez extrait l'archive, `nibbler-ng-4.4.0-windows`, et tout raccourci que vous avez créé vers lui. Si Nibbler-NG a créé ses raccourcis, supprimez `Nibbler-NG` du bureau et le dossier `Nibbler-NG` du menu Démarrer, que montre `%APPDATA%\Microsoft\Windows\Start Menu\Programs` tapé dans la barre d'adresse de l'Explorateur de fichiers. Tapez ensuite `%APPDATA%` dans la barre d'adresse de l'Explorateur de fichiers et supprimez-y le dossier `Nibbler-NG`. Nibbler-NG n'a jamais été installé au sens de Windows : il ne figure pas dans sa liste des applications installées.
* **Linux, archive extraite à la main.** Supprimez son dossier, `nibbler-ng-4.4.0-linux`, puis le dossier de réglages : `rm -r ~/.config/Nibbler-NG`.
* **Linux, après `install.sh` pour tous les utilisateurs.** `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`, puis, pour chaque utilisateur, `rm -r ~/.config/Nibbler-NG`.
* **Linux, après `install.sh` pour vous seulement.** `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg ~/.config/Nibbler-NG`.
* **macOS.** Mettez à la corbeille le dossier `Nibbler-NG` de `/Applications`, ou celui de `~/Applications`. Puis, dans le Finder, choisissez Aller > Aller au dossier..., tapez `~/Library/Application Support`, et mettez à la corbeille son dossier `Nibbler-NG`. macOS lui-même peut aussi garder un petit fichier de préférences pour l'application, qui peut aller à la corbeille lui aussi : `~/Library/Preferences/com.deuza.nibbler-ng.plist`.
* **Un ordinateur partagé.** Chaque compte qui a lancé Nibbler-NG a son propre dossier de réglages : chaque utilisateur supprime le sien.
* **Ce qui n'est pas à Nibbler-NG reste** : les réseaux, les tables de finales et les livres que vous avez téléchargés vous-même, les fichiers PGN que vous avez enregistrés, sous macOS, les moteurs de Homebrew (`brew uninstall lc0 stockfish fairy-stockfish` les retire) et, sous Linux, les paquets que root a installés pour `install_lc0.sh`. Un jeton d'API Lichess reste valable sur Lichess : supprimez-le là aussi, dans la liste de vos jetons (`https://lichess.org/account/oauth/token`).
* **Pour garder vos réglages** pour une autre fois, copiez `config.json` et `engines.json` hors du dossier de réglages avant de le supprimer.

## Utiliser Nibbler-NG

Les noms de menus ci-dessous sont ceux des menus en français. Nibbler-NG démarre en anglais : l'étape 4 des premiers pas le passe en français.

### Premiers pas

1. **Régler les limites de nœuds.** Au premier lancement, Nibbler-NG démarre l'un des moteurs qu'il fournit, ou sous macOS un moteur de Homebrew, puis demande la limite de nœuds de chacun d'eux, une boîte par moteur (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md). Unlimited donne une analyse qui dure jusqu'à ce que vous l'arrêtiez, un nombre de nœuds donne une recherche qui s'arrête d'elle-même. Vous pourrez la modifier ensuite dans Moteur > Limite - normal.

   ![La boîte qui demande la limite de nœuds de Stockfish, au premier lancement](files/misc/screenshots/first-start-node-limit.png)

2. **Utiliser le livre d'ouverture, ou non.** Après les limites de nœuds, Nibbler-NG propose le livre d'ouverture qu'il fournit (voir "Livre d'ouverture fourni"). Use this book le charge maintenant et à chaque démarrage. No book le laisse de côté, et Jouer > Utiliser la bibliothèque fournie permet de le charger plus tard.

   ![La boîte qui propose le livre d'ouverture fourni, au premier lancement](files/misc/screenshots/first-start-book.png)

3. **Sous Windows, ajouter les raccourcis, ou non.** Nibbler-NG propose ensuite de s'ajouter au menu Démarrer, dans un dossier `Nibbler-NG` qui contient aussi un lien vers sa page sur GitHub, et au bureau. Add the shortcuts les crée, pour votre compte seulement, sans droits d'administrateur. No shortcuts les laisse de côté, et Fichier > Ajouter au menu Démarrer et au bureau les crée à tout moment. Quand ils sont créés, vos autres raccourcis vers Nibbler-NG, sur le bureau et dans le menu Démarrer, vont à la Corbeille, et une icône de Nibbler-NG épinglée à la barre des tâches ouvre aussi cette copie. Un Nibbler-NG qui a déjà ses réglages pose la question une fois, à son prochain démarrage. Les raccourcis ouvrent la copie de Nibbler-NG qui les a créés : quand vous lancez une autre copie, par exemple une nouvelle version extraite dans son propre dossier, Nibbler-NG propose de leur faire ouvrir celle-ci. Détails : [Raccourcis sous Windows](TECHNICAL.fr.md#raccourcis-sous-windows).
4. **Choisir la langue.** Les menus sont d'abord en anglais. Le menu Language propose 18 langues : choisissez Français, puis relancez Nibbler-NG, comme il vous le demande.
5. **Charger une partie.** Fichier > Ouvrir PGN... (Ctrl/Cmd+O), ou déposez un fichier PGN sur la fenêtre, ou copiez un PGN ou une FEN et utilisez Fichier > Charger FEN / PGN du presse-papiers (Ctrl/Cmd+Shift+V). Un fichier de plusieurs parties s'ouvre sous forme de liste : cliquez sur une partie pour la charger, et Arbre > Afficher la liste des parties PGN (Ctrl/Cmd+P) affiche de nouveau la liste. Les parties peuvent aussi venir directement de Lichess : voir "Lichess".

   ![La liste des parties d'un fichier PGN](files/misc/screenshots/fr/pgn-games-list.png)

6. **Analyser.** Analyse > Démarrer (Ctrl/Cmd+G) lance l'analyse, qui vous suit quand vous parcourez la partie. Analyse > Arrêter (Ctrl/Cmd+H) l'arrête. Analyse > Démarrer et verrouiller le moteur (Ctrl/Cmd+Shift+G) garde le moteur sur la position qu'il analyse, et Analyse > Retour à la position verrouillée vous y ramène.
7. **Parcourir la partie.** Les flèches gauche et droite du clavier reculent et avancent, haut et bas passent à la variante précédente ou suivante, Origine et Fin (Home et End) vont au début de la partie et à la fin de la ligne. Un clic sur un coup de la liste des coups vous y emmène. Pour jouer un coup, faites glisser la pièce, ou cliquez sur elle puis sur la case d'arrivée : un coup qui diffère de la partie ouvre une variante.
8. **Jouer contre le moteur.** Jouer > Jouer contre un moteur... lance une nouvelle partie contre lui : vous choisissez sa force et votre couleur (voir "Jouer contre un moteur"). Depuis n'importe quelle position, Jouer > Jouer cette couleur (F9) fait jouer au moteur le camp qui a le trait, et vous jouez l'autre. Jouer > Démarrer auto-jeu (F11) le laisse jouer les deux camps. Jouer > Arrêter arrête le moteur. Il joue chaque coup quand il atteint la limite de Moteur > Limite - auto-éval / jeu, sauf dans une partie à la force que vous avez choisie.

   ![Le menu Jouer, ouvert sur Jouer contre un moteur...](files/misc/screenshots/fr/menu-play.png)

9. **Enregistrer.** Fichier > Sauvegarder cette partie... (Ctrl/Cmd+S) écrit la partie, avec ses variantes, dans un fichier PGN. La première fois, Nibbler-NG affiche un avertissement à la place : il n'enregistre que la partie en cours, et un fichier existant que vous choisissez est remplacé, avec toutes ses parties. Une fois l'avertissement lu, Dev > Activer sauvegarde permanente autorise l'enregistrement. Fichier > Copier PGN dans le presse-papiers (Ctrl/Cmd+K) copie la partie. Une partie commencée dans Nibbler-NG est écrite avec `[Site "Nibbler-NG 4.4.0"]`, sa version comprise, et une partie que vous avez ouverte garde son propre Site. Détails : [Le Site d'une partie](TECHNICAL.fr.md#le-site-dune-partie).

### Ce que Nibbler-NG sait faire

* **Analyse en direct.** Les meilleurs coups du moteur sont tracés sur l'échiquier sous forme de flèches, avec leurs évaluations et leurs lignes dans le panneau de droite, l'infobox. La barre d'évaluation, à côté de l'échiquier, et un graphique suivent l'évaluation tout au long de la partie. Analyse > Oublier toutes les analyses (Ctrl/Cmd+.) efface tout ce que le moteur a calculé.
* **Statistiques.** Affichage > Stats infobox affiche, pour chaque coup et dans la mesure où le moteur les fournit : les centipions (Ctrl/Cmd+T), les nœuds (N), la profondeur, la politique (P), l'évaluation statique (V), l'évaluation (Q), l'incertitude (U), la priorité de recherche (S), les coups restants (M) et gain / nulle / perte (WDL). Analyse > PDV taux de victoire, Analyse > PDV centipions et Analyse > PDV gain / nulle / perte choisissent le camp du point de vue duquel elles sont données. Analyse > Copier infobox dans le presse-papiers copie le panneau.
* **Se concentrer sur des coups choisis.** Analyse > Afficher les boutons de focus vous permet de choisir un ou plusieurs coups sur lesquels le moteur se concentre (la commande UCI `searchmoves`), utile quand il néglige un coup qui vous intéresse. Analyse > Inverser le focus (Ctrl/Cmd+I) échange les coups choisis et les autres, et Analyse > Effacer le focus oublie le choix.

  ![L'infobox de Lc0 concentré sur un coup, avec les statistiques affichées](files/misc/screenshots/infobox-stats.png)

* **Analyse automatique.** Analyse > Auto-évaluer la ligne (F12) évalue la position en cours, passe à la suivante, et ainsi de suite jusqu'à la fin de la ligne. Analyse > Auto-évaluer la ligne, en arrière (Shift+F12) fait le chemin inverse. Chaque position reçoit la limite de Moteur > Limite - auto-éval / jeu.
* **Les choix du moteur.** Arbre > Jouer le choix du moteur joue son premier à son quatrième choix (F1 à F4). Analyse > Clics PV règle ce que fait un clic sur une ligne de l'infobox : rien, aller à sa position, ou l'ajouter à la partie comme variante.
* **Parties et variantes.** Fichiers PGN, PGN ou FEN du presse-papiers, variantes de toute profondeur, et Chess960 (Fichier > Nouvelle partie 960, si le moteur le gère). Le menu Arbre revient à la ligne principale (Ctrl/Cmd+R), promeut une variante en ligne principale (Ctrl/Cmd+L) ou d'un niveau (Ctrl/Cmd+Up), et supprime le coup en cours avec sa suite (Ctrl/Cmd+Backspace) ou les autres lignes. La liste d'un fichier de plusieurs parties les présente par pages de 100. Une partie enregistrée garde les évaluations du moteur (`[%eval]`), qui reviennent sur le graphique et sur la barre d'évaluation quand vous la rouvrez.
* **Jouer.** Jouer > Jouer contre un moteur... lance une nouvelle partie contre le moteur, à la force de votre choix : un Elo pour Stockfish et les autres moteurs qui ont un tel réglage, et pour Maia, que joue Lc0, ou un Skill Level pour un moteur qui n'a que celui-là (voir "Jouer contre un moteur"). Jouer > Abandonner, juste en dessous, abandonne cette partie. Jouer > Jouer cette couleur (F9) et Jouer > Démarrer auto-jeu (F11) partent de n'importe quelle position. Avec Lc0, Jouer > Température et Jouer > Décroissance temp. coups rendent ses coups moins prévisibles, au prix d'une partie de leur qualité, sans changer l'analyse. Jouer > Problèmes de mat donne des problèmes de mat tirés de Lichess, du mat en 1 au mat en 5 ou plus, ou à un niveau gardé secret (voir "Problèmes de mat"). Jouer > Analyse de votre partie par IA... fait d'une partie finie un prompt à coller dans une IA conversationnelle (voir "Analyse de votre partie par IA").
* **Moteurs.** Lc0 et Stockfish sont fournis avec Nibbler-NG (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md), et tout moteur UCI fonctionne : Moteur > Choisir moteur..., puis son exécutable. Nibbler-NG demande la limite de nœuds de chaque nouveau moteur (voir "Réglages par défaut plus sûrs"). Moteur > Choisir moteur connu... passe de l'un à l'autre de ceux que vous avez utilisés, chacun avec ses propres réglages (voir [Régler un moteur](ENGINES.fr.md#régler-un-moteur) dans ENGINES.fr.md). Pour Lc0, choisissez son réseau dans Moteur > Poids, sauf si Lc0 en trouve déjà un de lui-même. Moteur > Scripts personnalisés envoie au moteur des commandes à vous, et Moteur > Redémarrer moteur le redémarre.
* **Tables de finales et livres.** Moteur > Choisir chemin Syzygy... (plusieurs dossiers peuvent être sélectionnés à la fois). Le livre d'ouverture de GNU Chess est fourni avec Nibbler-NG (voir "Livre d'ouverture fourni"), et Jouer > Utiliser bibliothèque Polyglot... et Jouer > Utiliser bibliothèque PGN... en chargent d'autres, jusqu'à Jouer > Limite profondeur bibliothèque, avec les flèches d'Affichage > Flèches fréquence bibliothèque. Jouer > Recharger la bibliothèque au démarrage recharge le dernier livre à chaque démarrage.
* **Affichage.** Affichage > Retourner l'échiquier (Ctrl/Cmd+F), les coordonnées de l'échiquier (Affichage > Coordonnées), le type des flèches (Affichage > Type de flèche, F5 à F8) et les coups qui en reçoivent une (Affichage > Filtre flèches (Lc0) et Affichage > Filtre flèches (autres)), les seules flèches de la pièce sur laquelle vous cliquez (Affichage > Surbrillance pièce-clic), le coup réellement joué (Affichage > Toujours montrer le coup joué (si connu)), les pièces et le plateau, parmi ceux de Lichess fournis avec Nibbler-NG (Affichage > Pièces et Affichage > Arrière-plan, voir "Pièces et plateaux"), vos propres pièces (Affichage > Pièces > Choisir dossier pièces... : fichiers SVG ou PNG nommés comme `Q.png` ou `wQ.svg` pour une dame blanche et `_Q.png` ou `bQ.svg` pour une dame noire) et votre propre arrière-plan (Affichage > Arrière-plan > Choisir image d'arrière-plan...). Un dossier de pièces dont une image ne peut pas être lue est refusé (`Some of the pieces in that folder could not be loaded.`), et les pièces restent celles d'avant.
* **Tailles.** Le menu Tailles règle l'échiquier (de 416 à 1280 pixels), les polices de l'infobox et de la liste des coups, les flèches et le graphique (0 le masque). Des valeurs plus fines se règlent dans `config.json` (voir [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages)).
* **Lichess.** Le menu Lichess regroupe ce qui parle à Lichess. Charger mes parties Lichess charge vos parties, vos études et vos problèmes Lichess, Charger une partie Lichess du presse-papiers une seule partie à partir de son adresse, et Problème du jour le problème du jour de Lichess, avec la partie dont il est tiré : Nibbler-NG juge vos coups comme Lichess, sans moteur jusqu'à la fin, et Afficher la solution donne la solution. Résultats base (maîtres) et Résultats base (joueurs) ajoutent à chaque coup de l'infobox les résultats de l'explorateur d'ouvertures de Lichess, pour les parties des maîtres ou de tous ses joueurs. Les coups que le moteur n'a pas encore examinés sont classés selon ces données. Les recherches s'arrêtent d'elles-mêmes là où la base s'épuise (voir "Lichess").
* **Langues.** Le menu Langue (Language en anglais) propose 18 langues. Dans chacune, tous les menus sont traduits. Les messages et les boîtes sont en anglais dans toutes les langues, sauf le message qui suit un changement de langue et les questions avant de quitter ou d'abandonner une partie contre un moteur.

  ![Le menu Jouer en allemand (Partie), ouvert sur Problèmes de mat (Mattaufgaben)](files/misc/screenshots/menu-mate-puzzles-de.png)

* **Mises à jour.** Au démarrage, Nibbler-NG demande à GitHub si une nouvelle version est sortie, et propose alors d'ouvrir sa page (voir "Recherche d'une nouvelle version"). Il ne télécharge et n'installe jamais rien de lui-même : il ne télécharge que les moteurs en plus et les problèmes de mat, quand vous les demandez (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md, et "Problèmes de mat").
* **Réglages.** Vos choix sont conservés d'un démarrage à l'autre. Dev > Afficher config.json et Dev > Afficher engines.json ouvrent le dossier où ils sont enregistrés, décrit dans [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages).
* **Journaux.** Dev > Afficher le journal affiche les messages du moteur et de Nibbler-NG. Dev > Journalisation > Utiliser fichier journal... écrit les échanges avec le moteur dans un fichier.

### Jouer contre un moteur

Jouer > Jouer contre un moteur... ouvre une boîte qui demande trois choses, puis lance une nouvelle partie :

![La boîte de Jouer contre un moteur, avec Stockfish et un Elo de 1500](files/misc/screenshots/fr/play-box.png)

1. **Quel moteur.** La boîte nomme le moteur en service. En dessous viennent les autres moteurs que Nibbler-NG connaît, ceux de Moteur > Choisir moteur connu... : cliquez sur l'un d'eux pour jouer contre lui à la place, et la boîte revient quand ce moteur est prêt. Quand l'un d'eux est Lc0, la liste commence par une ligne de plus, `Maia` : cliquez dessus pour jouer contre les réseaux Maia, que joue ce Lc0 (voir [Réseaux Maia fournis](ENGINES.fr.md#réseaux-maia-fournis) dans ENGINES.fr.md).

   ![La même boîte après un clic sur Maia](files/misc/screenshots/fr/play-box-maia.png)

2. **Quelle force.** Avec un moteur qui a un réglage d'Elo, comme Stockfish, tapez un Elo : la boîte donne le plus bas et le plus haut que ce moteur accepte, 1320 et 3190 pour Stockfish 19. Avec Maia, tapez un Elo de la même façon, de 1100 à 1900 : le plus proche des neuf réseaux joue. Un moteur sans réglage d'Elo mais avec un Skill Level reçoit à la place un champ pour ce niveau, avec ses propres bornes. Tout autre moteur, Lc0 lui-même compris, joue à pleine force, et la boîte le dit.
3. **Votre couleur.** Cliquez sur White (les Blancs), Black (les Noirs) ou Random (au hasard) : la partie commence aussitôt, sur un nouvel échiquier tourné de votre côté. Cancel, ou la touche Échap, ferme la boîte sans lancer de partie.

À savoir :

* **Pendant la partie.** La barre d'état affiche en bleu la force du moteur, par exemple `Elo 1500`, `Maia 1300` pour le réseau Maia qui joue, ou `Skill Level 5`. À un Elo ou un Skill Level choisi, le moteur dispose d'une seconde par coup, quelles que soient ses limites, et Maia répond aussitôt. Si un livre d'ouverture est chargé, le moteur joue d'abord les coups du livre (voir "Livre d'ouverture fourni").

  ![Une partie contre Stockfish à un Elo de 1500, avec la force dans la barre d'état](files/misc/screenshots/fr/play-game.png)

* **À un rythme humain.** Le moteur ne répond pas aussitôt : chacun de ses coups, ceux du livre compris, s'affiche entre une demi-seconde et une seconde et demie après le vôtre, un temps tiré au hasard à chaque coup. Un moteur qui met plus longtemps n'est pas ralenti davantage.
* **Ses pièces ne bougent pas.** Tant que le moteur a le trait, un clic ou un glisser sur l'échiquier ne fait rien, et la barre d'état dit `Wait for the engine's move.`
* **Rien de ce que pense le moteur.** Pendant la partie, la barre d'évaluation montre ses rayures, aucune flèche du moteur n'est tracée, ni celles du livre ou de Lichess, et l'infobox et le graphique restent vides. Un clic sur l'une de vos pièces montre toujours où elle peut aller (Affichage > Surbrillance pièce-clic) : ses flèches sont toutes pareilles, rouges avec un `?`, comme pour une position que le moteur n'a pas regardée. Tout le reste revient dès que la partie est finie ou que vous la quittez.
* **Réglages du moteur.** Moteur > MultiPV, Moteur > Threads, Moteur > Hash et les autres réglages du moteur ne terminent pas la partie : le moteur les reçoit avant son coup suivant.
* **La fin de la partie.** Quand la partie se termine sur l'échiquier, la barre d'état dit comment, avec le résultat vu de votre côté : `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, ou pour une nulle, par exemple `Stalemate: draw, 1/2-1/2`. Elle le dit tant que la position finale est à l'écran. Votre côté est celui que le moteur ne joue pas : si Jouer > Jouer cette couleur (F9) lui a donné votre couleur en cours de route, vous avez l'autre, pour ce résultat comme pour la couleur que Jouer > Analyse de votre partie par IA... propose ensuite.
* **Quitter la partie.** Ce qui terminerait la partie demande d'abord, dans une boîte de votre système, aux boutons OK et Annuler, ou Cancel selon le système : `Quitter la partie contre le moteur ?` C'est-à-dire : parcourir la partie (flèches du clavier, menu Arbre, un clic dans les coups ou sur le graphique, la molette de la souris), une nouvelle partie ou toute partie ou position que vous ouvrez (menu Fichier, Jouer > Problèmes de mat > Nouveau problème, la FEN sous l'échiquier, un fichier déposé sur la fenêtre, Lichess), Analyse > Démarrer, Analyse > Arrêter, Jouer > Arrêter, Jouer > Démarrer auto-jeu, un autre moteur, ou le moteur redémarré. OK quitte la partie : le moteur s'arrête, et son analyse s'affiche de nouveau. Annuler (ou Cancel), ou la touche Échap, poursuit la partie là où elle en était. Une fois la partie finie, rien n'est demandé.
* **Abandonner.** Jouer > Abandonner, juste en dessous de Jouer > Jouer contre un moteur..., ne se clique que pendant la partie, et demande d'abord, dans le même genre de boîte : `Abandonner la partie ?` OK abandonne la partie : vous perdez, `0-1` si vous jouez les Blancs, `1-0` si vous jouez les Noirs, et la barre d'état le dit, par exemple `You resigned: 0-1`. Le moteur s'arrête, son analyse s'affiche de nouveau, et la partie est finie pour de bon : Jouer > Jouer cette couleur (F9) fait alors jouer le moteur à pleine force, analyse affichée. Les coups et la position sur l'échiquier restent tels quels, comme après un mat. Une partie enregistrée ensuite (Fichier > Sauvegarder cette partie...) porte le résultat comme le standard PGN écrit un abandon : `[Result "0-1"]`, et `0-1` après le dernier coup. Annuler (ou Cancel), ou la touche Échap, poursuit la partie.
* **Seulement pour la partie.** La force n'est jamais enregistrée dans les réglages du moteur. Avant toute autre recherche du moteur, comme Analyse > Démarrer ou Jouer > Démarrer auto-jeu, Nibbler-NG lui rend sa pleine force : une analyse ne vient jamais d'un moteur affaibli.
* **Reprendre un coup.** Une fois la partie quittée, les flèches du clavier fonctionnent comme d'habitude. Jouer > Jouer cette couleur (F9) fait rejouer le moteur, pour le camp qui a le trait, à la force de la partie, et cache de nouveau son analyse. Cette force dure jusqu'à ce qu'une autre partie soit ouverte ou lancée, ou que vous abandonniez. Une partie que vous lancez par Jouer > Jouer cette couleur seul, sans cette boîte, montre l'analyse et ne demande rien.
* **Un Elo est un repère approximatif.** Chaque moteur a sa propre échelle : le même nombre ne donne pas la même force à deux moteurs, et ce n'est pas un classement parmi des joueurs humains. Essayez, et gardez pour chaque moteur le nombre qui vous convient.
* **D'autres moteurs.** Tout moteur qui a les deux réglages habituels pour cela, `UCI_LimitStrength` et `UCI_Elo`, reçoit le champ Elo avec ses propres bornes. Nibbler-NG en installe quatre quand vous les demandez, sous Windows et Linux : Arasan, Fairy-Stockfish, Gaia et Velvet (voir [Moteurs en plus](ENGINES.fr.md#moteurs-en-plus) dans ENGINES.fr.md). Maia-3, que vous pouvez installer vous-même, reçoit lui aussi le champ Elo, et un moteur qui n'a qu'un `Skill Level` reçoit un champ pour ce niveau. Pour ajouter tout autre moteur, voir [D'autres moteurs](ENGINES.fr.md#dautres-moteurs) dans ENGINES.fr.md.
* **Pour aller plus loin.** Nibbler-NG fait simple : ni profil de joueur, ni pendule, ni classement. Pour un programme complet de jeu et d'entraînement, avec de nombreux moteurs de tous niveaux, voyez [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **Plus de détails**, sur ce que le moteur reçoit et quand, le temps par coup, le rythme de ses coups et les limites : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md.

### Problèmes de mat

Jouer > Problèmes de mat vous donne des positions où vous avez un mat à trouver : les problèmes de la base de problèmes de Lichess qui finissent par un mat, près de deux millions, tirés de parties jouées sur Lichess, du mat en 1 au mat en 5 ou plus.

1. **Installer la base, une fois.** Jouer > Problèmes de mat > Installer la base des problèmes... ouvre une boîte qui dit ce qu'elle téléchargerait, d'où, et dans quel dossier : environ 70 Mo, depuis la release de votre version de Nibbler-NG, sur GitHub, dans son dossier de réglages, où la base occupe environ 160 Mo. Rien n'est téléchargé avant que vous cliquiez sur Download and install. D'ici là, Nouveau problème et les niveaux sont grisés. Cela marche sous Windows, Linux et macOS, avec ou sans moteur.

   ![La boîte de Jouer > Problèmes de mat > Installer la base des problèmes..., avant le téléchargement](files/misc/screenshots/fr/mate-install-box.png)

   ![La même boîte une fois la base installée](files/misc/screenshots/fr/mate-install-done.png)

2. **Choisir un niveau.** Cochez Mat en 1, Mat en 2, Mat en 3, Mat en 4, Mat en 5 ou plus, ou Niveau mystère. Mat en 1 est coché au départ, et Nibbler-NG garde votre choix.

   ![Jouer > Problèmes de mat, avec Mat en 2 coché](files/misc/screenshots/fr/menu-mate-puzzles.png)

3. **Nouveau problème.** Jouer > Problèmes de mat > Nouveau problème charge un problème de ce niveau, tiré au hasard. La partie commence juste avant le dernier coup de votre adversaire, qui vient en premier dans la liste des coups : l'échiquier s'ouvre après lui, tourné de votre côté, et c'est à vous de jouer. La barre d'état donne le niveau et le camp qui a le trait, par exemple "Mate in 2, White to play.". Nouveau problème, de nouveau, en tire un autre.

   ![Un mat en 2 : les Noirs jouent, après le dernier coup de l'adversaire](files/misc/screenshots/fr/mate-puzzle.png)

4. **Trouver le mat.** Jouez vos coups sur l'échiquier, comme pour le problème du jour (voir "Problème du jour") : un bon coup reçoit "Correct, keep going." et la réponse de votre adversaire, un mauvais coup reçoit "Not the move, try again." et il est repris, et le mat reçoit "Puzzle solved!". Tout coup qui fait mat résout le problème, même si ce n'est pas celui de Lichess. Comme sur Lichess, aucun moteur ne vous aide jusqu'à la fin.

   ![Le même problème, résolu en deux coups](files/misc/screenshots/fr/mate-puzzle-solved.png)

À savoir :

* **Niveau mystère.** Nibbler-NG tire d'abord l'un des cinq niveaux, chacun avec la même chance, et la barre d'état affiche "Mate in ?". Vous apprenez la longueur du mat à la fin : "Puzzle solved! It was a mate in 3.", ou "It was a mate in 3." si vous affichez la solution. Mat en 5 ou plus donne aussi la longueur du mat à la fin.
* **Abandonner.** Jouer > Problèmes de mat > Afficher la solution fait ce que fait Lichess > Problème du jour > Afficher la solution : la solution s'ajoute à la position du problème, et la flèche droite la joue coup par coup. Les deux entrées servent aux deux sortes de problèmes.
* **Le problème sur Lichess.** Une fois le problème terminé, résolu ou sa solution affichée, Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre sa page sur Lichess dans votre navigateur. D'ici là, l'entrée est grisée. Elle marche aussi pour le problème du jour.
* **La partie.** Un problème remplace la partie qui était ouverte, sans confirmation. Son en-tête donne l'identifiant du problème sur Lichess, son niveau et sa cote sur Lichess, que le niveau mystère ne donne qu'à la fin. Une fois le problème terminé, la partie est une partie ordinaire : vous pouvez l'analyser, ou la sauvegarder.
* **Rien n'est gardé.** Nibbler-NG ne garde ni historique ni score de vos problèmes : aucun fichier n'est écrit pendant que vous les jouez.
* **Une nouvelle version de Nibbler-NG.** Chaque version est livrée avec la base de problèmes de Lichess du moment. Les problèmes installés continuent de marcher après une mise à jour. Pour avoir les nouveaux, installez de nouveau la base : la boîte dit quelle base vous avez.
* **Plus de détails**, sur la base, le téléchargement et ses vérifications, et la façon dont les problèmes sont tirés : [Problèmes de mat](TECHNICAL.fr.md#problèmes-de-mat) dans TECHNICAL.fr.md.

### Analyse de votre partie par IA

Jouer > Analyse de votre partie par IA... fait d'une partie finie un prompt pour une IA conversationnelle, comme Claude, ChatGPT, Copilot, Gemini ou Le Chat : des consignes écrites pour un entraîneur d'échecs, puis la partie en PGN, puis les chiffres du moteur pour chaque coup. Nibbler-NG copie le prompt dans le presse-papiers, et vous le collez dans l'IA de votre choix. Nibbler-NG lui-même n'envoie rien à aucune IA.

1. **Une partie finie.** La partie doit finir par un mat ou une nulle, ou avoir un résultat : une partie que vous avez abandonnée (Jouer > Abandonner), ou un PGN qui en donne un, comme une partie de Lichess. Une partie qui part d'une position posée (une FEN, un problème, le Chess960) est refusée elle aussi. Sinon un message dit pourquoi.
2. **La boîte.** Elle demande, en anglais comme les autres boîtes :
   * votre nom et votre Elo, à peu près, tous deux facultatifs. Votre nom sur Lichess est celui conseillé : avec un jeton d'API Lichess, le champ a déjà le nom de votre compte.
   * votre couleur : White (Blancs), Black (Noirs), ou Neither (aucune), pour que les deux camps soient commentés. Après une partie de Jouer > Jouer contre un moteur..., votre couleur est déjà choisie, et elle l'est aussi quand le nom enregistré est celui d'un des joueurs de la partie.
   * si Nibbler-NG retient votre nom et votre Elo sur cet ordinateur, Yes (oui) au départ. No (non) les oublie.
   * la langue de la réponse, au départ celle des menus, et si l'IA vous tutoie (tu, du) ou vous vouvoie (vous, Sie).
   * une question de votre part, facultative, à laquelle l'IA répond à la fin.
   * si le moteur qui tourne évalue d'abord toute la partie, et sa limite pour chaque position : 1 000 000 de nœuds au départ, ou un nombre de secondes.
3. **L'évaluation.** Avec Yes, Nibbler-NG revient au début de la partie et évalue chaque position, comme le fait Analyse > Auto-évaluer la ligne. Stockfish et ses semblables ne cherchent alors qu'une ligne (MultiPV 1), ce qui va plus vite, et retrouvent votre MultiPV ensuite. Lc0 et les moteurs de sa famille sont refusés ici, trop lents sans carte graphique : chargez d'abord Stockfish, ou répondez No. Analyse > Arrêter, tout déplacement dans la partie, ou un coup joué sur l'échiquier, arrête l'évaluation, et rien n'est copié. Avec No, le prompt reprend les évaluations déjà là, celles d'une analyse précédente ou les `[%eval]` d'un PGN. Le moteur ne juge alors un coup que si les positions d'avant et d'après sont toutes deux évaluées : les autres coups sont marqués `not judged` (non jugé), et l'IA est prévenue qu'ils peuvent cacher des erreurs. Après une partie de Jouer > Jouer contre un moteur..., le moteur n'a cherché qu'à son propre tour, et aucun de vos coups n'est donc jugé : répondez Yes.
4. **Le prompt.** Une dernière boîte dit que le prompt est dans le presse-papiers, combien de coups ont été évalués, combien de vos coups le moteur a jugés quand ce n'est pas tous, et lesquels de vos coups sont faibles. Copy again le copie de nouveau.

Bon à savoir :

* **Ce que contient le prompt.** Pour chaque coup : son évaluation, s'il s'agit d'une imprécision, d'une erreur ou d'une gaffe et ce qu'il a coûté, si la réponse l'a puni, la meilleure ligne du moteur et la position (FEN) d'avant, et s'il était dans le livre d'ouverture. Puis les roques, le moment où les dames ont quitté l'échiquier, le début de la finale, et le coup à partir duquel le gagnant a gardé un avantage décisif. Plus l'IA reçoit de faits, moins elle en invente.
* **Le nom de l'ouverture.** Avec un jeton d'API Lichess, Nibbler-NG le demande à l'explorateur d'ouvertures de Lichess, une position par seconde, pendant l'évaluation. Si une requête échoue en route, le nom déjà trouvé est gardé, et la dernière boîte dit qu'il est peut-être incomplet. Sans jeton, l'IA a pour consigne de décrire les premiers coups plutôt que d'inventer un nom. Une partie de Lichess a déjà son ouverture dans son PGN.
* **Pas de pendule.** Une partie jouée dans Nibbler-NG n'a pas de pendule, et le prompt le dit. Pour une partie de Lichess, la cadence est donnée, mais pas le temps de chaque coup.
* **Une IA peut se tromper.** Vérifiez ce qu'elle dit sur l'échiquier. Le prompt lui demande de s'en tenir aux chiffres du moteur et de vérifier son PGN, mais chaque IA le suit plus ou moins bien.
* **Plus de détails**, sur les chiffres, les seuils et ce qui est demandé à Lichess : [Analyse de votre partie par IA](TECHNICAL.fr.md#analyse-de-votre-partie-par-ia) dans TECHNICAL.fr.md.

### Pièces et plateaux

En plus de ses propres pièces et de son plateau gris, Nibbler-NG est fourni avec 16 jeux de pièces et 24 plateaux de Lichess, que proposent Affichage > Pièces et Affichage > Arrière-plan.

* **Pièces.** Affichage > Pièces donne les 16 jeux sous les noms que leurs auteurs leur ont donnés, les mêmes dans toutes les langues : Cburnett, Celtic, Chessnut, Fantasy, Firi, Kiwen-suwi, Letter, Merida, Mpchess, Papercut, Pirouetti, Pixel, Rhosgfx, Shapes, Spatial et Totoy. Par défaut redonne les pièces de Nibbler-NG.
* **Plateaux.** Affichage > Arrière-plan propose cinq plateaux de deux couleurs (Marron, Bleu, Vert, Violet et Kaki), puis 19 plateaux en images : bois, érable, marbre, métal, cuir, toile et d'autres. Par défaut redonne le plateau gris.
* **Un clic suffit.** Les pièces ou le plateau changent tout de suite, le menu les coche, et Nibbler-NG les garde pour le démarrage suivant.

  ![Affichage > Pièces, Cburnett coché, sur le plateau Bois 4](files/misc/screenshots/fr/menu-pieces.png)

* **Vos propres pièces et images.** Affichage > Pièces > Choisir dossier pièces... prend un dossier à vous : fichiers SVG ou PNG nommés comme `Q.png` pour une dame blanche et `_Q.png` pour une dame noire, ou comme Lichess les nomme, `wQ.svg` et `bQ.svg`, pour qu'un jeu de pièces de Lichess marche tel quel. Affichage > Arrière-plan > Choisir image d'arrière-plan... prend une image de l'échiquier entier. Aucune entrée du menu n'est alors cochée. Un jeu ou un plateau du menu prend leur place, et Par défaut aussi.
* **Une nouvelle installation.** Nibbler-NG retient le nom du jeu et du plateau, pas l'endroit de leurs fichiers, et les retrouve donc dans le dossier d'une nouvelle installation.
* **Licences.** Les jeux et les plateaux sont libres, chacun sous la licence de ses auteurs : [Pièces et plateaux fournis](TECHNICAL.fr.md#pièces-et-plateaux-fournis) dans TECHNICAL.fr.md les donne, et dit comment vérifier les fichiers.

### Astuces

* Un moteur perd une partie de ce qu'il a calculé quand la position change. Affichage > Afficher PV au survol (Ctrl/Cmd+D) permet de survoler une ligne du panneau de droite pour la voir jouée sur l'échiquier sans changer la position analysée. Vous pouvez arrêter le moteur pendant ce temps, pour que les lignes ne changent pas sous votre curseur.

## À télécharger vous-même

Nibbler-NG est fourni avec ce qu'il lui faut pour analyser et pour jouer. Ce qui suit fonctionne aussi avec lui, mais se télécharge à part.

D'autres moteurs, des réseaux pour Lc0 et les tables de finales Syzygy : voir [À télécharger vous-même](ENGINES.fr.md#à-télécharger-vous-même) dans ENGINES.fr.md.

### D'autres livres d'ouverture

Jouer > Utiliser bibliothèque Polyglot... charge tout livre au format Polyglot (`.bin`), comme les livres gratuits de la page [Polyglot opening books](https://rebel13.nl/download/polyglot.html) du site du moteur ProDeo, qui propose aussi POLY, un outil pour en construire. Jouer > Utiliser bibliothèque PGN... construit un livre à partir d'un fichier PGN d'au plus 20 Mo environ (Dev > Hacks et bidouilles > Accepter toute taille fichier lève la limite). Pour une collection plus grande, comme un mois de la [Lichess Elite Database](https://database.nikonoel.fr/), des parties des plus forts joueurs de Lichess, construisez un livre Polyglot avec `polyglot`, empaqueté par Debian et Ubuntu : `polyglot make-book -pgn parties.pgn -bin livre.bin -max-ply 20`.

## Fonctionnalités optionnelles

Chacune est une case à cocher d'un menu, et votre choix est conservé : vous pouvez l'activer ou la désactiver à tout moment.

| Fonctionnalité | Où l'activer ou la désactiver | Par défaut |
| --- | --- | --- |
| Barre d'évaluation | Affichage > Barre d'évaluation | activée |
| Coordonnées | Affichage > Coordonnées | activées |
| `[%eval]` dans le PGN enregistré, relu au chargement | Fichier > Statistiques PGN sauvegardées > Évaluation | activé |
| Recherche d'une nouvelle version | Fichier > Rechercher une nouvelle version au démarrage | activée |
| Livre d'ouverture rechargé au démarrage | Jouer > Recharger la bibliothèque au démarrage | désactivé, activé si vous acceptez le livre fourni au premier lancement |

### Barre d'évaluation

Une barre verticale, à gauche de l'échiquier, affiche l'évaluation de la position en cours : c'est la même valeur que celle du graphique, elle suit donc le moteur pendant qu'il calcule, et elle affiche aussi les évaluations lues dans un fichier PGN. La part des Blancs remplit la barre par le bas, ou par le haut quand l'échiquier est retourné. Une position qui n'a pas encore d'évaluation affiche des rayures grises. La largeur de la barre suit la taille des cases.

### Coordonnées

Les colonnes sont indiquées le long du bord inférieur et les rangées le long du bord gauche, dans le coin des cases : 16 étiquettes discrètes, colorées pour rester lisibles sur les cases claires comme sur les sombres. Elles suivent l'échiquier quand vous le retournez, et elles sont dessinées au-dessus des pièces et des surbrillances, si bien que leur aspect ne dépend pas du camp qui a le trait. Elles ne gênent jamais le déplacement d'une pièce à la souris.

### Évaluations conservées dans le PGN (`[%eval]`)

L'entrée Fichier > Statistiques PGN sauvegardées > Évaluation, cochée par défaut, garde l'évaluation de chaque coup enregistré dans le fichier PGN, sous la forme d'une commande `[%eval]`, celle que Lichess écrit dans ses exports. Quand vous rouvrez le fichier, les évaluations reviennent sur le graphique et sur la barre d'évaluation, sans lancer le moteur. Dès que le moteur analyse de nouveau une position, sa propre évaluation prend le relais. Quand cette entrée est décochée, Nibbler-NG n'écrit aucune commande `[%eval]` et ignore celles des fichiers qu'il ouvre. Les autres entrées de ce menu, comme EV et Centipions, écrivent les statistiques du moteur sous forme de texte, que Nibbler-NG ne relit pas. Détails : [Évaluations dans le PGN](TECHNICAL.fr.md#évaluations-dans-le-pgn).

![Le graphique rempli à partir d'un fichier PGN, moteur arrêté](files/misc/screenshots/fr/pgn-eval.png)

*Le moteur est arrêté : le graphique provient des commentaires `[%eval]` du fichier, que Stockfish 19 a écrits avec Analyse > Auto-évaluer la ligne.*

### Livre d'ouverture rechargé au démarrage

Nibbler-NG oublie le livre d'ouverture à chaque fermeture. Avec cette option, le dernier livre chargé avec succès, Polyglot ou PGN, est rechargé au démarrage. Si vous acceptez le livre fourni au premier lancement, cette option est activée avec lui. Les chargements de livre sont inscrits dans le journal, et si le fichier a été déplacé ou supprimé, Nibbler-NG l'indique en rouge et cesse de le chercher.

![Messages du journal quand le livre fourni est rechargé, puis quand un fichier de livre a disparu](files/misc/screenshots/book-reload.png)

### Recherche d'une nouvelle version

Au démarrage, Nibbler-NG demande à GitHub quelle est la dernière version publiée de Nibbler-NG. Si elle est plus récente que la vôtre, une boîte vous le dit et propose Open the download page, qui ouvre la page de cette version dans votre navigateur, ou Later. Rien n'est téléchargé ni installé. Sans connexion Internet, ou si GitHub ne répond pas, rien ne s'affiche. Pour ne plus faire cette requête, décochez Fichier > Rechercher une nouvelle version au démarrage. Détails : [Recherche d'une nouvelle version](TECHNICAL.fr.md#recherche-dune-nouvelle-version).

![La boîte qui annonce une nouvelle version](files/misc/screenshots/new-version.png)

*Pour cette capture, une version 4.3.0 a été annoncée à Nibbler-NG 4.2.0.*

## Lichess

Le menu Lichess, entre Jouer et Dev, regroupe ce qui parle à Lichess. Seuls les problèmes de mat sont ailleurs, dans le menu Jouer. Nibbler-NG utilise Lichess à sept endroits.

| Fonction | Où | Jeton d'API Lichess | Contacte Lichess |
| --- | --- | --- | --- |
| Charger mes parties Lichess | Lichess > Charger mes parties Lichess > Toutes, Évaluées, Victoires, Défaites, Nulles, Favoris, Importées, Études, Problèmes | obligatoire, avec une permission pour Études et une autre pour Problèmes | quand vous lancez la commande |
| Charger une partie Lichess du presse-papiers | Lichess > Charger une partie Lichess du presse-papiers | inutile | quand vous lancez la commande |
| Problème du jour | Lichess > Problème du jour > Charger le problème du jour, Afficher la solution | inutile | quand vous chargez le problème |
| Problèmes de mat (voir "Problèmes de mat") | Jouer > Problèmes de mat | inutile | jamais : les problèmes viennent de la release de Nibbler-NG sur GitHub, et Voir le problème sur Lichess ouvre la page dans votre navigateur |
| Explorateur d'ouvertures | Lichess > Résultats base (maîtres), Résultats base (joueurs) | envoyé si vous en avez un, et Nibbler-NG prévient que cela ne marchera probablement pas sans | au démarrage et à chaque nouvelle position, dès que vous en avez coché un, jusqu'à ce que la base s'épuise, ou que Lichess refuse le jeton |
| Flèches fréquence Lichess | Lichess > Flèches fréquence Lichess (Ctrl/Cmd+E) | aucun en propre | aucune requête en propre : elle dessine les résultats de l'explorateur |
| Révoquer le jeton | Lichess > Révoquer le jeton sur Lichess | le jeton lui-même, pour le révoquer | quand vous lancez la commande |

Elles partagent un seul réglage, le jeton d'API Lichess : pour le créer, voir [Votre jeton d'API Lichess](#votre-jeton-dapi-lichess-facultatif), dans "Installation", ou lancez Lichess > Créer ou définir le jeton API.... Pour le retirer, Lichess > Supprimer le jeton de cet ordinateur l'oublie ici seulement, et Lichess l'accepte toujours tant que vous ne l'y avez pas supprimé. Lichess > Révoquer le jeton sur Lichess demande à Lichess de le révoquer, puis l'oublie ici aussi. Les deux demandent d'abord confirmation, et sont grisées tant qu'aucun jeton n'est réglé. Ce que chacune envoie à Lichess, et les messages d'erreur, sont décrits dans [TECHNICAL.fr.md](TECHNICAL.fr.md#lichess).

### Charger mes parties Lichess

Lichess > Charger mes parties Lichess est un sous-menu de neuf entrées : les sept types de parties des onglets d'un profil Lichess (Toutes, Évaluées, Victoires, Défaites, Nulles, Favoris et Importées), puis Études et Problèmes. Chacune a besoin du jeton : sans lui, Nibbler-NG vous le dit et n'envoie rien.

1. Pour les parties et les problèmes, Nibbler-NG demande combien en charger. La boîte propose 100 : tapez n'importe quel nombre entier, 1 ou plus, puis cliquez sur Load ou appuyez sur Entrée. Toute autre saisie est refusée en rouge sous la boîte. Cancel ferme la boîte et n'envoie rien. Études ne pose pas la question : vous recevez tous les chapitres de toutes vos études.
2. Nibbler-NG demande à Lichess à qui appartient le jeton, puis les parties, les chapitres ou les problèmes de ce compte.
3. Il les présente dans une liste, chaque ligne commençant par une date, à l'heure de votre ordinateur. Cliquez sur une ligne pour la charger. Tant que la liste n'est pas arrivée, la barre d'état affiche "Loading games from Lichess..." (ou studies, ou puzzles).

![La liste des parties d'un compte Lichess](files/misc/screenshots/fr/lichess-games.png)

*Le compte "Nibbler Fan" a été inventé pour cette capture : ses parties sont des parties célèbres, jouées de 1851 à 1925.*

Ce que vous obtenez :

* **Parties** : au plus autant que demandé, les plus récentes d'abord, sans les pendules ni l'analyse de Lichess. Seules les cadences habituelles et Chess960 sont gardées, et jamais une partie en cours, car Lichess interdit toute aide extérieure pendant une partie.
* **Études** : chaque chapitre de vos études, publiques, non listées ou privées, avec ses variantes. La liste affiche l'étude et le chapitre. Un chapitre analysé par l'ordinateur de Lichess arrive avec ses évaluations, qui vont sur le graphique avec l'option `[%eval]`.
* **Problèmes** : les derniers problèmes que vous avez joués, les plus récents d'abord. Chacun s'ouvre à la position où vous deviez jouer, avec la solution en ligne principale, et la liste affiche son identifiant, sa cote, et si vous l'avez résolu (solved) ou non (failed).
* **La partie ouverte n'est pas touchée** tant que vous ne cliquez pas sur une ligne de la liste, mais la liste d'un fichier PGN ouvert auparavant est remplacée dès que la nouvelle apparaît. Si la liste n'a qu'une ligne, elle est chargée aussitôt et remplace la partie ouverte, sans confirmation.

Ce que chaque entrée demande à Lichess, ses filtres et le débit de Lichess sont dans [Charger mes parties Lichess](TECHNICAL.fr.md#charger-mes-parties-lichess).

### Charger une partie Lichess du presse-papiers

Copiez l'adresse d'une partie Lichess, ou son identifiant de 8 lettres ou chiffres, puis lancez Lichess > Charger une partie Lichess du presse-papiers. La partie est chargée aussitôt, sans liste, à sa première position. Elle remplace la partie qui était ouverte, sans confirmation, et le moteur est arrêté. Le jeton n'est jamais envoyé, et une partie qui se joue encore est refusée. Les formes acceptées : [Charger une partie Lichess du presse-papiers](TECHNICAL.fr.md#charger-une-partie-lichess-du-presse-papiers).

### Problème du jour

Lichess > Problème du jour > Charger le problème du jour charge le problème du jour de Lichess, sans jeton : la partie dont il est tiré, avec ses joueurs, jusqu'à la position du problème, où l'échiquier s'ouvre. Cette partie remplace celle qui était ouverte, sans confirmation, et le moteur est arrêté. La solution de Lichess est gardée à part : ni la liste des coups ni les flèches du clavier ne la dévoilent.

![Un problème du jour de Lichess, à la position où vous devez jouer](files/misc/screenshots/fr/puzzle.png)

Jouez vos coups sur l'échiquier, comme sur Lichess. Après un bon coup, la barre d'état affiche "Correct, keep going." en vert, et Nibbler-NG joue la réponse de la solution une demi-seconde plus tard. Un mauvais coup reçoit "Not the move, try again." en rouge et il est repris une demi-seconde plus tard, mais il reste dans la liste des coups. Le dernier coup de la solution, ou tout coup qui fait mat, reçoit "Puzzle solved!". Comme sur Lichess, aucun moteur ne vous aide pendant ce temps : Analyse > Démarrer et les autres commandes qui lancent le moteur sont refusées, avec "Solve the puzzle first, or show its solution." en jaune, et l'explorateur d'ouvertures ne demande ni n'affiche rien. Une fois le problème résolu, ou sa solution affichée, le moteur est de nouveau libre et vos coups ne sont plus jugés.

![Le même problème après un bon coup, et la réponse de la solution](files/misc/screenshots/fr/puzzle-correct.png)

Pour abandonner, lancez Lichess > Problème du jour > Afficher la solution. La solution s'ajoute à la position du problème, en ligne principale, et l'échiquier y revient : la flèche droite la joue alors coup par coup. Vos essais restent dans la liste des coups, en variantes, et les coups joués qui commencent la solution sont gardés. Afficher la solution ne demande rien à Lichess. Une fois le problème terminé, Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre sa page sur Lichess, dans votre navigateur. Détails : [Problème du jour](TECHNICAL.fr.md#problème-du-jour).

### Explorateur d'ouvertures et flèches de fréquence

Lichess > Résultats base (maîtres) et Lichess > Résultats base (joueurs) choisissent l'explorateur d'ouvertures de Lichess : les parties des maîtres, ou celles de tous ses joueurs. Un seul au plus est coché, et un clic sur celui qui est coché coupe l'explorateur, comme il l'est par défaut. Avec un explorateur, chaque coup de l'infobox reçoit une ligne comme `API win: 54.2% freq: 31% [12.3k]` : le score du coup (victoires plus la moitié des nulles), la fréquence à laquelle il est joué, et le nombre de parties. Lichess > Flèches fréquence Lichess (Ctrl/Cmd+E) dessine ces fréquences sous forme de flèches à la place de celles du moteur. Le long d'une ligne, Nibbler-NG cesse de demander dès que la base n'a eu aucun coup pour trois positions : au coup 5 comme au coup 40, là où les parties s'épuisent. Remonter la ligne relance les demandes. Si Lichess refuse votre jeton, ou en demande un, la barre d'état le dit en rouge, et Nibbler-NG ne demande plus rien tant que vous n'avez pas défini un autre jeton ou coché de nouveau un explorateur. Détails : [Explorateur d'ouvertures](TECHNICAL.fr.md#explorateur-douvertures).

![Les résultats des maîtres après 1. e4, en lignes de l'infobox et en flèches](files/misc/screenshots/fr/online-api.png)

*Résultats base (maîtres) après 1. e4, avec Lichess > Flèches fréquence Lichess activé.*

## Réglages par défaut plus sûrs

Ce ne sont pas des fonctionnalités que l'on active : ils fixent ce avec quoi démarre une nouvelle installation, ou un nouveau moteur. Les valeurs que vous avez déjà ne sont pas modifiées.

**Un nouveau moteur ne lance pas de recherche sans fin.** Un nouveau moteur démarre avec une limite de 1 nœud, de sorte que sa première recherche s'arrête aussitôt au lieu d'occuper le processeur jusqu'à ce que vous l'arrêtiez. Nibbler-NG vous demande la limite dès que vous ajoutez le moteur (Moteur > Choisir moteur...), et, au premier lancement, pour chacun des moteurs qu'il fournit (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis) dans ENGINES.fr.md) : cliquez sur une valeur, ou sur Unlimited pour une recherche qui ne s'arrête jamais d'elle-même. Votre choix est enregistré aussitôt. Si vous fermez la boîte sans choisir (Échap), la limite reste à 1. Vous pouvez la modifier à tout moment dans Moteur > Limite - normal. Un moteur déjà présent dans `engines.json` garde sa limite.

**L'accélération matérielle de l'interface est désactivée sur une nouvelle installation**, afin que Nibbler-NG puisse être lancé et utilisé d'emblée sur de petites machines : la fenêtre est dessinée sans accélération matérielle (les moteurs ne sont pas concernés). Pour l'utiliser, décochez Dev > Désactiver accélération matérielle GUI, puis relancez Nibbler-NG.

## Moteurs

L'archive Windows contient Lc0 et Stockfish, l'archive Linux Stockfish, et sous Linux, `install_lc0.sh` compile Lc0 sur votre ordinateur, si vous le voulez. Sous macOS, Nibbler-NG utilise les Lc0 et Stockfish de Homebrew. Sous Windows et Linux, Moteur > Installer les moteurs en plus... ajoute quatre moteurs contre lesquels jouer, à l'Elo de votre choix. Sous macOS, Homebrew en propose un, Fairy-Stockfish, que Nibbler-NG trouve aussi. Et avec les neuf réseaux Maia fournis avec Nibbler-NG, Lc0 joue comme des joueurs de Lichess classés de 1100 à 1900. Ce qu'est chaque moteur, comment l'installer et le régler, ce que vous pouvez ajouter, et où en savoir plus sur Lc0 et Stockfish : [ENGINES.fr.md](ENGINES.fr.md).

![Moteur > Choisir moteur connu..., avec six moteurs](files/misc/screenshots/fr/known-engines.png)

*Sous Linux : le Stockfish fourni, le Lc0 compilé par `install_lc0.sh` et les quatre moteurs en plus.*

## Livre d'ouverture fourni

Nibbler-NG est fourni avec le livre d'ouverture de [GNU Chess](https://www.gnu.org/software/chess/), un livre Polyglot dans le domaine public. Au premier lancement, après les limites de nœuds des moteurs, une boîte vous le propose. Use this book le charge aussitôt et active Jouer > Recharger la bibliothèque au démarrage, pour qu'il revienne à chaque démarrage. No book, ou Échap, le laisse de côté.

* **À quoi il sert.** Un livre sert quand le moteur joue. Avec Jouer > Jouer contre un moteur..., Jouer > Jouer cette couleur (F9) ou Jouer > Démarrer auto-jeu (F11), tant que la position est dans le livre, le moteur joue l'un de ses coups, tiré au hasard selon leurs poids dans le livre, jusqu'à Jouer > Limite profondeur bibliothèque (10 coups par défaut), puis il cherche comme d'habitude. Affichage > Flèches fréquence bibliothèque trace les coups du livre à la place de ceux du moteur. L'analyse n'utilise pas le livre.
* **Ce qu'il contient.** 149 694 positions et 180 358 coups, tirés de parties dont l'un des joueurs figure sur la liste de grands maîtres de GNU Chess. Dans la position de départ, 1. e4 et 1. d4 viennent en tête, puis 1. Cf3 et 1. c4.

  ![Les coups du livre dans la position de départ, tracés par Affichage > Flèches fréquence bibliothèque](files/misc/screenshots/fr/book-arrows.png)

* **Plus tard.** Jouer > Utiliser la bibliothèque fournie le charge à tout moment, et un second clic sur cette entrée, ou Jouer > Décharger biblio / annuler chargement, le décharge. Jouer > Recharger la bibliothèque au démarrage décide s'il revient au démarrage suivant. Un livre chargé avec Jouer > Utiliser bibliothèque Polyglot... ou Jouer > Utiliser bibliothèque PGN... prend sa place.
* **Réglages que vous aviez déjà.** La boîte ne s'affiche qu'au premier lancement, quand Nibbler-NG ne trouve pas de `config.json` dans son dossier de réglages. Si vous partez d'un `config.json` à vous, utilisez Jouer > Utiliser la bibliothèque fournie.
* **Une nouvelle installation.** Nibbler-NG retient que vous utilisez le livre fourni, pas l'emplacement de son fichier : il le retrouve donc dans le dossier d'une nouvelle installation.
* **Plus de détails**, sur le fichier, sa provenance et sa vérification : [Livre d'ouverture fourni](TECHNICAL.fr.md#livre-douverture-fourni) dans TECHNICAL.fr.md.

## Crédits

Questions, signalements de bogues et suggestions : <github@deuza.net>.

Nibbler-NG est initialement un fork de [Nibbler](https://github.com/rooklift/nibbler), créé par rooklift, dont il partage la licence GPL-3.0. Nibbler-NG est développé par DeuZa.

Les moteurs fournis avec Nibbler-NG sont l'œuvre de leurs propres projets, sous leurs propres licences (voir [Moteurs fournis](ENGINES.fr.md#moteurs-fournis)) : Lc0 par le projet Leela Chess Zero, Stockfish par les développeurs de Stockfish.

Le livre d'ouverture fourni avec Nibbler-NG est celui de GNU Chess, constitué par Stuart Cracraft et Simon Waters, dans le domaine public (voir [Livre d'ouverture fourni](TECHNICAL.fr.md#livre-douverture-fourni)).

Les réseaux Maia fournis avec Nibbler-NG sont l'œuvre de Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg et Ashton Anderson, sous licence GPL-3.0 (voir [Réseaux Maia fournis](ENGINES.fr.md#réseaux-maia-fournis)).

Les problèmes de mat viennent de la [base de problèmes de Lichess](https://database.lichess.org/#puzzles), sous licence Creative Commons CC0 (voir "Problèmes de mat").

Le dessin des pièces par défaut est celui de Merida, d'Armando Hernandez Marroquin, un jeu que propose Lichess ([lichess.org](https://lichess.org)). Les 16 jeux de pièces et les 24 plateaux d'Affichage > Pièces et d'Affichage > Arrière-plan viennent eux aussi de Lichess, chacun sous la licence de ses auteurs (voir [Pièces et plateaux fournis](TECHNICAL.fr.md#pièces-et-plateaux-fournis)). L'icône, un chat Bengal qui grignote un pion, a été dessinée pour Nibbler-NG.

Les captures d'écran ont été faites sous Linux, avec Nibbler-NG 4.4.0, ou 4.2.0 pour la boîte qui annonce une nouvelle version, Lc0 0.32.1 et son réseau 791556, et Stockfish 19. Elles montrent la partie de l'Opéra, Paul Morphy contre le duc de Brunswick et le comte Isouard, Paris 1858, d'autres parties célèbres jouées de 1851 à 1925, un problème du jour de Lichess, et un problème de mat de sa base de problèmes.

<p align="center">With ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>

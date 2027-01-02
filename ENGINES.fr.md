# Nibbler-NG : moteurs

[English](ENGINES.md) | **Français**

Ce document présente les moteurs de Nibbler-NG : les moteurs fournis, les moteurs en plus et les réseaux Maia. Il explique comment obtenir Lc0 et Maia sous Linux, pourquoi aucun moteur n'est fourni sous macOS et comment en installer avec Homebrew, comment régler un moteur, ce que vous pouvez télécharger vous-même, et où en savoir plus sur Lc0 et Stockfish. Le [README](README.fr.md) explique comment installer et utiliser Nibbler-NG, et [TECHNICAL.fr.md](TECHNICAL.fr.md) décrit son fonctionnement interne. Les noms de menus sont ceux des menus en français (Language > Français, puis relancez Nibbler-NG).

## Sommaire

* [En bref](#en-bref)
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
* [Pour aller plus loin](#pour-aller-plus-loin)
  * [Lc0](#lc0)
  * [Stockfish](#stockfish)
  * [Sur un autre ordinateur](#sur-un-autre-ordinateur)

## En bref

| Moteur | Windows | Linux | macOS |
| --- | --- | --- | --- |
| [Lc0](https://lczero.org/) | Fourni (0.32.1) | Proposé par `install_linux.sh`, compilé sur votre ordinateur (0.32.1) | `brew install lc0` |
| [Stockfish](https://stockfishchess.org/) | Fourni (19) | Fourni (19) | `brew install stockfish` |
| [Maia](https://maiachess.com) | Avec le moteur Lc0 fourni | Avec le moteur Lc0, une fois compilé | Avec le moteur Lc0 de Homebrew |
| Moteurs en plus | [Arasan](https://www.arasanchess.org/), [Fairy-Stockfish](https://fairy-stockfish.github.io/), [Gaia](https://github.com/jromang/gaiachess) et [Velvet](https://github.com/mhonert/velvet-chess) : Moteur > Installer les moteurs en plus... | Les quatre mêmes, depuis le même menu | Fairy-Stockfish seulement : `brew install fairy-stockfish` |

Sous Windows et Linux, ce moteur Lc0 n'utilise que le processeur, même si vous avez une carte graphique, et il y est bien plus lent que Stockfish. Pour une analyse rapide, choisissez Stockfish (Moteur > Choisir moteur connu...) ou, sous Windows, une version de Lc0 qui utilise votre carte (voir [Réseaux et versions de Lc0](#réseaux-et-versions-de-lc0)). Maia, lui, a besoin de Lc0, et celui-ci lui suffit.

Les moteurs contre lesquels jouer à l'Elo de votre choix, dans Jouer > Jouer contre un moteur..., classés selon leur Elo minimal :

| Moteur | Elo | Où |
| --- | --- | --- |
| Fairy-Stockfish | 500 à 2850 | Moteur en plus, et Homebrew sous macOS |
| Gaia | 580 à 2640 | Moteur en plus |
| Arasan | 1000 à 3450 | Moteur en plus |
| Maia | 1100 à 1900 | Réseaux fournis, à utiliser avec Lc0 |
| Velvet | 1225 à 3000 | Moteur en plus |
| Stockfish | 1320 à 3190 | Fourni, et Homebrew sous macOS |

Lc0 lui-même n'a pas de réglage d'Elo : il joue à pleine force. Un Elo est un repère approximatif : chaque moteur a sa propre échelle (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README).

## Moteurs fournis

Les archives Windows et Linux contiennent des moteurs, pour que Nibbler-NG puisse analyser dès son démarrage. Ce sont les versions officielles, inchangées, choisies pour fonctionner sur presque tous les processeurs x64, sans carte graphique.

| Archive | Moteurs | Dans le dossier `engines` |
| --- | --- | --- |
| Windows | [Lc0](https://lczero.org/) 0.32.1, version CPU (DNNL), avec le réseau 791556, et [Stockfish](https://stockfishchess.org/) 19 | `lc0`, `stockfish` |
| Linux | [Stockfish](https://stockfishchess.org/) 19 | `stockfish` |

* **Premier lancement.** Tant que vous n'avez choisi aucun moteur, Nibbler-NG démarre le premier moteur du tableau ci-dessus qui peut fonctionner : Lc0 sous Windows, Stockfish sous Linux. Si Lc0 est déjà compilé sous Linux à ce moment-là, c'est lui que Nibbler-NG démarre. Il vous demande ensuite la limite de nœuds de chacun des moteurs utilisables, une boîte par moteur, en commençant par celui qu'il a démarré (voir [Réglages par défaut plus sûrs](README.fr.md#réglages-par-défaut-plus-sûrs) dans le README). Pour changer de moteur ensuite, choisissez-le dans Moteur > Choisir moteur connu..., où chacun figure avec son nom et son dossier. Un moteur que vous avez choisi n'est jamais remplacé.
* **Les boîtes du premier lancement.** Quand la boîte d'un moteur s'affiche, ce moteur reçoit une entrée dans les réglages de Nibbler-NG. L'`engines.json` du dossier de réglages est écrit à chaque valeur choisie, et à la fermeture de Nibbler-NG. Chaque boîte indique le dossier, le fichier et le nom de son moteur (`Stockfish 19, bundled with Nibbler-NG`, par exemple), puis propose 1, 1 000, 10 000, 100 000, 1 000 000 et 10 000 000 de nœuds, ou Unlimited, et un champ pour tout autre nombre. Elle signale le nombre que Nibbler-NG conseille pour ce moteur (voir [Régler un moteur](#régler-un-moteur)). Si vous fermez une boîte sans choisir (Échap), son moteur garde une limite de 1 nœud, les boîtes suivantes attendent que vous choisissiez leur moteur, et la bibliothèque d'ouvertures n'est pas proposée.
* **Lc0 sous Windows** a besoin du Microsoft Visual C++ Redistributable (x64). Sans lui, Nibbler-NG démarre Stockfish à la place et indique les fichiers manquants. Microsoft le propose sur sa [page de téléchargement](https://learn.microsoft.com/fr-fr/cpp/windows/latest-supported-vc-redist), dont le lien permanent vers la dernière version x64 est <https://aka.ms/vc14/vc_redist.x64.exe>. Une fois qu'il est installé, choisissez Lc0 dans Moteur > Choisir moteur connu... Un Redistributable déjà installé peut être trop ancien pour Lc0 : si Lc0 ne démarre toujours pas, installez le plus récent depuis la même page.
* **Stockfish sous Linux** a besoin de glibc 2.35 ou plus récente (`ldd --version` affiche la vôtre).
* **Lc0 sous Linux.** L'archive Linux ne contient pas Lc0, mais le script qui le compile sur votre ordinateur, `install_lc0.sh` (voir [Lc0 et Maia sous Linux](#lc0-et-maia-sous-linux)).
* **macOS.** Aucun moteur n'est fourni avec la version macOS : Nibbler-NG utilise ceux que vous installez avec Homebrew (voir [macOS](#macos)).
* **Vos propres moteurs et réseaux** fonctionnent aussi : Moteur > Choisir moteur... et Moteur > Poids.
* **Stockfish comme arbitre.** Avec Jouer > Afficher l'évaluation pendant la partie, Stockfish évalue aussi vos parties contre un moteur, quel que soit ce moteur (voir [Évaluation pendant une partie contre un moteur](README.fr.md#évaluation-pendant-une-partie-contre-un-moteur) dans le README). Nibbler-NG utilise celui qu'il fournit, ou celui de Homebrew sous macOS. S'il n'y a ni l'un ni l'autre, il en utilise un que vous avez déjà choisi dans Moteur > Choisir moteur..., à condition que le nom de son fichier commence par `stockfish`.
* **La liste des moteurs connus**, dans Moteur > Choisir moteur connu..., suit ce qu'il y a sur votre disque. Un moteur dont vous supprimez le fichier la quitte de lui-même, en une seconde environ, et y revient avec ses réglages si son fichier revient. Sous son nom, la liste donne l'Elo qu'il accepte dans Jouer > Jouer contre un moteur..., par exemple `Elo 1320 to 3190`, s'il a un réglage d'Elo. Pour un moteur que vous avez ajouté vous-même, cela s'affiche une fois que Nibbler-NG l'a démarré. Pour un moteur que Nibbler-NG trouve lui-même, la liste donne aussi la limite conseillée pour l'analyse, par exemple `10,000,000 nodes recommended`. Un clic droit retire un moteur de la liste, avec ses réglages, sauf s'il est en service. Il ne supprime aucun fichier. Si Nibbler-NG trouve ce moteur lui-même (un moteur fourni, un [moteur en plus](#moteurs-en-plus), Lc0 compilé par `install_lc0.sh` ou un moteur de Homebrew), son nom passe alors sur la dernière ligne de la boîte : cliquez sur cette ligne pour remettre dans la liste les moteurs qu'elle nomme.
* **Mises à jour.** Seules les versions stables des moteurs sont fournies, jamais une version candidate ni une version de développement. Nibbler-NG ne met jamais à jour les moteurs qu'il fournit : une nouvelle version d'un moteur arrive avec une nouvelle version de Nibbler-NG. Le nom des dossiers ne contient pas de numéro de version : un moteur garde donc ses réglages d'une version à l'autre si la nouvelle est installée au même endroit. C'est ce que fait `install_linux.sh` si vous gardez le même choix, pour tous les utilisateurs ou pour vous seulement.
* **Une nouvelle version dans un autre dossier.** Nibbler-NG retient le chemin complet de chaque moteur dans `engines.json`, et celui du moteur en service sous `path` dans `config.json`. Une nouvelle version extraite dans un autre dossier (le nom du dossier de chaque archive contient le numéro de version) continue donc de démarrer le moteur de l'ancien dossier tant qu'il existe, et affiche "Engine not found..." une fois cet ancien dossier supprimé. Choisissez le moteur du nouveau dossier dans Moteur > Choisir moteur connu... : Nibbler-NG vous demande sa limite de nœuds, comme pour tout nouveau moteur. Ses autres réglages (Threads, Hash, chemin Syzygy...) sont ceux par défaut : refaites-les. Ceux de l'ancien moteur sont toujours dans `engines.json`, sous son chemin. La bibliothèque d'ouvertures fournie, que Nibbler-NG retient par son type et non par son chemin, est retrouvée sans cette étape.
* **Licences et sources.** Lc0 et Stockfish sont des logiciels libres sous licence GPL v3, comme Nibbler-NG. Le dossier `stockfish` contient la licence (`Copying.txt`) et les sources de Stockfish, telles que le projet Stockfish les publie, sans son réseau, `nn-1a298aa575a0.nnue`, intégré à l'exécutable. La compilation de Stockfish (`make build`) télécharge ce réseau depuis le projet Stockfish et le vérifie, avec `scripts/net.sh`. Le dossier `lc0` contient la licence de Lc0 (`COPYING`), celles des bibliothèques qui l'accompagnent (DNNL sous licence Apache 2.0, mimalloc sous licence MIT), et les sources de Lc0 0.32.1 dans `lc0/src`.
* **Provenance.** `release.sh` télécharge les archives officielles des moteurs aux adresses indiquées dans `files/scripts/engines.lock`, et les vérifie avec les SHA256 qui s'y trouvent (voir [Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version) dans TECHNICAL.fr.md). Nibbler-NG garantit la provenance des moteurs, pas la façon dont ils ont été construits.
* **Plus de détails** sur le dossier `engines` et son `engines.json`, les fichiers dont Lc0 a besoin sous Windows, et l'endroit où Nibbler-NG cherche les moteurs de Homebrew et, sous Linux, Lc0 une fois compilé : [Moteurs fournis](TECHNICAL.fr.md#moteurs-fournis) dans TECHNICAL.fr.md.

## Lc0 et Maia sous Linux

Le projet Lc0 ne publie aucune version pour Linux, et Debian n'en propose pas de paquet : l'archive Linux ne contient donc pas Lc0. Elle contient le script `install_lc0.sh`, qui compile Lc0 0.32.1 sur votre ordinateur en quelques minutes, et le range dans votre dossier de réglages, dans `~/.config/Nibbler-NG/lc0`, avec le réseau 791556. Maia n'a besoin de rien de plus : ses neuf réseaux sont fournis avec Nibbler-NG.

1. **Répondez oui à `install_linux.sh`.** Une fois Nibbler-NG installé, le script propose d'ajouter Lc0. Pour l'ajouter plus tard, ou si vous avez extrait l'archive à la main, lancez `install_lc0.sh`, qui est dans le dossier `engines` de Nibbler-NG, depuis votre compte et pas en root : `bash /opt/nibbler-ng/engines/install_lc0.sh` si Nibbler-NG est installé pour tous les utilisateurs, ou `bash ~/.local/share/nibbler-ng/engines/install_lc0.sh` s'il est installé pour vous seulement.
2. **Laissez-le installer les paquets nécessaires.** S'il en manque, le script affiche la commande qui les installe, et ne la lance, avec `sudo`, que si vous répondez oui. Il le fait sous Debian, Ubuntu, Fedora, Arch Linux et openSUSE, et sous les distributions qui en dérivent, comme Linux Mint ou Manjaro. Sous une autre distribution, il indique ce qui manque, à installer en root. Sans `sudo`, il donne la commande à lancer en root. Sous Debian ou Ubuntu, la commande est `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`.
3. **Laissez-le travailler.** S'il a déjà compilé Lc0, le script vous demande d'abord confirmation. Il télécharge ensuite l'archive Windows officielle de Lc0 0.32.1, la vérifie avec son SHA256 et en extrait le réseau, puis récupère les sources de Lc0 et les compile pour votre processeur. Enfin, il teste le moteur compilé en lui faisant jouer un coup, et ne le met en place qu'après.
4. **Choisissez Lc0 ou Maia.** Si vous lancez Nibbler-NG pour la première fois, il démarre Lc0 de lui-même. Sinon, Lc0 est maintenant dans Moteur > Choisir moteur connu..., et `Maia` dans la boîte de Jouer > Jouer contre un moteur... (voir [Réseaux Maia fournis](#réseaux-maia-fournis)), même si Nibbler-NG était déjà ouvert. La liste des moteurs connus affiche Lc0 sous le nom `Lc0 0.32.1, built by install_lc0.sh`. La première fois que vous le choisissez, Nibbler-NG vous demande sa limite de nœuds, comme pour tout nouveau moteur.

À savoir :

* **Un réseau plus fort** : voir [Réseaux et versions de Lc0](#réseaux-et-versions-de-lc0).
* **Mettre à jour Nibbler-NG** ne retire pas Lc0, qui est dans votre dossier de réglages. `install_linux.sh` le laisse tel quel, sauf si la nouvelle version de Nibbler-NG prévoit une autre version de Lc0 : il propose alors de la compiler.
* **Sur un ordinateur partagé**, Lc0 est compilé pour un seul compte : chaque utilisateur qui le veut lance `install_lc0.sh` depuis le sien.
* **Gardez OpenBLAS.** Une fois compilé, Lc0 a besoin de la bibliothèque OpenBLAS pour fonctionner : gardez son paquet (`libopenblas0` sous Debian et Ubuntu) si vous retirez les autres.
* **Pour retirer Lc0**, choisissez un autre moteur s'il est en service, puis supprimez le dossier `~/.config/Nibbler-NG/lc0` : Lc0 quitte la liste de lui-même. Ses réglages restent, au cas où vous le compileriez de nouveau. Pour les retirer aussi, faites un clic droit sur Lc0 dans Moteur > Choisir moteur connu... avant de supprimer son dossier.
* **Plus de détails** sur ce que le script vérifie, télécharge et compile : [Scripts d'installation](TECHNICAL.fr.md#scripts-dinstallation) dans TECHNICAL.fr.md.

## macOS

Aucun moteur n'est fourni avec la version macOS. Installez Lc0, Stockfish et Fairy-Stockfish avec [Homebrew](https://brew.sh/), et Nibbler-NG les trouve.

**Pourquoi.** Par défaut, macOS bloque une application téléchargée depuis Internet, sauf si elle porte la signature d'identification de son développeur (Developer ID) et qu'Apple l'a authentifiée : c'est Gatekeeper (voir [Ouvrir des apps en toute sécurité sur votre Mac](https://support.apple.com/fr-fr/102445), chez Apple). Nibbler-NG n'a pas cette signature : c'est pourquoi `install_mac.sh` le construit sur votre Mac. Un moteur téléchargé avec un navigateur subit le même contrôle, mais Gatekeeper ne bloque pas ceux qui viennent de Homebrew.

Pour les installer :

1. **Installez Homebrew**, sur un Mac à puce Apple Silicon (pour un processeur Intel, voir plus bas). Dans le Terminal, lancez la commande que donne [brew.sh](https://brew.sh/) : `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`. Elle attend que vous appuyiez sur Retour avant de commencer, peut demander votre mot de passe, et installe les outils en ligne de commande de Xcode (Command Line Tools) s'ils manquent.
2. **Ajoutez Homebrew à votre `PATH`.** À la fin, sous `Next steps`, l'installateur affiche les commandes à lancer pour cela. Tant que ce n'est pas fait, le Terminal peut ne pas trouver `brew`.
3. **Installez les trois moteurs** : `brew install stockfish lc0 fairy-stockfish`.
4. **Lancez Nibbler-NG, ou relancez-le.** Tant que vous n'avez choisi aucun moteur, Nibbler-NG démarre le moteur Lc0 de Homebrew, puis vous demande la limite de nœuds de Lc0 et de Stockfish, une boîte par moteur, comme sous Windows et Linux (voir [Moteurs fournis](#moteurs-fournis)). Les trois moteurs figurent alors dans Moteur > Choisir moteur connu..., sous les noms `Lc0 from Homebrew`, `Stockfish from Homebrew` et `Fairy-Stockfish from Homebrew`, et `Maia` figure dans la boîte de Jouer > Jouer contre un moteur...

Fairy-Stockfish, l'un des [moteurs en plus](#moteurs-en-plus) de Windows et Linux, existe aussi dans Homebrew, en version 14.0.1, avec le même réglage d'Elo, de 500 à 2850. Comme sous Windows et Linux, Nibbler-NG ne le démarre pas de lui-même. La première fois que vous le choisissez, dans Moteur > Choisir moteur connu... ou dans la boîte de Jouer > Jouer contre un moteur..., il vous demande sa limite de nœuds.

À savoir :

* **Sans aucun des trois**, Nibbler-NG démarre sans moteur : choisissez-en un avec Moteur > Choisir moteur...
* **Mises à jour.** Pour mettre à jour les trois moteurs, lancez `brew upgrade lc0 stockfish fairy-stockfish`, en n'y laissant que les noms de ceux que vous avez installés. Leurs chemins ne changent pas : ils gardent donc leurs réglages.
* **Un autre moteur de Homebrew.** Nibbler-NG ne le cherche pas. Choisissez Moteur > Choisir moteur..., appuyez sur Maj + Commande + G, tapez `/opt/homebrew/bin` puis appuyez sur Retour, puis sélectionnez le moteur et cliquez sur Ouvrir. Comme le Finder ne montre pas `/opt`, vous pouvez aussi créer, depuis le Terminal, un lien dans votre dossier de départ, puis sélectionner ce lien : `ln -s /opt/homebrew/bin/<moteur> ~/<moteur>`. Dans les deux cas, Nibbler-NG retient le vrai chemin du fichier, dans le dossier de sa version, sous `/opt/homebrew/Cellar`. `brew upgrade` efface ce dossier avec l'ancienne version : après une mise à jour de ce moteur, choisissez-le de nouveau.
* **Le réseau de Lc0.** Homebrew installe avec Lc0 un réseau, que Lc0 trouve tout seul : au démarrage, la ligne `Loading weights file from: ...` indique son fichier. Homebrew nomme ce fichier `42850.pb.gz`, mais en décembre 2026 il contient le réseau 753723.
* **Un Mac à processeur Intel.** L'installateur de Homebrew refuse ces Mac, avec `Homebrew on macOS is only supported on Apple Silicon processors!` Téléchargez alors un moteur vous-même, par exemple [Stockfish](https://stockfishchess.org/download/), dont le fichier pour macOS contient une version pour chacun des deux types de processeurs, puis choisissez-le avec Moteur > Choisir moteur... Si macOS le bloque (voir "Pourquoi" plus haut), ouvrez Réglages Système > Confidentialité et sécurité, cliquez sur Autoriser quand même sous Sécurité, puis choisissez de nouveau le moteur et cliquez sur Ouvrir quand même (sous macOS 13 et 14, sur Ouvrir). Si votre Mac a déjà Homebrew, dans `/usr/local`, Nibbler-NG y cherche aussi les trois moteurs, dans `/usr/local/bin`, où se trouvent aussi les autres moteurs de Homebrew. Homebrew ne propose de moteurs prêts à l'emploi que pour Apple Silicon : sur Intel, il les compile depuis leurs sources, ce qui prend plus de temps.
* **Un macOS plus ancien.** Homebrew prend en charge macOS 15 (Sequoia) et plus récent. Sous macOS 13 ou 14, que Nibbler-NG accepte, l'installateur de Homebrew prévient que l'installation peut échouer, et les moteurs ne sont pas prêts à l'emploi : Homebrew les compile depuis leurs sources.
* **Pour les retirer** : `brew uninstall lc0 stockfish fairy-stockfish`, ou seulement ceux que vous avez installés.

## Moteurs en plus

Sous Windows et sous Linux, Nibbler-NG peut installer quatre moteurs de plus. Tous sont des logiciels libres et ont un réglage d'Elo : autant d'adversaires de plus pour Jouer > Jouer contre un moteur... Ce sont les versions officielles, inchangées, pour presque tous les processeurs x64. Pour ne pas alourdir l'archive de Nibbler-NG, ils sont fournis à part : chaque version propose une archive de ces moteurs pour Windows et une pour Linux, d'environ 220 Mo chacune.

| Moteur | Réglage d'Elo | À un Elo choisi | À savoir |
| --- | --- | --- | --- |
| [Arasan](https://www.arasanchess.org/) 27.0 | 1000 à 3450 | Réfléchit presque une seconde par coup | Nibbler-NG le limite au temps : sa limite est en millisecondes, pas en nœuds. Sa propre bibliothèque d'ouvertures est désactivée, pour qu'il analyse aussi les ouvertures |
| [Fairy-Stockfish](https://fairy-stockfish.github.io/) 14 | 500 à 2850 | Réfléchit une seconde par coup | Dérivé de Stockfish (version de 2021), il joue aussi des variantes des échecs, avec un Elo minimal plus bas que celui de Stockfish |
| [Gaia](https://github.com/jromang/gaiachess) 4.5.2 | 580 à 2640 | Trouve son coup en un instant | Sous Linux, nécessite la bibliothèque audio ALSA (`libasound.so.2`), présente sur un poste de bureau |
| [Velvet](https://github.com/mhonert/velvet-chess) 8.1.1 | 1225 à 3000 | Réfléchit presque une seconde par coup, sauf pour ses quatre premiers coups | |

Pour les installer :

1. **Choisissez Moteur > Installer les moteurs en plus...** Une boîte présente les quatre moteurs et annonce ce qui sera téléchargé, depuis quelle adresse et dans quel dossier. Rien n'est téléchargé avant votre clic.

   ![La boîte de Moteur > Installer les moteurs en plus..., avant le téléchargement](files/misc/screenshots/fr/extra-engines-box.png)

2. **Cliquez sur Download and install.** Nibbler-NG télécharge l'archive de votre plateforme depuis la page de votre version, sur GitHub, et affiche sa progression. Il vérifie ensuite que le fichier est exactement celui que cette version attend, puis l'extrait. Si le contrôle échoue, le fichier est supprimé sans être utilisé. Cancel arrête tout à n'importe quel moment, et rien n'est modifié.

   ![La même boîte une fois les moteurs installés](files/misc/screenshots/fr/extra-engines-done.png)

3. **C'est tout.** Sans relancer Nibbler-NG, les quatre moteurs apparaissent dans Moteur > Choisir moteur connu... et dans la boîte de Jouer > Jouer contre un moteur... La première fois que vous en choisissez un, Nibbler-NG vous demande sa limite de nœuds, comme pour tout nouveau moteur.

   ![Moteur > Choisir moteur connu..., avec les quatre moteurs en plus](files/misc/screenshots/fr/known-engines.png)

À savoir :

* **Où ils s'installent.** Sous Windows, dans un dossier à eux, à côté des moteurs fournis : `engines\extra`, dans le dossier qui contient `nibbler-ng.exe`. Si Nibbler-NG ne peut pas écrire dans son propre dossier, par exemple dans `C:\Program Files`, ils vont dans `%APPDATA%\Nibbler-NG\engines`, dans votre dossier de réglages, et la boîte l'indique. Sous Linux, ils vont dans `~/.config/Nibbler-NG/engines`, dans votre dossier de réglages, et chaque utilisateur de l'ordinateur installe les siens. Aucun droit d'administrateur n'est nécessaire.
* **Rien à régler.** Chaque moteur indique à Nibbler-NG l'Elo le plus bas et le plus haut qu'il accepte, et la boîte de Jouer > Jouer contre un moteur... les affiche.
* **Un Elo est un repère approximatif.** Chacun de ces moteurs a sa propre échelle (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README).
* **À la main.** Les mêmes archives sont jointes à chaque version : `nibbler-ng-4.7.0-engines-windows.zip` et `nibbler-ng-4.7.0-engines-linux.tar.gz`. Extrayez celle de votre système dans le dossier de Nibbler-NG, celui qui contient `nibbler-ng.exe` ou `nibbler-ng` : au démarrage suivant, Nibbler-NG trouve les quatre mêmes moteurs, pour tous les utilisateurs de cette installation. Sous Linux : `tar -xzf nibbler-ng-4.7.0-engines-linux.tar.gz -C nibbler-ng-4.7.0-linux`, ou, après une installation pour tous les utilisateurs avec `install_linux.sh`, `sudo tar -xzf nibbler-ng-4.7.0-engines-linux.tar.gz -C /opt/nibbler-ng`. `install_linux.sh` remplace le dossier de l'installation précédente : les moteurs que vous y aviez extraits disparaissent avec lui.
* **Mises à jour.** Seulement des versions stables, comme pour les moteurs fournis. Une nouvelle version d'un moteur arrive avec une nouvelle version de Nibbler-NG, dont l'`engines.json` la cite. Si la nouvelle version de Nibbler-NG retrouve des moteurs en plus déjà installés, chacun garde ses réglages. Si elle propose d'autres versions de ces moteurs, la boîte de Moteur > Installer les moteurs en plus... l'indique, et Download and install les remplace. D'ici là, un moteur installé reste dans son ancienne version, sous le nom que lui donne le nouvel `engines.json` : Nibbler-NG ne le remplace jamais de lui-même.
* **Une nouvelle version dans un autre dossier.** Sous Linux, la nouvelle version retrouve les moteurs en plus, puisqu'ils sont dans votre dossier de réglages. Sous Windows, ils restent dans le dossier de la version qui les a installés : dans la nouvelle, réinstallez-les depuis le menu, ou copiez le dossier `extra` entier de l'ancien dossier `engines` vers le nouveau. Nibbler-NG demande alors la limite de nœuds de chaque moteur, comme pour tout nouveau moteur. Des moteurs extraits à la main restent eux aussi dans l'ancien dossier : extrayez l'archive de la nouvelle version dans le nouveau.
* **Si vous venez de la version 4.5.0 ou d'une version antérieure, sous Windows.** Le menu plaçait alors les moteurs dans `%APPDATA%\Nibbler-NG\engines`. Ils y fonctionnent toujours, et Nibbler-NG ne les supprime jamais. Une fois les moteurs installés à côté de Nibbler-NG, la boîte indique que vous pouvez supprimer ce dossier.
* **Pour retirer un moteur**, choisissez-en un autre s'il est en service, puis supprimez son dossier, indiqué dans Moteur > Choisir moteur connu... Il quitte les listes de moteurs de lui-même. Ses réglages restent dans l'`engines.json` du dossier de réglages, au cas où vous le réinstalleriez : Download and install, dans la boîte de Moteur > Installer les moteurs en plus..., le ramène, même si cette boîte affiche encore `They are installed.` Pour retirer aussi ces réglages, faites un clic droit sur le moteur dans Moteur > Choisir moteur connu... avant de supprimer son dossier. Pour retirer les quatre, supprimez le dossier où le menu les a placés (voir "Où ils s'installent"). Pour ôter un moteur des listes sans rien supprimer, un clic droit suffit (voir [Moteurs fournis](#moteurs-fournis)).
* **macOS.** Sous macOS, il n'y a ni archive de moteurs en plus, ni entrée pour eux dans le menu Moteur. Fairy-Stockfish est dans Homebrew, où Nibbler-NG le trouve (voir [macOS](#macos)).
* **Pourquoi ces quatre.** Un moteur en plus doit annoncer `UCI_LimitStrength` et `UCI_Elo`, les deux réglages du protocole UCI pour un Elo. Ce sont les premiers que cherche Jouer > Jouer contre un moteur... (voir [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md). Il doit aussi être un logiciel libre, en version stable, construit par son auteur pour Windows et pour Linux, publié à une adresse stable, et fonctionner sur presque tous les processeurs x64. Arasan, Fairy-Stockfish, Gaia et Velvet remplissent toutes ces conditions. Les moteurs qui règlent leur niveau autrement, ou qui ne sont construits que pour une plateforme, ne sont pas retenus, quels que soient leurs mérites : pour bien plus de moteurs de tous niveaux, voyez [Lucas Chess](https://lucaschess.pythonanywhere.com/).
* **Les quatre moteurs.** Chacun a son propre dossier :

| Moteur | Version | Licence | `UCI_Elo` annoncé | Version officielle retenue | Dossier |
| --- | --- | --- | --- | --- | --- |
| [Arasan](https://github.com/jdart1/arasan-chess) | 27.0 | MIT | 1000 à 3450 | L'archive entière, dont Nibbler-NG liste `arasanx-64` | `arasan` |
| [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) | 14 | GPL v3 | 500 à 2850 | `x86-64` | `fairy-stockfish` |
| [Gaia](https://github.com/jromang/gaiachess) | 4.5.2 | GPL v3 | 580 à 2640 | `compat` | `gaia` |
| [Velvet](https://github.com/mhonert/velvet-chess) | 8.1.1 | GPL v3 | 1225 à 3000 | `nopopcnt` | `velvet` |

* **Premier usage.** La première fois que vous choisissez un moteur en plus, Nibbler-NG l'ajoute à l'`engines.json` du dossier de réglages, et une boîte vous demande sa limite de nœuds. À son premier lancement, Nibbler-NG ne démarre aucun moteur en plus et ne demande pas sa limite, même si l'archive a été extraite à la main auparavant : seuls les moteurs fournis ont alors leur boîte.
* **Leurs réglages.** Deux des quatre ont des réglages dans l'`engines.json` du dossier `engines`, copiés dans votre propre `engines.json` au premier usage. Arasan en a quatre. Son option `OwnBook` est mise à `false` : avec sa propre bibliothèque d'ouvertures, Arasan répond aussitôt aux positions qui s'y trouvent, sans recherche, et l'analyse d'une ouverture n'afficherait rien. Il est aussi limité au temps, comme le fait Moteur > Limiter par temps au lieu des nœuds (`limit_by_time`) : Arasan ne tient pas compte du `nodes` d'une commande `go`, et a exploré quelques milliers de nœuds au plus, quel que soit le nombre demandé, de 1 à 10 000 000. Pour Arasan, les nombres de Moteur > Limite - normal et de Moteur > Limite - auto-éval / jeu, et ceux de la boîte de son premier usage, sont donc des millisecondes, comme l'indique cette boîte : 10 000 vaut dix secondes par recherche. C'est pourquoi sa limite d'analyse automatique et de jeu (`search_nodes_special`) est mise à 10 000, et son MultiPV à 3. Sans MultiPV dans son entrée, Nibbler-NG le prendrait pour un nouveau moteur et porterait cette limite à 10 000 000, soit près de trois heures par coup. Gaia est démarré avec `--no-gui` : son exécutable est aussi un programme d'échecs avec son propre échiquier, et cet argument n'en garde que le moteur. À son démarrage, Gaia écrit deux lignes `info string` sur sa sortie d'erreur, au sujet du partage en mémoire de son réseau et de ses tables de finales : ce ne sont pas des erreurs.
* **À un Elo choisi.** Chaque coup est demandé par `go movetime 1000`, comme pour Stockfish. Fairy-Stockfish utilise la seconde entière, Velvet environ 0,9 seconde et Arasan environ 0,85 seconde. Velvet joue ses quatre premiers coups en quelques millisecondes : ensuite, son option `SimulateThinkingTime`, active par défaut, lui fait utiliser son temps. Gaia répond toujours en quelques millisecondes.
* **Nos essais.** C'est l'essai sommaire de [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md, sous Linux, avec les versions officielles et un seul thread par moteur : une position où un cavalier peut prendre une dame laissée en prise, jouée 12 fois par réglage à 0,3 seconde par coup. La dernière colonne donne le résultat de la même position, analysée 6 fois après un coup bridé, en remettant seulement `UCI_LimitStrength` à `false` :

| Moteur | Dame prise à son Elo le plus bas | À un Elo plus haut | Dame prise une fois la limite retirée |
| --- | --- | --- | --- |
| Arasan 27.0 | 5 fois sur 12 à 1000 | 10 sur 12 à 1300 | 6 sur 6 |
| Fairy-Stockfish 14 | Jamais à 500 | 12 sur 12 à 1320 | 6 sur 6 |
| Gaia 4.5.2 | 12 sur 12 à 580 | 12 sur 12 à 1320 | 6 sur 6 |
| Velvet 8.1.1 | 12 sur 12 à 1225 | 12 sur 12 à 1320 | 6 sur 6 |

* **Ce que cet essai ne dit pas.** Il porte sur une gaffe, pas sur une partie : nous n'avons joué aucun match, et il ne classe pas ces moteurs. Il montre qu'un même Elo n'a pas le même sens d'un moteur à l'autre, et que chacun des quatre retrouve sa pleine force pour l'analyse.
* **Ce dont ils ont besoin.** Sous Linux, Arasan et Gaia ont besoin de glibc 2.34 ou plus récente, et Fairy-Stockfish de glibc 2.29 ou plus récente. Le moteur Stockfish fourni a besoin d'une version plus récente encore. Arasan a aussi besoin de la bibliothèque C++ du système (`libstdc++.so.6`) et Gaia de la bibliothèque audio ALSA (`libasound.so.2`). Velvet n'a besoin de rien. Sous Windows, les quatre exécutables n'utilisent que des bibliothèques de Windows : leurs entrées n'ont donc pas de `requires`.
* **Licences et sources.** Arasan est sous licence MIT : son dossier contient sa licence (`LICENSE`) et le reste de son archive officielle, et ses sources sont dans son dépôt. L'archive officielle d'Arasan 27.0 pour Windows n'a pas cette licence et contient une copie d'elle-même : la licence vient du dépôt, et la copie n'est pas reprise. Fairy-Stockfish, Gaia et Velvet sont sous licence GPL v3, comme Nibbler-NG : le dossier de chacun contient ses sources dans `src`, au commit de la version, avec sa licence (`src/Copying.txt` pour Fairy-Stockfish, `src/LICENSE` pour les deux autres).
* **Ce qui manque aux sources de Gaia.** Deux fichiers sont intégrés à l'exécutable de Gaia mais absents de ses sources : son réseau, sous licence GPL v3, et ses tables de finales à 3 et 4 pièces, sous licence MIT. Son auteur les publie sur Hugging Face, et `src/README.md` et `src/build.rs` expliquent comment compiler Gaia avec eux :

| Fichier | Licence | Octets | SHA256 | Où |
| --- | --- | --- | --- | --- |
| `gaianet-t9.bin` | GPL v3 | 142 385 488 | `05c50cb6bd5059440965a81b47b8da329114633267bba5fd57dc486a70d7f5a8` | [gaiachess-networks](https://huggingface.co/jromanghf/gaiachess-networks) |
| `tb34-v3.gtpk` | MIT | 19 825 924 | `f2f19d2ef3024ab96d9c28090f33b81b7866620f97749d866b91bd58d2fbb24e` | [gaiatb-tb34](https://huggingface.co/datasets/jromanghf/gaiatb-tb34) |

* **Provenance.** Comme pour les moteurs fournis, `release.sh` télécharge les fichiers officiels aux adresses indiquées dans `files/scripts/engines.lock`, et les vérifie avec les SHA256 qui s'y trouvent, à côté des commits des sources (voir [Construire votre propre version](TECHNICAL.fr.md#construire-votre-propre-version) dans TECHNICAL.fr.md). Nibbler-NG garantit la provenance des moteurs, pas la façon dont ils ont été construits.
* **Rien ne sort de votre machine.** Gaia annonce une option `OnlineTB`, pour des tables de finales lues en ligne, désactivée par défaut. Nibbler-NG n'y touche pas.
* **Plus de détails** sur la façon dont Nibbler-NG trouve ces moteurs, leur téléchargement depuis le menu et son contrôle, ce que l'installation refuse, l'emploi d'une autre adresse, et ce qui se passe en cas d'échec : [Moteurs en plus](TECHNICAL.fr.md#moteurs-en-plus) dans TECHNICAL.fr.md.

## Réseaux Maia fournis

Nibbler-NG est fourni avec les neuf réseaux de [Maia](https://maiachess.com), un projet de l'université de Toronto. Ce sont des réseaux pour Lc0, chacun entraîné sur les parties de joueurs de Lichess d'un même classement, de 1100 à 1900, pour jouer comme ces joueurs. Jouer > Jouer contre un moteur... les propose comme un moteur de plus, `Maia`, quand le moteur Lc0 est disponible (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README).

* **Quelle version de Lc0.** Lc0 0.31 ou plus récent, dans un fichier dont le nom contient `lc0` : celui qui est fourni sous Windows, celui de Homebrew sous macOS, celui que `install_lc0.sh` compile sous Linux, où l'archive ne le contient pas (voir [Lc0 et Maia sous Linux](#lc0-et-maia-sous-linux)), ou le vôtre. Maia a besoin de l'option `ClearTree` de Lc0, qu'il possède depuis la version 0.31 et n'annonce que lorsqu'il est lancé avec `--show-hidden` : Nibbler-NG passe cette option à un moteur dont le nom de fichier contient `lc0`. Lc0 0.32.1 la possède : c'est la version fournie dans l'archive Windows, celle que compile `install_lc0.sh`, et celle de Homebrew en décembre 2026. Sans `ClearTree`, Nibbler-NG l'indique quand vous cliquez sur `Maia`, et ne propose que les autres moteurs.
* **Quel réseau.** Il y a un réseau tous les 100 points, de 1100 à 1900, et c'est le plus proche de l'Elo tapé qui joue : 1240 donne le réseau 1200, 1250 le réseau 1300. La barre d'état indique lequel.
* **Comment joue un réseau.** Il joue avec une limite de 1 nœud (`go nodes 1`), comme le font ses auteurs : "a nodes limit of 1 is what we use". Le réseau donne le coup qu'il juge le plus probable, sans aucune recherche : la même position donne donc toujours le même coup. La bibliothèque d'ouvertures, si elle est chargée, fait varier les premiers coups. Jouer > Température fait varier les suivants, au prix d'une partie de leur qualité. À 1.0, sur deux séries de 16 parties, le réseau 1100 a répondu à 1. e4 par quatre puis cinq coups différents, le plus souvent e5 (12 puis 6 fois). À 0, sur 12 parties, il a toujours répondu par e5.
* **Une étiquette, pas un classement.** Le nombre d'un réseau est le classement des joueurs dont il a appris les coups, pas le sien. Les auteurs ajoutent que leurs réseaux sont plus forts que ce classement, parce qu'ils jouent le coup _moyen_ d'un joueur de ce niveau. Sur Lichess, leurs bots `maia1`, `maia5` et `maia9` utilisent les réseaux 1100, 1500 et 1900 avec une bibliothèque d'ouvertures : le 12 décembre 2026, ils étaient classés 1477, 1419 et 1618 en blitz, et 1500, 1644 et 1759 en rapide.
* **Votre réseau reste le vôtre.** Lc0 n'utilise un réseau Maia que pour les coups de la partie. Avant toute analyse, Lc0 retrouve son propre réseau, celui que vous avez choisi dans Moteur > Poids ou celui qu'il trouve de lui-même, et aucun réseau Maia n'est jamais enregistré dans ses réglages.
* **Où.** Les neuf réseaux, `maia-1100.pb.gz` à `maia-1900.pb.gz`, sont dans `networks/maia`, dans le dossier de l'application, qui contient aussi la bibliothèque d'ouvertures (voir [Bibliothèque d'ouvertures fournie](TECHNICAL.fr.md#bibliothèque-douvertures-fournie) dans TECHNICAL.fr.md), avec leur licence (`LICENSE`) et un `README.md` sur leur provenance. Nibbler-NG n'y prend que les fichiers nommés `maia-<nombre>.pb.gz` : leurs nombres donnent les bornes de l'Elo, et le réseau qui joue.
* **Hors de portée de Lc0.** Livré à lui-même, Lc0 cherche un réseau à côté de son propre exécutable, et prend le fichier le plus récent qu'il y trouve. Les réseaux Maia sont rangés dans le dossier de l'application, où Lc0 ne cherche pas : il n'en charge donc jamais un de lui-même, seulement pour une partie contre Maia.
* **Pas de réseau sous 1100.** Maia n'a pas de réseau pour Lc0 sous 1100. Maia-2 et Maia-3, les modèles suivants de la même équipe, ne sont pas des réseaux pour Lc0 : ils fonctionnent avec Python et PyTorch, que Nibbler-NG ne fournit pas. Maia-3 fonctionne comme un moteur à part entière, que vous pouvez installer vous-même (voir [D'autres moteurs](#dautres-moteurs)).
* **Taille.** Les neuf réseaux pèsent 11,6 Mo, dans les archives comme une fois extraits : ils sont déjà compressés.
* **Licence et auteurs.** Les réseaux sont des logiciels libres sous licence GPL v3, comme Nibbler-NG. GPL-3.0 est la licence du dépôt de leurs auteurs, dont le fichier `LICENSE` est dans le dossier, inchangé. Ils sont l'œuvre de Reid McIlroy-Young, Siddhartha Sen, Jon Kleinberg et Ashton Anderson, qui les publient dans le dépôt [maia-chess](https://github.com/CSSLab/maia-chess). Ce dépôt contient aussi le code qui les a entraînés. Les auteurs demandent à être cités par leur article : [Aligning Superhuman AI with Human Behavior: Chess as a Model System](https://arxiv.org/abs/2006.01855) (KDD 2020).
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

**Plus de détails** sur la ligne `Maia` de la boîte, ce qui est envoyé à Lc0 pour chaque coup d'une partie contre Maia, et le rôle de `ClearTree` : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md.

## Régler un moteur

Le menu Moteur donne accès aux réglages courants : threads, hash, MultiPV, chemin Syzygy, fichier de réseau (Fichier poids Lc0..., Fichier éval Stockfish...), backend et autres options de Lc0, comme Mépris et Type de score, et les limites. Moteur > Limite - normal est la limite de l'analyse (Ctrl/Cmd+U pour illimitée), et Moteur > Limite - auto-éval / jeu celle de l'analyse automatique et du jeu. Les deux sont en nœuds ou, avec Moteur > Limiter par temps au lieu des nœuds, en millisecondes. Dans ces deux menus, Autre valeur... ouvre une boîte où vous pouvez taper n'importe quel nombre, et qui signale celui que Nibbler-NG conseille, sauf si vous êtes passé des nœuds au temps, ou l'inverse. Une partie au niveau de votre choix a sa propre limite (voir [Jouer contre un moteur](README.fr.md#jouer-contre-un-moteur) dans le README). Pour qu'un moteur classique comme Stockfish donne le meilleur de lui-même, réglez MultiPV sur 1, et Threads et Hash aussi haut que votre ordinateur le permet. Avec une carte graphique, 2 threads suffisent en général à Lc0, et davantage peut l'affaiblir.

**Limites conseillées.** Pour l'analyse, elles visent une dizaine de secondes par position. La durée exacte dépend de la position et de votre ordinateur.

| Moteur | Pour l'analyse | Pour l'analyse automatique et le jeu |
| --- | --- | --- |
| Stockfish, Fairy-Stockfish, Gaia et Velvet | 10 000 000 de nœuds | 10 000 000 de nœuds |
| Arasan | 10 000 millisecondes | 10 000 millisecondes |
| Lc0 sur le processeur : fourni sous Windows, ou compilé par `install_lc0.sh` sous Linux | 1 000 nœuds | 500 nœuds |
| Lc0 de Homebrew | 10 000 nœuds | 10 000 nœuds |
| Un moteur que vous avez ajouté vous-même | Aucune, car sa vitesse n'est pas connue | 10 000 000 de nœuds, ou 10 000 pour Lc0 |

Pour choisir la limite d'un moteur que vous avez ajouté vous-même, lancez une analyse et multipliez par dix le nombre de nœuds par seconde qu'affiche la barre d'état (`N/s`).

Chaque moteur a ses propres réglages, gardés d'un lancement à l'autre : Moteur > Choisir moteur connu... retrouve ceux de chacun. Une entrée du menu Moteur modifie un réglage du moteur en service, et la barre d'état affiche en bleu la ligne qui lui est envoyée, par exemple `setoption name Threads value 4`. Si ce moteur n'a pas l'option, rien n'est envoyé, et la barre d'état l'indique, par exemple `Hash not known by this engine`. Quand rien n'est coché dans un sous-menu, le moteur utilise sa propre valeur par défaut, ou une valeur absente du sous-menu.

| Entrée | Ce qu'elle fait |
| --- | --- |
| Choisir moteur... | Démarre le moteur dont vous choisissez l'exécutable, n'importe quel moteur UCI. Pour un nouveau moteur, une boîte demande sa limite de nœuds |
| Choisir moteur connu... | Démarre un moteur que Nibbler-NG connaît déjà, avec ses propres réglages. Un clic droit retire un moteur de la liste, avec ses réglages, sauf s'il est en service |
| Installer les moteurs en plus... | Sous Windows et Linux, installe quatre moteurs contre lesquels jouer (voir [Moteurs en plus](#moteurs-en-plus)) |
| Poids | Le réseau de Lc0 (Fichier poids Lc0..., option `WeightsFile`) ou de Stockfish (Fichier éval Stockfish..., option `EvalFile`). `Définir sur <auto>` laisse le moteur retrouver le sien |
| Backend | Pour Lc0, ce qui calcule son réseau : le processeur (`blas`, `eigen`, `onednn`) ou une carte graphique (`cuda`, `dx12`, `metal`, `opencl`...). Chaque version de Lc0 n'en a que certains : ne le changez que si vous savez lequel convient à la vôtre |
| Choisir chemin Syzygy... | Le dossier de vos tables de finales Syzygy, ou plusieurs (option `SyzygyPath`, voir [Tables de finales Syzygy](#tables-de-finales-syzygy)). Avec Désactiver, le moteur ne s'en sert plus |
| Limite - normal | La limite de l'analyse : de 1 à 1 000 000 000 de nœuds, ou Illimité (Ctrl/Cmd+U). Autre valeur... accepte n'importe quel nombre. Augmenter légèrement et Diminuer légèrement (Ctrl/Cmd+= et Ctrl/Cmd+-) la changent par petits pas |
| Limite - auto-éval / jeu | La limite de l'analyse automatique et du jeu, de 1 à 1 000 000 000 de nœuds. Autre valeur... accepte n'importe quel nombre. Augmenter légèrement et Diminuer légèrement : Ctrl/Cmd+] et Ctrl/Cmd+[ |
| Limiter par temps au lieu des nœuds | Les deux limites deviennent des millisecondes, envoyées par `go movetime` |
| Threads | De 1 à 128 (option `Threads`). Avertissement threads indique que 2 suffisent en général à Lc0 avec une carte graphique |
| Hash | La mémoire de la recherche, de 1 GB à 120 GB, ou 0 GB pour 1 Mo (option `Hash`). Je veux d'autres options de hash ! indique où régler une autre valeur : dans `engines.json` |
| MultiPV | Le nombre de lignes que donne le moteur, de 1 à 5 (option `MultiPV`). Ne concerne pas Lc0, qui garde 500 pour donner tous ses coups |
| Mode mépris, Mépris | Pour Lc0 : son mépris WDL, pour l'analyse. Mode mépris choisit le camp (Analyse blancs, Analyse noirs), Mépris l'avantage d'Elo simulé de ce camp, de -250 à 250 |
| Calibration Elo WDL | Lc0 seulement : l'Elo en rapide du camp choisi dans Mode mépris, de 2000 à 3600, d'après lequel Lc0 ajuste ses chances de gain, de nulle et de perte, sans s'affaiblir. Utiliser WDL par défaut le désactive |
| Objectivité éval WDL | Lc0 seulement : Oui donne une évaluation objective, Non celle dont Lc0 se sert en interne, mépris compris |
| Type de score | Lc0 seulement : la forme de son évaluation, `WDL_mu`, le choix de Nibbler-NG, ou `centipawn` |
| Scripts personnalisés | Envoie au moteur vos propres fichiers de commandes UCI de configuration. Ils sont dans le dossier `scripts` du dossier de réglages, que montre Afficher dossier scripts. Un script peut faire écrire des fichiers par le moteur : ne lancez qu'un script que vous avez lu |
| Redémarrer moteur | Redémarre le moteur en service |
| Réinitialisation douce moteur | Arrête la recherche et annonce au moteur une nouvelle partie (`ucinewgame`), sans le redémarrer |

Par défaut, Nibbler-NG règle Lc0 sur Analyse blancs, un Mépris de 0, Utiliser WDL par défaut, et met Objectivité éval WDL sur Non : aucun mépris tant que vous n'en réglez pas. Pour le mépris de Lc0, le GMI Matthew Sadler explique comment il le règle dans Nibbler, dans `engines.json` : [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024, en anglais). Il explique aussi que le mépris ne change pas à lui seul l'évaluation d'une position : il agit à mesure que la recherche de Lc0 s'approfondit, à partir d'environ 10 000 nœuds par coup. C'est bien au-delà de la limite de 1 nœud avec laquelle démarre un nouveau moteur.

Toute autre option UCI se règle dans `engines.json` : voir [Fichiers de réglages](TECHNICAL.fr.md#fichiers-de-réglages). Les options de Lc0 sont listées sur sa page [Engine parameters](https://lczero.org/play/configuration/flags/), celles de Stockfish sur [UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html) (en anglais). D'autres pages sur ces deux moteurs : [Pour aller plus loin](#pour-aller-plus-loin).

Lc0 lit aussi un fichier `lc0.config` placé dans le même dossier que son exécutable, qui contient des options de ligne de commande, une par ligne. Une ligne qui commence par `#` est un commentaire.

**Un nouveau moteur.** Il commence avec une limite de 1 nœud pour Moteur > Limite - normal (`search_nodes`) et de 10 000 nœuds pour Moteur > Limite - auto-éval / jeu (`search_nodes_special`). Pour le moteur Lc0 fourni sous Windows, ou compilé par `install_lc0.sh` sous Linux, cette seconde limite est de 500 nœuds. Sans carte graphique, il examine une centaine de nœuds par seconde : 500 lui prennent quelques secondes, et 10 000 près de deux minutes. Nibbler-NG traite un moteur comme Leela quand le nom qu'il donne (UCI `id name`) contient l'un des mots de la clé `leelaish_names` de `config.json` : Lc0, Leela et Ceres. Quand il démarre tout autre moteur dont l'entrée n'a pas encore de MultiPV, il règle son MultiPV sur 3 et sa limite pour l'analyse automatique et le jeu sur 10 000 000 de nœuds. Avec Moteur > Limiter par temps au lieu des nœuds (`limit_by_time`), les deux limites sont des millisecondes, envoyées au moteur par `go movetime`. Une partie au niveau de votre choix a sa propre limite (voir [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md).

**Ce qui est envoyé au moteur.** Dev > Lister options envoyées affiche les options envoyées au moteur en service, avec leurs valeurs. Dev > Journalisation > Utiliser fichier journal... écrit les échanges avec le moteur dans un fichier, par défaut sans ses lignes `info`. Les lignes envoyées au moteur commencent par `-->`. Dev > Afficher le journal montre ce que le moteur écrit sur sa sortie d'erreur, avec les messages de Nibbler-NG.

**Lc0 et la mémoire.** Lc0 peut manquer de mémoire si une recherche dure trop longtemps. Fixez une limite de nœuds dans Moteur > Limite - normal, par exemple 10 000 000 avec une carte graphique.

**Un moteur qui s'arrête.** Si le moteur s'arrête de façon imprévue (un plantage, son processus tué), Nibbler-NG arrête l'analyse et affiche ce message, une seule fois : `The engine has quit unexpectedly.` Si le moteur dit pourquoi, comme Stockfish pour une position qu'il refuse, le message donne sa raison. La barre d'état affiche ensuite `The engine has quit (Engine > Restart engine)`, et Analyse > Démarrer ne lance rien tant que Moteur > Redémarrer moteur n'a pas relancé le moteur.

## À télécharger vous-même

Ce qui suit fonctionne aussi avec Nibbler-NG, mais se télécharge à part.

### D'autres moteurs

Tout moteur UCI fonctionne : Moteur > Choisir moteur..., puis son exécutable. Nibbler-NG peut lui-même en installer quatre, à la demande (voir [Moteurs en plus](#moteurs-en-plus)). Quelques autres moteurs libres, sous licence GPL v3 :

* [Rodent IV](https://chessengeria.eu/post/final-rodent-review), dans sa version finale, pour Windows et macOS : ses personnalités jouent dans le style de joueurs célèbres (Tal, Morphy, Petrosian...)
* [Texel](https://github.com/peterosterlund2/texel), prêt à l'emploi pour Windows et Linux
* [Berserk](https://github.com/jhonnold/berserk), l'un des plus forts, prêt à l'emploi pour Windows

[Maia-3](https://github.com/CSSLab/maia3), un modèle plus récent de l'équipe de Maia, joue comme un humain de l'Elo de votre choix. C'est un logiciel libre sous licence AGPL v3, mais pas prêt à l'emploi : il fonctionne avec Python et PyTorch, et télécharge son modèle depuis Hugging Face à son premier démarrage (voir son README). Une fois installé, choisissez son programme, par exemple `maia3-5m`, dans Moteur > Choisir moteur... : `which maia3-5m` donne son chemin sous Linux et macOS, `where.exe maia3-5m` sous Windows.

Pour en trouver d'autres, consultez la liste [CCRL](https://www.computerchess.org.uk/ccrl/4040/), qui classe les moteurs qu'elle a testés. Sous Linux et macOS, un moteur téléchargé sous forme d'un seul fichier doit être rendu exécutable avant que vous le choisissiez : `chmod +x <fichier>`.

La boîte de Jouer > Jouer contre un moteur... s'appuie sur les réglages que le moteur annonce à son démarrage. Elle utilise le premier qu'elle trouve parmi ceux-ci : `UCI_LimitStrength` avec `UCI_Elo`, la paire habituelle, puis `Elo` avec `SelfElo` et `OppoElo`, ceux de Maia-3, puis `Skill Level`, un niveau propre au moteur et non un Elo. Un moteur qui n'annonce aucun d'eux joue à pleine force, et la boîte l'indique. Détails : [Jouer contre un moteur](TECHNICAL.fr.md#jouer-contre-un-moteur) dans TECHNICAL.fr.md.

### Réseaux et versions de Lc0

Le moteur Lc0 fourni utilise le processeur, comme celui que `install_lc0.sh` compile sous Linux. Le projet Lc0 liste ses [meilleurs réseaux](https://lczero.org/play/networks/bestnets/) par taille. Choisissez le plus grand que votre matériel supporte : seuls les moyens et les petits conviennent à un processeur. Chargez-le ensuite avec Moteur > Poids > Fichier poids Lc0... Sous Windows, le projet Lc0 propose aussi des versions qui utilisent une carte graphique, et sa [page de téléchargement](https://lczero.org/play/download/) indique celle qui convient à la vôtre : `gpu-nvidia-cuda12` ou `gpu-nvidia-cudnn` pour les cartes NVIDIA, selon leur âge, `onnx-dml` pour les cartes AMD et Intel. Extrayez l'archive dans un dossier à part, lancez son `install.cmd` s'il y en a un, puis choisissez son `lc0.exe` avec Moteur > Choisir moteur...

### Tables de finales Syzygy

[get-tablebases](https://github.com/deuza/get-tablebases), du mainteneur de Nibbler-NG, les télécharge depuis le miroir de Lichess, vérifie leur MD5 et reprend un téléchargement interrompu. Chaque lien ci-dessous ouvre son script sur GitHub, où le bouton "Download raw file", en haut à droite du script, l'enregistre. Placez-le là où vous voulez les tables, puis lancez-le depuis ce dossier :

* **Windows** : [get-tablebases.ps1](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.ps1), dans PowerShell, avec `powershell -ExecutionPolicy Bypass -File .\get-tablebases.ps1`
* **Linux et macOS** : [get-tablebases.sh](https://github.com/deuza/get-tablebases/blob/main/get-tablebases.sh), dans un terminal, avec `sh get-tablebases.sh`

Le script vous demande quelles tables vous voulez : elles occupent 938 Mio jusqu'à 5 pièces, 150 Gio jusqu'à 6 pièces, et 16,87 Tio jusqu'à 7 pièces. Prenez l'un de ces trois choix : le premier de sa liste, Gaviota, est un autre format, dont Moteur > Choisir chemin Syzygy... n'a pas l'usage. Les tables Syzygy sont enregistrées dans un dossier `Syzygy`, à côté du script. Choisissez ensuite ce dossier dans Moteur > Choisir chemin Syzygy...

## Pour aller plus loin

Ces pages vous aident à en savoir plus sur Lc0 et Stockfish, les deux principaux moteurs de Nibbler-NG, et à en tirer davantage. Elles sont en anglais, sauf celles de LinuxFr.org.

### Lc0

* [Setting up WDL Contempt](https://matthewsadler.me.uk/engine-chess/setting-up-wdl-contempt-for-leela-in-nibbler/) (2024) : le GMI Matthew Sadler règle Lc0 dans Nibbler, pas à pas, pour lui faire jouer le gain
* [GM Matthew Sadler on WDL contempt](https://lczero.org/blog/2024/03/gm-matthew-sadler-on-wdl-contempt/) (2024) : l'équipe de Lc0 revient sur ses vidéos, et donne les réglages qu'elle recommande à partir de Lc0 0.31
* [Engine Chess](https://matthewsadler.me.uk/category/engine-chess/) : des parties de moteurs, expliquées par le même grand maître
* [FAQ](https://lczero.org/play/faq/) : Lc0 avec ou sans carte graphique, le choix d'un réseau, Lc0 ou Stockfish
* [Best networks](https://lczero.org/play/networks/bestnets/) : quel réseau pour quel matériel
* [Engine parameters](https://lczero.org/play/configuration/flags/) : toutes les options de Lc0
* [Technical explanation](https://lczero.org/dev/wiki/technical-explanation-of-leela-chess-zero/) : comment Lc0 mène sa recherche, et ce que sont N, P, V, Q et U, les chiffres d'Affichage > Stats infobox
* [Transformer Progress](https://lczero.org/blog/2024/02/transformer-progress/) (2024) : comment ses réseaux en sont venus à voir tout l'échiquier d'un coup
* [Blog](https://lczero.org/blog/) : ses nouvelles, et ses matchs contre des grands maîtres, qu'il commence sans l'un de ses cavaliers
* [Leela Chess Zero](https://linuxfr.org/news/leela-chess-zero), sur LinuxFr.org (2021) : son histoire, dans la lignée de Deep Blue et d'AlphaZero

### Stockfish

* [FAQ](https://official-stockfish.github.io/docs/stockfish-wiki/Stockfish-FAQ.html) : ce que veut dire une évaluation de +1, les meilleurs réglages pour l'analyse, ce qu'est la profondeur
* [UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html) : toutes les options de Stockfish
* [Useful data](https://official-stockfish.github.io/docs/stockfish-wiki/Useful-data.html) : ce que valent Threads, Hash, MultiPV et les tables de finales Syzygy, mesuré en Elo
* [Introducing NNUE Evaluation](https://stockfishchess.org/blog/2020/introducing-nnue-evaluation/) (2020) : son réseau de neurones, fait pour le processeur
* [NNUE](https://official-stockfish.github.io/docs/nnue-pytorch-wiki/docs/nnue.html) : ce réseau en profondeur, pour les programmeurs
* [Fishtest](https://official-stockfish.github.io/docs/fishtest-wiki/Home.html) : comment chaque modification est essayée dans des parties, sur les ordinateurs de volontaires, le vôtre aussi si vous voulez
* [Blog](https://stockfishchess.org/blog/) : ce qu'apporte chaque version
* [Stockfish 12 est sorti](https://linuxfr.org/news/stockfish-12-est-sorti), sur LinuxFr.org (2020) : comment il s'est doté de son réseau de neurones

### Sur un autre ordinateur

[proxy_lc0](https://github.com/deuza/proxy_lc0) et [proxy_stockfish](https://github.com/deuza/proxy_stockfish), du mainteneur de Nibbler-NG, lancent le moteur sur un autre ordinateur, par SSH : Lc0 sur un Mac ou un PC avec une carte graphique, Stockfish sur un serveur à plusieurs cœurs. Nibbler-NG s'en sert comme s'il était sur le vôtre. Une fois le proxy réglé, comme l'explique son README, choisissez son programme dans Moteur > Choisir moteur...

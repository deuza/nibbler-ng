# Nibbler-NG : détails techniques

[English](TECHNICAL.md) | **Français**

Ce document complète le [README](README.fr.md) de Nibbler-NG par ses détails techniques : où sont rangés ses réglages et comment reprendre ceux de Nibbler, l'Electron avec lequel il est construit, ce qui sort de votre machine, les détails des commandes Lichess et leurs messages d'erreur, la recherche d'une nouvelle version, les évaluations conservées dans le PGN, le Site d'une partie et les corrections de son export, la partie contre un moteur, les problèmes de mat, la façon dont Nibbler-NG trouve les moteurs fournis et installe les moteurs en plus, le livre d'ouverture fourni, les scripts d'installation, les raccourcis sous Windows, comment vérifier ou construire une version, et comment lancer Nibbler-NG depuis les sources et essayer une modification. Les moteurs eux-mêmes, et comment en régler un, sont décrits dans [ENGINES.fr.md](ENGINES.fr.md). Les noms de menus sont ceux des menus en français (Language > Français, puis relancez Nibbler-NG).

## Sommaire

* [Fichiers de réglages](#fichiers-de-réglages)
  * [Reprendre les réglages de Nibbler](#reprendre-les-réglages-de-nibbler)
* [Un Electron à jour](#un-electron-à-jour)
* [Ce qui sort de votre machine](#ce-qui-sort-de-votre-machine)
* [Lichess](#lichess)
  * [Le jeton d'API Lichess](#le-jeton-dapi-lichess)
  * [Charger mes parties Lichess](#charger-mes-parties-lichess)
  * [Charger une partie Lichess du presse-papiers](#charger-une-partie-lichess-du-presse-papiers)
  * [Problème du jour](#problème-du-jour)
  * [Explorateur d'ouvertures](#explorateur-douvertures)
  * [Messages d'erreur](#messages-derreur)
* [Recherche d'une nouvelle version](#recherche-dune-nouvelle-version)
* [Évaluations dans le PGN](#évaluations-dans-le-pgn)
* [Le Site d'une partie](#le-site-dune-partie)
* [Corrections de l'export PGN](#corrections-de-lexport-pgn)
* [Corrections de la lecture PGN](#corrections-de-la-lecture-pgn)
* [Jouer contre un moteur](#jouer-contre-un-moteur)
* [Moteurs fournis](#moteurs-fournis)
* [Moteurs en plus](#moteurs-en-plus)
* [Problèmes de mat](#problèmes-de-mat)
* [Analyse de votre partie par IA](#analyse-de-votre-partie-par-ia)
* [Livre d'ouverture fourni](#livre-douverture-fourni)
* [Scripts d'installation](#scripts-dinstallation)
* [Raccourcis sous Windows](#raccourcis-sous-windows)
* [Vérifier une version](#vérifier-une-version)
* [Construire votre propre version](#construire-votre-propre-version)
  * [1. Les outils](#1-les-outils)
  * [2. Les sources](#2-les-sources)
  * [3. Les moteurs](#3-les-moteurs)
  * [4. Le fichier de Lichess](#4-le-fichier-de-lichess)
  * [5. La construction](#5-la-construction)
  * [6. La comparaison](#6-la-comparaison)
* [Lancer depuis les sources](#lancer-depuis-les-sources)
* [Essayer une modification](#essayer-une-modification)

## Fichiers de réglages

Nibbler-NG range ses réglages dans un dossier à lui, qui porte le nom de l'application (le `productName` de `files/src/package.json`), à l'endroit où Electron place les données d'une application sur chaque système :

| Système | Dossier |
| --- | --- |
| Windows | `%APPDATA%\Nibbler-NG` |
| Linux | `~/.config/Nibbler-NG`, ou `$XDG_CONFIG_HOME/Nibbler-NG` si `XDG_CONFIG_HOME` est définie |
| macOS | `~/Library/Application Support/Nibbler-NG` |

Dev > Afficher config.json et Dev > Afficher engines.json ouvrent ce dossier dans le gestionnaire de fichiers. Il contient :

* `config.json` : les réglages des menus et de la fenêtre, jeton d'API Lichess compris, et sous `path` le moteur en service, que Nibbler-NG démarre au lancement suivant. Nibbler-NG le réécrit en entier, avec toutes ses clés, chaque fois qu'il l'enregistre (au plus tard à la fermeture), et donne sa valeur par défaut à une clé absente. Ne le modifiez que lorsque Nibbler-NG est fermé : sinon Nibbler-NG écrase vos modifications.
* `engines.json` : une entrée par moteur, sous le chemin de son exécutable : ses arguments, ses options UCI et ses limites de nœuds. Dev > Recharger engines.json (et redémarrer moteur) le relit. Toute option UCI que le menu Moteur ne propose pas se place dans `options`, dans l'entrée du moteur : Nibbler-NG les envoie au moteur quand il le démarre.
* `scripts` : les scripts proposés dans Moteur > Scripts personnalisés, des commandes UCI brutes à envoyer au moteur (voir Moteur > Scripts personnalisés > Comment ajouter des scripts).
* `engines` : les moteurs en plus, une fois que Moteur > Installer les moteurs en plus... les a installés, avec `installed.json`, qui dit de quelle archive ils viennent (voir [Moteurs en plus](#moteurs-en-plus)). Un dossier `engines.download` existe à côté de lui le temps d'une installation seulement.
* `puzzles` : les problèmes de mat, une fois que Jouer > Problèmes de mat > Installer la base des problèmes... les a installés : `mate1.csv` à `mate5.csv`, `README.txt`, et `installed.json`, qui dit de quel paquet ils viennent (voir [Problèmes de mat](#problèmes-de-mat)). Un dossier `puzzles.download` existe à côté de lui le temps d'une installation seulement.
* `lc0` : sous Linux, le Lc0 que `install_lc0.sh` a compilé, avec son réseau et sa licence (voir [Scripts d'installation](#scripts-dinstallation)).
* Les autres fichiers et dossiers appartiennent à Chromium, le moteur de navigateur d'Electron (des caches, par exemple) : ils ne contiennent aucun réglage de Nibbler-NG.

**Un nouveau moteur**, ses limites et son MultiPV, et le fichier `lc0.config` que lit Lc0 : voir [Régler un moteur](ENGINES.fr.md#régler-un-moteur) dans ENGINES.fr.md.

**Un fichier illisible.** Si `config.json` ou `engines.json` n'est pas du JSON valide, Nibbler-NG corrige d'abord trois erreurs courantes : un fichier vide, des guillemets typographiques, et des barres obliques inverses simples, comme dans un chemin Windows tapé à la main. Si le fichier reste illisible, Nibbler-NG affiche en bleu `While loading config.json: ...` (ou `engines.json`), démarre avec les réglages par défaut, et n'enregistre pas ce fichier, pour ne rien écraser de vos réglages : fermez Nibbler-NG et corrigez-le. `engines.json` peut aussi se corriger pendant que Nibbler-NG tourne, puis se relire avec Dev > Recharger engines.json (et redémarrer moteur). Un fichier enregistré avec une marque d'ordre des octets (BOM), comme le font certains outils sous Windows, est illisible.

Leur format est celui du Nibbler officiel : les fichiers de Nibbler se copient donc tels quels (voir [Reprendre les réglages de Nibbler](#reprendre-les-réglages-de-nibbler)). Une clé que le Nibbler officiel ne connaît pas manque à ses fichiers, et prend sa valeur par défaut. Les réglages que Nibbler-NG ajoute, ou dont il change la valeur par défaut :

| Réglage | Où | Clé de `config.json` | Par défaut |
| --- | --- | --- | --- |
| Barre d'évaluation | Affichage > Barre d'évaluation | `eval_bar` | `true` |
| Coordonnées | Affichage > Coordonnées | `coordinates` | `true` |
| `[%eval]` dans le PGN enregistré, relu au chargement | Fichier > Statistiques PGN sauvegardées > Évaluation | `pgn_eval_command` | `true` |
| Recherche d'une nouvelle version | Fichier > Rechercher une nouvelle version au démarrage | `check_new_version` | `true` |
| Raccourcis dans le menu Démarrer et sur le bureau (Windows) : `"yes"` une fois créés, `"no"` une fois refusés | la boîte des raccourcis, Fichier > Ajouter au menu Démarrer et au bureau | `windows_shortcuts` | `""` (jamais proposés) |
| Livre d'ouverture rechargé au démarrage | Jouer > Recharger la bibliothèque au démarrage | `book_reload_at_startup` | `false` |
| Dernier Elo tapé pour une partie contre un moteur ou contre Maia | la boîte de Jouer > Jouer contre un moteur... | `play_elo` | `1500` |
| Dernier Skill Level tapé, pour un moteur sans réglage d'Elo | la boîte de Jouer > Jouer contre un moteur... | `play_skill` | `null` (le milieu de l'échelle du moteur) |
| Temps par coup du moteur à un Elo ou un Skill Level choisi, en millisecondes | `config.json` seulement | `play_movetime` | `1000` |
| Attente la plus courte et la plus longue avant qu'un coup du moteur s'affiche, en millisecondes | `config.json` seulement | `play_delay_min`, `play_delay_max` | `500`, `1500` |
| Adresse de l'archive des moteurs en plus, à la place de celle de la version | `config.json` seulement | `extra_engines_url` | `""` |
| Niveau de Jouer > Problèmes de mat : `"1"` à `"5"` (5 ou plus), ou `"mystery"` | Jouer > Problèmes de mat | `mate_puzzles_level` | `"1"` |
| Adresse du paquet des problèmes de mat, à la place de celle de la version | `config.json` seulement | `mate_puzzles_url` | `""` |
| Nom et Elo du joueur, gardés seulement si la boîte doit les retenir | la boîte de Jouer > Analyse de votre partie par IA... | `ai_player_name`, `ai_player_elo` | `""`, `""` |
| Si cette boîte retient le nom et l'Elo | la même boîte | `ai_remember` | `true` |
| Langue de la réponse de l'IA (vide : celle des menus) | la même boîte | `ai_language` | `""` |
| L'IA vouvoie (vous, Sie) plutôt que tutoyer | la même boîte | `ai_formal` | `true` |
| Le moteur évalue toute la partie avant le prompt | la même boîte | `ai_analyse` | `true` |
| Limite de cette évaluation pour chaque position : unité, nœuds, secondes | la même boîte | `ai_limit_unit`, `ai_limit_nodes`, `ai_limit_seconds` | `"nodes"`, `1000000`, `1` |
| Pas d'accélération matérielle pour l'interface | Dev > Désactiver accélération matérielle GUI | `disable_hw_accel` | `true` (Nibbler officiel : `false`) |

Le jeton d'API Lichess est rangé sous `lichess_token` (voir [Le jeton d'API Lichess](#le-jeton-dapi-lichess)), et l'explorateur coché dans le menu Lichess sous `looker_api`.

### Reprendre les réglages de Nibbler

Nibbler-NG démarre sans les réglages de Nibbler, puisque son dossier de réglages porte un autre nom. Pour garder les vôtres, copiez-les dans le dossier de Nibbler-NG avant de lancer Nibbler-NG pour la première fois :

| Système | Réglages de Nibbler | Réglages de Nibbler-NG |
| --- | --- | --- |
| Windows | `%APPDATA%\Nibbler` | `%APPDATA%\Nibbler-NG` |
| Linux | `~/.config/Nibbler` | `~/.config/Nibbler-NG` |
| macOS | `~/Library/Application Support/Nibbler` | `~/Library/Application Support/Nibbler-NG` |

Copiez `config.json`, `engines.json` et le dossier `scripts` : ils contiennent tous vos réglages, et leur format n'a pas changé. Les autres fichiers du dossier appartiennent au moteur de navigateur et ne servent pas. Sous Linux, si `XDG_CONFIG_HOME` est définie, les deux dossiers se trouvent dans `$XDG_CONFIG_HOME` au lieu de `~/.config`.

Windows, dans PowerShell :

```powershell
New-Item -ItemType Directory "$env:APPDATA\Nibbler-NG"
Copy-Item "$env:APPDATA\Nibbler\config.json", "$env:APPDATA\Nibbler\engines.json" "$env:APPDATA\Nibbler-NG"
Copy-Item -Recurse "$env:APPDATA\Nibbler\scripts" "$env:APPDATA\Nibbler-NG"
```

Linux :

```bash
mkdir -p ~/.config/Nibbler-NG
cp -R ~/.config/Nibbler/config.json ~/.config/Nibbler/engines.json ~/.config/Nibbler/scripts ~/.config/Nibbler-NG/
```

macOS :

```bash
cd ~/Library/Application\ Support
mkdir -p Nibbler-NG
cp -R Nibbler/config.json Nibbler/engines.json Nibbler/scripts Nibbler-NG/
```

À savoir :

* **Si Nibbler-NG a déjà démarré**, il a créé ses propres fichiers : fermez-le, supprimez son dossier, puis copiez les vôtres.
* **Vos choix restent les vôtres.** Un `config.json` copié garde ses valeurs : si l'accélération matérielle de l'interface était active dans Nibbler, elle le reste. Les réglages que Nibbler ne connaît pas prennent les valeurs par défaut de Nibbler-NG, qui active la barre d'évaluation, les coordonnées, `[%eval]` et la recherche d'une nouvelle version.
* **Le livre d'ouverture fourni** n'est proposé qu'au premier lancement, quand Nibbler-NG ne trouve pas de `config.json` : avec des réglages copiés, Jouer > Utiliser la bibliothèque fournie le charge (voir [Livre d'ouverture fourni](#livre-douverture-fourni)).
* **Retirer Nibbler.** Nibbler-NG ne touche jamais aux réglages de Nibbler : vous pouvez garder les deux. Pour retirer Nibbler plus tard : sous Windows, supprimez son dossier. Sous Linux, après `install.sh`, lancez `sudo rm -r /opt/nibbler /usr/local/bin/nibbler /usr/local/share/applications/nibbler.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler.png /usr/local/share/icons/hicolor/scalable/apps/nibbler.svg`. Sous macOS, supprimez `~/Applications/Nibbler.app`.

## Un Electron à jour

Nibbler-NG est une application Electron : Electron embarque le moteur de navigateur Chromium et l'environnement Node.js qui font tourner tout le programme. Les versions officielles pour Windows et Linux sont toujours construites avec Electron 9.4.4 (voir `files/scripts/builder.py` du dépôt officiel), et le script d'installation officiel pour macOS utilise Electron 41.0.3, dont le support a pris fin le 24 août 2026.

| | Nibbler officiel (Windows, Linux) | Nibbler-NG |
| --- | --- | --- |
| Electron | 9.4.4 | 45.8.2 |
| Chromium | 83.0.4103.122 | 156.0.8078.159 |
| Node.js | 12.14.1 | 24.24.0 |
| Support | [terminé le 3 mars 2021](https://releases.electronjs.org/release/v9.4.4) | Branche Electron 45 [maintenue jusqu'au 27 avril 2027](https://endoflife.date/electron) |

Electron 9 ne reçoit plus aucune correction, y compris de sécurité. Dans Nibbler-NG, `builder.py` construit les versions Windows et Linux avec Electron 45.8.2. Cette version a été testée avec Lc0 et Stockfish sous Windows 11, Debian Trixie et macOS sur Apple Silicon. Fichier > À propos donne la version de Nibbler-NG et celle de l'Electron qui le fait tourner (`Nibbler-NG <version> in Electron <version>`).

Electron 45 demande un système 64 bits (x64 ou arm64), macOS 13 (Ventura) ou plus récent et Windows 10 ou plus récent ([plateformes prises en charge par Electron 45](https://github.com/electron/electron/blob/v45.8.2/README.md#platform-support), [Electron et Windows 7/8/8.1](https://electronjs.org/blog/windows-7-to-8-1-deprecation-notice)). Sous Windows et Linux, les archives de Nibbler-NG sont construites pour les processeurs x64 uniquement, et Electron sur arm64 n'a pas été testé avec Nibbler-NG.

Electron est mis à jour régulièrement. Chaque mise à jour d'Electron donne une nouvelle version de Nibbler-NG et incrémente le troisième numéro de sa version (4.0.1, 4.0.2, ...). Une version qui apporte des fonctionnalités incrémente le deuxième (4.1.0). Le premier numéro ne change que si les réglages cessent d'être lus ou si la configuration minimale du système est relevée : la 4.0.0 renomme l'application, et avec elle le dossier de ses réglages (voir [Fichiers de réglages](#fichiers-de-réglages)).

## Ce qui sort de votre machine

| Quand | Hôte | Ce qui est envoyé |
| --- | --- | --- |
| Charger mes parties Lichess, les sept types de parties | [`lichess.org`](https://lichess.org) | le jeton, le type de parties et, sauf pour Importées, le nombre demandé et le nom de l'ouverture. Aussi votre nom d'utilisateur et les cadences listées dans [Charger mes parties Lichess](#charger-mes-parties-lichess), sauf pour Favoris et Importées |
| Charger mes parties Lichess > Études | [`lichess.org`](https://lichess.org) | le jeton et votre nom d'utilisateur |
| Charger mes parties Lichess > Problèmes | [`lichess.org`](https://lichess.org) | le jeton et le nombre de problèmes que vous avez demandés |
| Charger une partie Lichess du presse-papiers | [`lichess.org`](https://lichess.org) | l'identifiant de 8 caractères de la partie. Jamais le jeton, et rien d'autre du presse-papiers |
| Problème du jour | [`lichess.org`](https://lichess.org) | rien qui vous concerne : ni le jeton, ni aucun réglage |
| Explorateur Lichess, une fois coché | `explorer.lichess.org` | la position (placement des pièces, trait, droits de roque et case de prise en passant, sans numéros de coup), et le jeton s'il est enregistré |
| Révoquer le jeton sur Lichess | [`lichess.org`](https://lichess.org) | le jeton, avec `DELETE /api/token`, qui le révoque |
| Recherche d'une nouvelle version, au démarrage | `api.github.com` | rien qui vous concerne : ni le jeton, ni aucun réglage |
| Moteur > Installer les moteurs en plus..., une fois que vous cliquez sur Download and install | `github.com`, qui renvoie vers l'hôte de stockage de GitHub (`release-assets.githubusercontent.com` quand nous avons regardé) | rien qui vous concerne : ni le jeton, ni aucun réglage, et aucun cookie |
| Jouer > Problèmes de mat > Installer la base des problèmes..., une fois que vous cliquez sur Download and install | `github.com`, qui renvoie vers l'hôte de stockage de GitHub, comme pour les moteurs en plus | rien qui vous concerne : ni le jeton, ni aucun réglage, et aucun cookie |
| Jouer > Analyse de votre partie par IA..., à l'ouverture de la boîte, avec un jeton et aucun nom enregistré | [`lichess.org`](https://lichess.org) | le jeton, pour obtenir le nom de votre compte |
| Jouer > Analyse de votre partie par IA..., avec un jeton, pour une partie dont les balises n'ont pas d'ouverture | `explorer.lichess.org` | les positions du début de la partie, une par seconde, jusqu'à une que les maîtres n'ont pas jouée, et le jeton |

Chaque requête porte aussi ce que porte toute requête d'un navigateur, comme votre adresse IP et le user agent d'Electron, qui nomme Nibbler-NG et sa version. L'interface n'a le droit de se connecter qu'aux deux hôtes de Lichess, lichess.org et explorer.lichess.org (politique de sécurité de contenu de la page). La recherche d'une nouvelle version et les téléchargements des moteurs en plus et des problèmes de mat sont faits par le processus principal d'Electron, hors de la page, et le code de Nibbler-NG n'ouvre aucune autre connexion. Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre la page du problème dans votre navigateur : c'est lui qui contacte alors Lichess. Jouer > Analyse de votre partie par IA... n'envoie rien à aucune IA : son prompt va seulement dans le presse-papiers.

## Lichess

Le [README](README.fr.md#lichess) décrit les six endroits où Nibbler-NG utilise Lichess, et comment s'en servir. Ce chapitre en donne les détails et les messages d'erreur. Ce qu'ils envoient est dans [Ce qui sort de votre machine](#ce-qui-sort-de-votre-machine).

### Le jeton d'API Lichess

**À quoi il sert.** Un jeton d'API personnel indique à Lichess de quel compte provient une requête. Nibbler-NG en a besoin pour savoir de qui charger les parties, les études et les problèmes, et il l'envoie aussi avec les requêtes de l'explorateur d'ouvertures. Le [README](README.fr.md#votre-jeton-dapi-lichess-facultatif) donne les liens pour le créer, dans "Installation".

**Le créer.** Les deux liens du README ouvrent la page de Lichess qui crée un jeton, avec le nom Nibbler-NG : `https://lichess.org/account/oauth/token/create?description=Nibbler-NG`, sans aucune permission cochée, et l'adresse qu'ouvre aussi le lien de la boîte Lichess > Créer ou définir le jeton API..., avec les deux permissions d'Études et de Problèmes déjà cochées (voir "Permissions" plus bas). Décochez-les si vous ne vous servez pas de ces deux entrées. Créez le jeton sur cette page, puis copiez-le aussitôt : Lichess ne l'affiche qu'une fois. Collez-le dans la boîte Créer ou définir le jeton API..., puis cliquez sur Save. Vider la boîte puis Save le retire aussi, sans confirmation. Nibbler-NG ne teste pas le jeton quand vous l'enregistrez : la première commande qui l'utilise vous dit si Lichess le refuse.

**Où il est conservé.** Le jeton est stocké en clair dans `config.json`, dans le dossier de réglages de Nibbler-NG (voir [Fichiers de réglages](#fichiers-de-réglages)), comme tous les autres réglages. Il n'est ni chiffré ni placé dans un trousseau du système. La boîte où vous le saisissez l'affiche en clair, deux fois (la ligne "Current:" et le champ de saisie) : ne partagez donc pas de capture d'écran de cette boîte. Le jeton n'arrive sur le disque que lorsque Nibbler-NG se ferme normalement : un jeton que vous venez de saisir est perdu si Nibbler-NG plante avant.

**Le protéger.** Traitez-le comme un mot de passe. Nibbler-NG ne restreint pas les droits de `config.json` : avec l'umask habituel (022), le fichier est créé en mode 644, ce qui permet aux autres comptes d'une machine Linux ou macOS de le lire, sauf si son dossier est protégé. Si d'autres personnes utilisent la machine, faites un `chmod 600` dessus. Nibbler-NG réécrit le fichier sur place, donc les droits restent. Ne partagez pas `config.json`. Si vous pensez que le jeton a fuité, révoquez-le sur la page de Lichess où vous l'avez créé, <https://lichess.org/account/oauth/token>.

**Permissions.** Les parties et l'explorateur d'ouvertures n'ont besoin d'aucune permission. Études demande la permission `study:read` ("Lire les études privées et les diffusions"), Problèmes la permission `puzzle:read` ("Lire l'activité des problèmes"). Le lien de la boîte Créer ou définir le jeton API... ouvre `https://lichess.org/account/oauth/token/create?description=Nibbler-NG&scopes[]=study:read&scopes[]=puzzle:read`, la page de Lichess qui crée un jeton, avec le nom Nibbler-NG et ces deux permissions déjà cochées. Quand le jeton n'a pas la permission, Lichess répond HTTP 403 avec `Missing scope` : Nibbler-NG ouvre alors la boîte du jeton, avec ce lien et une explication, au lieu d'un message d'erreur. Lichess ne permet pas d'ajouter une permission à un jeton : créez-en un nouveau, par le lien de la boîte ou par le second lien du README, collez-le, Save, puis supprimez l'ancien sur Lichess.

**Envoyé seulement là où il sert.** Nibbler-NG envoie le jeton avec Charger mes parties Lichess, ses neuf entrées, et avec les requêtes de l'explorateur d'ouvertures, jamais avec Charger une partie Lichess du presse-papiers ni avec Charger le problème du jour Lichess, qui n'en ont pas besoin. Un jeton que Lichess refuse (erroné, expiré ou révoqué) fait échouer Charger mes parties Lichess, avec "Lichess rejected the API token.". Corrigez-le dans Créer ou définir le jeton API..., ou supprimez-le.

**Le retirer.** Deux entrées du menu Lichess retirent le jeton. Les deux demandent d'abord confirmation (`Delete the Lichess API token from this computer?`, `Revoke the Lichess API token on Lichess?`), sont grisées tant qu'aucun jeton n'est réglé, et écrivent `config.json` aussitôt, là où la boîte du jeton attend la fermeture de Nibbler-NG. Supprimer le jeton de cet ordinateur vide `lichess_token` et n'envoie rien : Lichess accepte toujours le jeton tant que vous ne l'avez pas supprimé sur Lichess, dans la page de vos jetons. Révoquer le jeton sur Lichess envoie `DELETE https://lichess.org/api/token` avec le jeton (lila `OAuth.tokenRevoke`), qui révoque le jeton que porte la requête. Sur HTTP 204, le jeton est révoqué, et Nibbler-NG vide `lichess_token`. Sur HTTP 401, Lichess ne connaît plus le jeton, et Nibbler-NG le vide aussi. Si Lichess est injoignable, ou répond autre chose (429 compris, qui bloque alors les commandes Lichess pendant 60 secondes), le jeton est gardé et Nibbler-NG dit pourquoi, pour que vous puissiez réessayer. Comme les autres commandes Lichess, elle attend celle qui tourne. Ses messages : `The Lichess API token was deleted from this computer.`, `Token revoked on Lichess and deleted from this computer.`, `Token unknown to Lichess: deleted from this computer.`, en vert dans la barre d'état.

### Charger mes parties Lichess

| Entrée | Ce que Nibbler-NG demande à Lichess | Ce que Nibbler-NG garde |
| --- | --- | --- |
| Toutes | vos dernières parties | toutes |
| Évaluées | vos dernières parties classées | toutes |
| Victoires | vos dernières victoires (un filtre que la documentation de l'API de Lichess ne liste pas) | les parties dont le résultat est une victoire pour vous |
| Défaites | vos dernières défaites (même remarque) | les parties dont le résultat est une défaite pour vous |
| Nulles | vos dernières parties : Lichess n'a pas de filtre pour les nulles | les nulles seulement, donc moins de parties que demandé |
| Favoris | les parties que vous avez mises en favori, les plus récemment ajoutées d'abord | toutes |
| Importées | toutes les parties que vous avez importées sur Lichess, les plus récemment importées d'abord : Lichess n'offre aucune limite | autant que vous en avez demandé |
| Études | tous les chapitres de toutes vos études, publiques, non listées ou privées, dans l'ordre de Lichess | tous |
| Problèmes | votre activité de problèmes : les problèmes que vous avez joués, les plus récents d'abord | tous, sauf un problème que Nibbler-NG ne sait pas lire |

* **Au plus autant que demandé.** Ni Nibbler-NG ni Lichess ne fixent de limite, en dehors de ce que le compte contient. Lichess envoie au plus 60 de vos propres parties par seconde (1 000 parties prennent environ 17 secondes), 30 parties en favori, 20 parties importées, 20 chapitres de vos études et 20 problèmes par seconde, et moins à travers un VPN ou Tor. Pour Importées, Lichess envoie toutes vos parties importées, quel que soit le nombre demandé : 1 000 d'entre elles prennent environ 50 secondes. Il en vient moins quand le compte en a moins, ou après les filtres décrits ici. Aucune donne "No data found.".
* **Cadences habituelles et Chess960 seulement.** Nibbler-NG demande les parties en ultraBullet, bullet, blitz, rapid, classical, correspondence et Chess960. Les autres variantes (Crazyhouse, Antichess, Atomic, Horde, King of the Hill, Racing Kings, Three-check) sont écartées, y compris de vos favoris, de vos parties importées et des chapitres de vos études.
* **Aucune partie en cours.** Lichess interdit toute aide extérieure pendant une partie : Nibbler-NG écarte donc les parties qui se jouent encore. Une partie que vous avez importée sur Lichess sans résultat n'est pas concernée.
* **Ni pendules ni analyse de Lichess pour les parties.** Nibbler-NG demande le nom de l'ouverture, mais ni les temps de pendule ni les évaluations de l'ordinateur de Lichess : les parties ne portent aucun `[%eval]`. Pour obtenir des évaluations, analysez la partie dans Nibbler-NG et enregistrez-la. Les parties importées arrivent telles que vous les avez importées. Les chapitres d'études arrivent sans pendules, mais un chapitre que Lichess a analysé (analyse par ordinateur demandée dans l'étude) arrive avec ses commentaires `[%eval]`, que l'entrée Fichier > Statistiques PGN sauvegardées > Évaluation lit.
* **Les dates de la liste.** Pour une partie, son début (pour une partie importée : la date de son PGN, sinon celle de l'import). Pour un chapitre, sa création, ou la date de la partie qu'il contient. Pour un problème, le moment où vous l'avez joué. Nibbler-NG les lit dans les balises `UTCDate` et `UTCTime` qu'écrit Lichess, et les affiche à l'heure de votre ordinateur (`2026-12-05 21:53`). Une partie qui n'en a pas affiche sa balise `Date` (`2026-12-05`), et un fichier PGN ouvert depuis votre disque n'affiche aucune date.
* **Les problèmes en PGN.** Chaque problème devient une partie : son `Event` donne son identifiant, sa cote et `solved` ou `failed`, son `Site` sa page sur Lichess (`https://lichess.org/training/<id>`), sa `FEN` la position où vous deviez jouer (celle que donne Lichess, après le coup de l'adversaire), et ses coups la solution.
* **Les requêtes.** Nibbler-NG demande d'abord à `https://lichess.org/api/account` à qui appartient le jeton. Puis, pour les parties, `/api/games/user/<nom d'utilisateur>` avec `max`, `opening=true`, `pgnInJson=true` et `perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence,chess960`, plus `rated=true` pour Évaluées, et `wonBy` ou `lostBy` pour Victoires et Défaites. Favoris demande `/api/games/export/bookmarks`, Importées `/api/games/export/imports`, Études `/api/study/by/<nom d'utilisateur>/export.pgn?clocks=false&orientation=false` et Problèmes `/api/puzzle/activity?max=<n>`. Lichess envoie les parties et les problèmes en ND-JSON, un objet par ligne, et les parties importées et les études en PGN.
* **La liste.** Son titre indique `Lichess: <nom d'utilisateur> (<entrée>)`, avec le nom anglais de l'entrée (`Rated` pour Évaluées, par exemple), quelle que soit la langue des menus. Le nombre tapé dans la boîte n'est pas enregistré : la boîte propose 100 à chaque fois.

### Charger une partie Lichess du presse-papiers

Acceptés :

* `lichess.org/<id>` et `lichess.org/game/<id>`, avec ou sans `https://` ou `http://`, `www.`, `/white`, `/black`, un `/` final, un suffixe `?...` ou `#...`, et avec des espaces ou des retours à la ligne autour
* l'identifiant seul, qui compte 8 lettres ou chiffres

À savoir :

* Ce qui suit `?` ou `#` est ignoré : un numéro de demi-coup après `#` ne déplace pas la partie, qui s'ouvre toujours à sa première position.
* Dans une adresse, un identifiant de 12 caractères est coupé à ses 8 premiers. Seul, il faut exactement 8 caractères.
* Le domaine et le schéma doivent être en minuscules. Un sous-domaine (`fr.lichess.org`), un port, plusieurs adresses ou un autre texte autour de l'adresse sont refusés, avec "The clipboard does not contain the URL or the ID of a Lichess game.".
* Sept pages de Lichess ont un nom qui a la forme d'un identifiant : `analysis`, `features`, `insights`, `practice`, `streamer`, `timeline` et `training`. Seules ou dans une adresse ([`lichess.org/analysis`](https://lichess.org/analysis)), elles sont refusées comme tout autre texte. Toute autre adresse dont la première partie fait 8 lettres ou chiffres est prise pour un identifiant de partie : si Lichess n'a aucune partie de ce nom, vous obtenez "Lichess says: not found.".

Autres points :

* **Aucun jeton.** La commande ne l'envoie jamais : un jeton enregistré que Lichess refuse ne la gêne donc pas.
* **Aucune partie en cours.** Lichess interdit toute aide extérieure pendant une partie : une partie qui se joue encore est refusée, avec "This game is still being played. Nibbler-NG does not load Lichess games in progress.". Utilisez la commande une fois la partie terminée. Une partie que vous avez importée sur Lichess sans résultat n'est pas concernée.
* **La requête.** `https://lichess.org/game/export/<id>?pgnInJson=true&clocks=false&evals=false`, en JSON, qui dit si la partie est terminée. La partie devient une liste d'une seule partie, intitulée Lichess, avec sa date : Arbre > Afficher la liste des parties PGN (Ctrl/Cmd+P) l'affiche, à la place de la liste d'un fichier PGN ouvert auparavant.
* **Variantes.** Une partie isolée n'est pas filtrée. Une partie Chess960 s'ouvre, et Nibbler-NG vous prévient si le moteur ne gère pas Chess960. Une partie d'une autre variante peut ne pas se charger, avec une boîte d'erreur qui nomme le coup que Nibbler-NG n'a pas pu lire.

### Problème du jour

* **La requête.** `https://lichess.org/api/puzzle/daily`, en JSON, jamais avec le jeton : un jeton enregistré que Lichess refuse ne la gêne pas. Comme pour les autres commandes qui chargent depuis Lichess, une requête à la fois, et aucune pendant 60 secondes après une réponse HTTP 429.
* **La partie.** Lichess envoie les coups de la partie, depuis son début jusqu'au coup de l'adversaire qui pose le problème, puis la solution. Nibbler-NG joue les coups de la partie sur un échiquier, vérifie que la position atteinte est celle du problème (pièces, trait et droits de roque), et ouvre la partie à cette position, où elle s'arrête. La partie devient une liste d'une seule partie, intitulée Lichess : Arbre > Afficher la liste des parties PGN (Ctrl/Cmd+P) l'affiche, à la place de la liste d'un fichier PGN ouvert auparavant, et un clic sur sa ligne rouvre la partie à sa première position. Le moteur est arrêté, comme pour toute partie chargée.
* **La solution.** Nibbler-NG la garde à part, en mémoire, jusqu'à sa fermeture ou jusqu'au chargement d'un autre problème du jour : ni la liste des coups, ni les flèches du clavier, ni Fichier > Sauvegarder cette partie... et Fichier > Copier PGN dans le presse-papiers ne la montrent. Lichess > Problème du jour > Afficher la solution la joue depuis la position du problème (voir plus bas), fait de cette ligne la ligne principale, et revient à la position du problème : la flèche droite joue alors la solution. Cela termine le problème (voir plus bas). Les coups déjà joués à cette position sont gardés : ceux qui commencent la solution en deviennent les premiers coups, les autres restent en variantes. Relancée, la commande ne double rien. Elle ne demande rien à Lichess. Si aucune position de la partie ouverte n'est celle du problème, après Nouvelle partie par exemple, elle donne "Load the Lichess puzzle of the day first.".
* **La position du problème.** Celle où s'arrête la partie chargée, tant que cette partie est ouverte. Une fois la partie remplacée, comme après un clic dans la liste des parties ou une partie sauvegardée rouverte, Nibbler-NG cherche cette position dans la partie ouverte : la dernière de sa ligne principale (la partie a pu l'atteindre plus tôt), sinon la première de ses variantes.
* **Vos coups.** Comme sur Lichess, Nibbler-NG juge les coups que vous jouez depuis la position du problème en suivant sa solution : le premier, puis chacun de ceux qui suivent un bon coup et sa réponse, jusqu'à la fin du problème. Une ligne qui quitte la solution n'est plus jugée, même si elle revient à la position du problème. Un bon coup passe en ligne principale, la barre d'état affiche "Correct, keep going." en vert, et 500 ms plus tard Nibbler-NG joue la réponse de la solution, elle aussi en ligne principale. Un mauvais coup reçoit "Not the move, try again." en rouge et il est repris 500 ms plus tard, mais il reste dans l'arbre : s'il était le premier coup joué à cette position, la liste des coups l'affiche en ligne principale jusqu'à ce que le bon coup prenne sa place. Un coup qui fait mat résout toujours le problème, même si ce n'est pas celui de la solution. Le dernier coup de la solution, ou un tel mat, reçoit "Puzzle solved!" en vert. Rien n'est joué ni repris si le curseur bouge pendant ces 500 ms. Ces messages sont en anglais dans toutes les langues, et la barre d'état les affiche, comme ses autres messages brefs, même pendant le démarrage du moteur.
* **Aucun moteur pendant la résolution.** Comme sur Lichess, le moteur ne démarre pas avant la fin du problème, sur aucune position de sa partie : Analyse > Démarrer, Analyse > Démarrer et verrouiller le moteur, Jouer > Jouer cette couleur, Jouer > Démarrer auto-jeu, Analyse > Auto-évaluer la ligne et Analyse > Auto-évaluer la ligne, en arrière sont refusés, et la barre d'état affiche "Solve the puzzle first, or show its solution." en jaune. L'explorateur d'ouvertures ne demande ni n'affiche rien non plus, pas même des valeurs déjà reçues, puisque l'infobox classe les coups selon elles. Cela vaut tant que la partie du problème est ouverte, y compris après un clic dans la liste des parties ou une partie sauvegardée rouverte, et cesse avec Nouvelle partie ou une autre partie.
* **La fin du problème.** "Puzzle solved!" ou Lichess > Problème du jour > Afficher la solution termine le problème, comme le mode "view" de Lichess : le moteur et l'API en ligne sont de nouveau libres, et vos coups ne sont plus jugés. Charger de nouveau le problème du jour le recommence. L'état du problème n'est gardé qu'en mémoire : après un redémarrage de Nibbler-NG, une partie sauvegardée du problème est une partie ordinaire. Jouer > Problèmes de mat > Voir le problème sur Lichess est alors activé, et Jouer > Problèmes de mat > Afficher la solution fait la même chose que Lichess > Problème du jour > Afficher la solution (voir [Problèmes de mat](#problèmes-de-mat)).
* **Ses balises.** `Event` donne `Lichess puzzle of the day`, puis l'identifiant et la cote du problème, `Site` sa page sur Lichess (`https://lichess.org/training/<id>`), `White` et `Black` les joueurs de la partie, affichés aussi dans le titre de la fenêtre, et `Date` le jour où vous la chargez, dans le fuseau horaire de votre ordinateur (Lichess ne donne pas la date de la partie). Un nom qui n'a pas la forme d'un nom d'utilisateur Lichess devient `?`, et une cote qui n'est pas un nombre entier est omise.
* **Si la partie ne correspond pas.** Si un coup de la partie est illisible, ou si la position atteinte n'est pas celle du problème, le problème s'ouvre seul, à sa position, sans coups, et sa solution est gardée à part de la même façon. Une solution qui ne peut pas être jouée donne "Lichess sent a reply that Nibbler-NG cannot read.".
* **Un nouveau problème toutes les 24 heures environ.** Lichess choisit un nouveau problème du jour quand le courant a plus de 24 heures : il ne change donc pas à heure fixe. Jusque-là, la commande charge le même problème.

### Explorateur d'ouvertures

L'explorateur coché, Lichess > Résultats base (maîtres) ou Lichess > Résultats base (joueurs), est enregistré dans `config.json` (`looker_api` : `lichess_masters`, `lichess_plebs`, ou `null` pour aucun). Toute autre valeur, comme le `chessdbcn` de la base ChessDB.cn que Nibbler-NG ne propose plus, est lue comme `null`. La clé `look_past_25` de l'ancienne option Autoriser API après coup 25, du menu Affichage, n'est plus lue, et disparaît à la prochaine écriture de `config.json`.

* Dès qu'un explorateur Lichess est coché, Nibbler-NG interroge explorer.lichess.org sur la position en cours au démarrage et à chaque changement de position, pour les échecs standard seulement. Il ne demande rien pour une position quand, en remontant la ligne qui y mène, les réponses de l'explorateur montrent trois positions sans aucun coup avant toute position qui en a : la base n'a plus de parties là, sauf transposition qui ramènerait la ligne dedans. Les positions jamais demandées sont sautées, si bien qu'une ligne jamais demandée du tout, comme la fin d'une partie chargée puis atteinte d'un coup, est demandée. Les réponses sont gardées pendant la session. C'est la seule fonction Lichess qui contacte Lichess sans que vous fassiez quoi que ce soit, dès qu'elle est choisie.
* Dans la ligne de l'infobox, le nombre de parties est arrondi : 12.3k signifie environ 12 300.
* Lichess > Flèches fréquence Lichess (Ctrl/Cmd+E) a besoin d'un des deux explorateurs Lichess : sinon la barre d'état affiche "Lichess frequency arrows only! (API not selected)". Ce réglage n'est pas enregistré, et il désactive Flèches fréquence bibliothèque.
* Si Lichess répond "429 Too Many Requests", Nibbler-NG affiche ce message en rouge quelques secondes et cesse de demander pendant 60 secondes.
* Si Lichess répond HTTP 401, il veut un jeton, ou refuse celui envoyé. Nibbler-NG affiche `Lichess asks for an API token: opening explorer stopped.` ou `Lichess rejected the API token: opening explorer stopped.` en rouge quelques secondes, et ne demande plus rien, là où chaque position recevrait le même refus : l'explorateur reste coché, et l'infobox affiche `API: ?`. Il redemande à la position suivante une fois le jeton changé (Lichess > Créer ou définir le jeton API...), ou aussitôt quand un explorateur est coché de nouveau. Lichess > Supprimer le jeton de cet ordinateur et Lichess > Révoquer le jeton sur Lichess laissent l'explorateur coché : la position suivante demande une fois, sans jeton.
* Tout autre échec, Lichess injoignable ou une autre erreur HTTP, est silencieux : l'infobox affiche `API: ?`. Après trois échecs de suite, Nibbler-NG affiche `Opening explorer: 3 requests failed, paused for a minute.` en rouge quelques secondes et cesse de demander pendant 60 secondes, comme après un 429. Une requête qui réussit entre-temps remet le compte à zéro.
* Sans jeton, Nibbler-NG vous prévient, quand vous choisissez un explorateur, que cela ne marchera probablement pas.

### Messages d'erreur

Les erreurs s'affichent dans une boîte intitulée "Alert". Les messages sont en anglais dans toutes les langues. Quand le jeton n'a pas la permission d'Études ou de Problèmes, aucun message ne s'affiche : Nibbler-NG ouvre la boîte du jeton, qui l'explique (voir [Le jeton d'API Lichess](#le-jeton-dapi-lichess)).

| Message | Signification |
| --- | --- |
| `Please set a Lichess API token first (Lichess > Create or set the API token...).` | Charger mes parties Lichess a besoin d'un jeton et aucun n'est enregistré |
| `The clipboard does not contain the URL or the ID of a Lichess game.` | ce que vous avez copié n'est pas l'une des formes acceptées |
| `This game is still being played. Nibbler-NG does not load Lichess games in progress.` | Charger une partie Lichess du presse-papiers : la partie n'est pas terminée |
| `Load the Lichess puzzle of the day first.` | Afficher la solution : aucun problème du jour chargé depuis le démarrage de Nibbler-NG, ou la partie ouverte n'atteint pas sa position |
| `Could not reach Lichess.` | la requête a échoué : pas de réseau, problème de DNS ou de pare-feu |
| `Lichess rejected the API token.` | HTTP 401 : le jeton est erroné, expiré ou révoqué |
| `Lichess says: not found.` | HTTP 404 : cette partie n'existe pas (identifiant erroné, partie supprimée, ou adresse qui n'est pas une partie), ou pas de problème du jour |
| `Lichess says: too many requests. Please wait a minute.` | HTTP 429 : les trois commandes qui chargent depuis Lichess (Charger mes parties Lichess, Charger une partie Lichess du presse-papiers et Charger le problème du jour) et Révoquer le jeton sur Lichess n'envoient alors plus rien à Lichess pendant 60 secondes |
| `Lichess asked Nibbler-NG to slow down. Please wait <n> seconds.` | l'une des trois commandes a reçu un HTTP 429 il y a moins de 60 secondes : rien n'est envoyé |
| `Nibbler-NG is already waiting for Lichess. Please wait.` | l'une des trois commandes n'a pas fini : Lichess demande une requête à la fois |
| `Lichess replied with HTTP status <n>.` | tout autre statut d'erreur |
| `Lichess sent a reply that Nibbler-NG cannot read.` | une réponse de Lichess n'était pas ce que Lichess envoie d'habitude |
| `Lichess did not say who the API token belongs to.` | la réponse à la première requête ne contenait pas de nom d'utilisateur |
| `No data found.` | Lichess n'a envoyé aucune partie, aucun chapitre ni aucun problème que Nibbler-NG puisse utiliser, ou aucun du type choisi |
| `"<move>" -- <error>` | une partie est arrivée mais l'un de ses coups est illisible, une variante que Nibbler-NG ne sait pas jouer par exemple |

Les 60 secondes qui suivent un HTTP 429 viennent de la règle de Lichess, qui demande d'attendre une minute entière. Nibbler-NG ne fixe aucun délai à une requête : si Lichess ne répondait jamais, les trois commandes continueraient d'afficher "Nibbler-NG is already waiting for Lichess. Please wait." jusqu'à l'échec de la requête ou au redémarrage de Nibbler-NG.

## Recherche d'une nouvelle version

Avec Fichier > Rechercher une nouvelle version au démarrage coché (`check_new_version`, activé par défaut), Nibbler-NG envoie une seule requête à chaque démarrage, une fois sa fenêtre prête : `https://api.github.com/repos/deuza/nibbler-ng/releases/latest`, sans jeton. Cette adresse de l'API de GitHub donne la dernière version publiée, jamais un brouillon ni une préversion. Nibbler-NG compare son tag (`v4.1.0`, par exemple) à sa propre version : si le tag est plus récent, il affiche la boîte, et sinon rien. Le tag doit être fait de trois nombres, `v4.1.0` ou `4.1.0` : tout autre tag est ignoré.

* **Muette en cas d'échec.** Sans réseau, quand GitHub est injoignable ou répond par une erreur (comme la limite de 60 requêtes par heure de son API sans jeton), ou quand sa réponse est illisible, rien ne s'affiche : Nibbler-NG écrit seulement une ligne dans la console de son processus principal, `Check for a new version: ...`, qui s'affiche dans le terminal quand Nibbler-NG est lancé depuis un terminal, sous Linux par exemple.
* **Hors de la page.** La requête est faite par le processus principal d'Electron, pas par l'interface : la politique de sécurité de contenu de la page n'a pas à autoriser GitHub.
* **Rien n'est téléchargé.** Open the download page ouvre `https://github.com/deuza/nibbler-ng/releases/latest` dans votre navigateur, et Later ferme la boîte. Nibbler-NG ne télécharge et n'installe jamais une nouvelle version : pour mettre à jour, installez la nouvelle version comme vous avez installé celle-ci.
* **Rien n'est retenu.** Later ferme seulement la boîte : elle revient au démarrage suivant, tant que cette version est la dernière et qu'elle est plus récente que la vôtre.

## Évaluations dans le PGN

Avec Fichier > Statistiques PGN sauvegardées > Évaluation cochée (`pgn_eval_command`, activé par défaut), chaque coup enregistré reçoit une commande `[%eval]` dans son commentaire, du point de vue des Blancs, en pions (`#N` ou `#-N` pour un mat forcé) :

```text
1. e4 {[%eval 0.36]} 1... e5 {[%eval 0.35]} 2. Nf3 {[%eval 0.37]} 2... d6 {[%eval 0.59]}
```

Quand un fichier PGN est ouvert avec l'option activée, Nibbler-NG lit la commande `[%eval]` de chaque commentaire et place sa valeur sur le graphique et sur la barre d'évaluation, sans lancer le moteur. Dès que le moteur analyse de nouveau une position, sa propre évaluation prend le relais. Une valeur lue dans le fichier et non retouchée depuis est réécrite à l'identique au prochain enregistrement. Les autres statistiques PGN (EV, CP, N, WDL...) sont écrites sous forme de texte, ne sont jamais relues, et peuvent être combinées avec elle. Avec l'option désactivée, les commandes `[%eval]` d'un fichier sont ignorées, et aucune n'est écrite.

## Le Site d'une partie

Une partie commencée dans Nibbler-NG reçoit `[Site "Nibbler-NG 4.4.0"]` : le nom et la version de l'application, comme les donne Fichier > À propos (`productName` et `version` de `files/src/package.json`). C'est la partie affichée au démarrage, celle de Fichier > Nouvelle partie ou de Fichier > Nouvelle partie 960, une position chargée depuis une FEN, et chaque partie de Jouer > Jouer contre un moteur..., qui commence une nouvelle partie. Lucas Chess écrit de la même façon son nom et sa version, et Lichess l'adresse de ses parties. La norme PGN (section 8.1.1.2) attend dans cette balise le lieu de la partie, et `?` quand il est inconnu.

Une partie chargée depuis un PGN (un fichier, le presse-papiers, Lichess) garde le Site de son fichier, `?` compris. Un fichier sans balise Site reçoit `?` (Lichess n'en écrit pas dans l'export d'une étude, sauf si le chapitre a la sienne). Nibbler-NG n'écrase jamais un Site : une partie enregistrée, puis rouverte dans une version plus récente, garde la version où elle a commencé.

L'enregistrement écrit les sept balises de la norme (Event, Site, Date, Round, White, Black, Result), plus Variant, FEN et SetUp pour une partie qui ne part pas de la position habituelle. Les autres balises d'un fichier chargé, comme WhiteElo ou ECO, ne sont pas réécrites.

## Corrections de l'export PGN

Il s'agit de corrections de bugs et non de fonctionnalités : elles sont donc toujours actives. Elles ne modifient que le texte PGN que Nibbler-NG enregistre ou copie dans le presse-papiers. La liste des coups affichée à l'écran n'est pas concernée.

**Numéro des coups noirs après une variante ou un commentaire** (issue #100 du dépôt officiel). Le standard PGN (section 8.2.2.2) veut qu'un coup noir porte son numéro quand une variante ou un commentaire le sépare du coup blanc précédent. Nibbler l'omettait :

```text
Avant :  2. c3 (2. d3 a6) d5           1. e4 {EV: 55.5%} c6
Après :  2. c3 (2. d3 a6) 2... d5      1. e4 {EV: 55.5%} 1... c6
```

**Statistiques des coups que le moteur n'a jamais signalés** (issue #274 du dépôt officiel). Un moteur comme Stockfish ne signale que ses lignes MultiPV (3 par défaut) : un coup joué en dehors de ces lignes n'avait aucun commentaire dans le PGN enregistré, alors que le graphique affichait bien une valeur. Ces coups reçoivent désormais leurs statistiques (EV, CP, WDL, profondeur, selon ce qui est coché dans le menu) depuis l'analyse de la position à laquelle ils mènent, c'est-à-dire exactement ce qu'affiche le graphique. Les coups que le moteur a signalés sont écrits comme avant.

## Corrections de la lecture PGN

Il s'agit là aussi d'une correction de bug : elle est donc toujours active. Elle ne modifie que la lecture des coups d'un PGN, depuis un fichier ou depuis le presse-papiers.

**Roque écrit sans tous ses tirets.** Certains fichiers PGN écrivent un roque de façon approximative, comme `O-OO` pour `O-O-O`. Avant cette correction, Nibbler-NG ne connaissait que `O-O` et `O-O-O`, écrits aussi avec des zéros ou en minuscules : il prenait donc `O-OO` pour un coup ordinaire et refusait toute la partie :

```text
10. Bd2 O-OO 11. c4    ->    "O-OO" -- invalid destination
```

Nibbler-NG retire désormais les tirets d'un roque et en compte les `O`, les zéros comptant pour des `O` : deux pour `O-O`, trois pour `O-O-O`. Ainsi `O-OO`, `OO-O`, `OOO` et `0-00` valent `O-O-O`, et `OO` vaut `O-O`. Le roque lu doit toujours être légal : sinon, la partie est refusée avec `illegal castling`, comme avant. Les zéros seuls, comme `00` ou `000`, ne sont pas lus comme un roque : ils ressemblent à des numéros de coups, qui sont ignorés.

## Jouer contre un moteur

Le [README](README.fr.md#jouer-contre-un-moteur) présente Jouer > Jouer contre un moteur... et sa boîte. Les détails :

* **Ce que la boîte propose.** Elle s'en tient à ce que le moteur a annoncé à son démarrage (ses lignes UCI `option`), le premier de ces réglages trouvé l'emportant. Un moteur qui annonce `UCI_LimitStrength` et `UCI_Elo` reçoit le champ Elo, avec le `min` et le `max` de son `UCI_Elo`. Sinon, un moteur qui annonce `Elo`, `SelfElo` et `OppoElo`, comme Maia-3, reçoit le champ Elo avec le `min` et le `max` de son `Elo`, 0 et 5000 pour Maia-3. Sinon, un moteur qui annonce `Skill Level` reçoit un champ pour ce niveau, avec son `min` et son `max`, sous `Its Skill Level, from 0 to 20: it has no Elo setting.` (pour 0 à 20). Un réglage dont le `min` n'est pas inférieur au `max` ne laisse aucun choix, et ne compte pas. Tout autre moteur, Lc0 lui-même compris, joue à pleine force, comme avec Jouer > Jouer cette couleur, et la boîte affiche `This engine has no strength setting that Nibbler-NG knows: it plays at full strength.`, puis nomme les réglages qu'elle connaît. Tant que le moteur n'a pas répondu `uciok` et `readyok`, la boîte affiche `Waiting for the engine...`, puis elle est redessinée.
* **La ligne Maia.** `Maia` n'est pas un moteur : la ligne désigne les réseaux Maia (voir [Réseaux Maia fournis](ENGINES.fr.md#réseaux-maia-fournis) dans ENGINES.fr.md), et le moteur qui les joue, dont le nom de fichier contient `lc0`. C'est le moteur en service s'il en est un, sinon un moteur fourni avec Nibbler-NG, sinon le premier connu, et sans un tel moteur la liste n'a pas cette ligne. Un clic lance ce moteur s'il ne tourne pas, puis la boîte demande un Elo, du réseau le plus bas au plus haut. Le moteur doit être de la famille de Lc0 (voir `leelaish_names` dans [ENGINES.fr.md](ENGINES.fr.md#régler-un-moteur)) et annoncer `WeightsFile` et `ClearTree` : sinon la boîte affiche `This engine cannot play the Maia networks: they need Lc0 0.31 or later.` `Maia` n'est que dans cette boîte, jamais dans Moteur > Choisir moteur connu...
* **Pourquoi ces réglages.** `UCI_LimitStrength` et `UCI_Elo` sont les deux réglages que le protocole UCI lui-même définit pour limiter la force d'un moteur : un seul code sert donc tous les moteurs qui le suivent, avec les bornes que chacun annonce, et ils passent en premier. Maia-3, un moteur au jeu humain que vous installez vous-même (voir [D'autres moteurs](ENGINES.fr.md#dautres-moteurs) dans ENGINES.fr.md), n'a pas d'autre façon de régler sa force : son `Elo` règle à la fois `SelfElo`, l'Elo du camp qui a le trait, et `OppoElo`, celui de l'autre camp, pour qu'il joue comme un joueur de cet Elo face à un joueur de cet Elo. `Skill Level`, que Stockfish a à côté de `UCI_Elo`, est un niveau dont l'échelle change d'un moteur à l'autre, et non un Elo : il ne sert qu'à un moteur sans réglage d'Elo, et la barre d'état le nomme, par exemple `Skill Level 5`. Les autres façons, des personnalités ou un Elo sous un autre nom encore, sont propres à chaque moteur et demanderaient chacune leur propre code : Nibbler-NG les laisse de côté.
* **Moteurs essayés.** Sous Linux, dans leurs versions officielles : Stockfish 19, qui accepte de 1320 à 3190, et les quatre [moteurs en plus](ENGINES.fr.md#moteurs-en-plus), Arasan 26.1 (1000 à 3450), Fairy-Stockfish 14 (500 à 2850), Gaia 4.5.1 (580 à 2640) et Velvet 8.1.1 (1225 à 3000). Lc0 0.32.1 n'annonce aucune des deux options. Maia-3 n'a pas été lancé ici : ce qu'il annonce, et ce qu'il fait de `setoption` et de `go`, ont été lus dans ses sources (CSSLab/maia3, commit 1e13597 du 25 mai 2026), puis joués par un faux moteur qui annonce la même chose. Un `Skill Level` sans réglage d'Elo, qu'aucun de ces moteurs n'a, a été essayé de la même façon.
* **Un Elo est un repère approximatif.** Seul le moteur traduit le nombre en une façon de jouer, sur une échelle qui lui est propre. Le projet Stockfish dit de la sienne : "This Elo rating has been calibrated at a time control of 120s+1s and anchored to CCRL 40/4" ([UCI Protocol and Stockfish Commands](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html)), soit un classement parmi des moteurs, à leur cadence. Un essai grossier de notre part, une position où un cavalier peut prendre une dame laissée en prise, jouée 12 fois par réglage à 0,3 seconde par coup : Stockfish 19 à 1320 et Arasan 26.1 à 1000 ont tous deux pris la dame 6 fois. Un nombre plus bas sur un moteur ne promet pas un adversaire plus faible qu'un nombre plus haut sur un autre.
* **Ce que le moteur reçoit.** Rien au début de la partie, et rien tant que le livre d'ouverture donne les coups. Avant sa première recherche de la partie, le moteur reçoit `setoption name UCI_LimitStrength value true` et `setoption name UCI_Elo value 1500` (pour 1500), une seule fois, puis chacun de ses coups lui est demandé par `go movetime 1000`. Pour Maia-3, il reçoit `setoption name Elo value 1500`, et chaque coup lui est demandé par `go nodes 1`, auquel Maia-3 répond aussitôt, sans chercher. Pour un Skill Level, il reçoit `setoption name Skill Level value 5` (pour 5), et chaque coup lui est demandé par `go movetime 1000`. Pour Maia, il reçoit `setoption name WeightsFile value` suivi du fichier du réseau le plus proche de l'Elo tapé, le plus haut de deux à égale distance (`maia-1300.pb.gz` pour 1250), puis `setoption name ClearTree value true`, et chaque coup lui est demandé par `go nodes 1`. Pour le voir, Dev > Journalisation > Utiliser fichier journal... écrit les échanges dans un fichier, où les lignes envoyées au moteur commencent par `-->`.
* **Pourquoi ClearTree.** Quand son réseau change, Lc0 repart d'un nouveau cache d'évaluations mais garde son arbre de recherche, et la recherche d'une position déjà présente dans l'arbre y puise sa réponse. Sans `ClearTree`, avec Lc0 0.32.1, un réseau Maia interrogé à un nœud jouait le meilleur coup de l'analyse faite juste avant, et une analyse affichait le coup de ce réseau. Nibbler-NG envoie `ClearTree` après chaque changement de réseau que fait la partie, quand elle donne un réseau Maia et quand elle rend votre réseau.
* **Une seconde par coup.** À un Elo ou un Skill Level choisi, le moteur joue au temps, quoi que disent Moteur > Limite - auto-éval / jeu et Moteur > Limiter par temps au lieu des nœuds. Un Stockfish limité choisit son coup affaibli à faible profondeur, puis continue de chercher jusqu'à sa limite : avec les 10 000 000 de nœuds qu'un nouveau moteur reçoit pour le jeu, il a mis 12,7 secondes par coup à 1320 Elo, sur un thread. Et Arasan ignore une limite en nœuds. Le temps est la clé `play_movetime` de `config.json`, en millisecondes, qu'aucun menu ne règle : 1000 par défaut, tout nombre à partir de 1. Maia-3 fait exception, à un nœud comme les réseaux Maia : son `go` ignore toute limite sauf `infinite`, qui attend un `stop`, et l'exemple de son README demande un nœud.
* **La pleine force rendue avant toute autre recherche.** La force vaut pour les coups que le moteur joue contre vous dans cette partie. Avant toute autre recherche (Analyse > Démarrer, Analyse > Démarrer et verrouiller le moteur, Analyse > Auto-évaluer la ligne, Jouer > Démarrer auto-jeu), Nibbler-NG rend d'abord au moteur ce qu'il avait : `UCI_LimitStrength` et `UCI_Elo` reprennent les valeurs de votre `engines.json` si vous les y avez réglées, sinon `false` et la valeur par défaut que le moteur a annoncée, `Skill Level` et l'`Elo` de Maia-3 de la même façon, puis `SelfElo` et `OppoElo` les valeurs de votre `engines.json` si vous les y avez réglées, puisque `Elo` les a changés aussi, et `WeightsFile` reprend votre réseau, ou la valeur par défaut que Lc0 a annoncée, `<autodiscover>`. La raison : à la fin d'une recherche, un Stockfish limité place son coup affaibli en tête de ses lignes. La limite laissée active, l'analyse de la position de départ a affiché en tête 1. d4 ou 1. c4, à la place de 1. e4, 3 fois sur 4 lors de notre essai.
* **Jamais enregistrée.** La force est gardée en mémoire avec la partie, jamais dans `engines.json`. `config.json` ne garde que le dernier Elo tapé, sous `play_elo`, que la boîte propose de nouveau, ramené dans les bornes du moteur, ou de Maia, et le dernier Skill Level tapé, sous `play_skill`, proposé de nouveau de la même façon : tant qu'aucun n'a été tapé, la boîte propose le milieu de l'échelle du moteur, 10 pour 0 à 20. Un moteur redémarré (Moteur > Redémarrer moteur, qui demande d'abord de quitter la partie) reçoit de nouveau la force à son coup suivant de la partie.
* **La partie et sa fin.** La boîte lance la partie comme le fait Fichier > Nouvelle partie, tourne l'échiquier de votre côté comme le fait Affichage > Retourner l'échiquier, et fait jouer au moteur l'autre camp comme le fait Jouer > Jouer cette couleur. La force dure ensuite autant que la partie : après un coup repris ou une analyse, Jouer > Jouer cette couleur (F9) rejoue à cette force, pour l'un ou l'autre camp, et la barre d'état l'affiche. Elle prend fin quand une autre partie est ouverte (Fichier > Nouvelle partie, un PGN, une FEN, une partie ou un problème de Lichess) ou lancée depuis la boîte, ou quand vous abandonnez (Jouer > Abandonner). Elle ne vaut que pour le moteur pour lequel elle a été choisie : un autre moteur, choisi une fois la partie quittée, la joue à pleine force, à sa propre limite.
* **Rien à l'écran pendant la partie.** Tant que le moteur joue l'un des camps de la partie lancée par la boîte, et que la position de l'échiquier n'est pas finie, le dessin laisse de côté ce que pense le moteur : la barre d'évaluation garde les rayures d'une position sans évaluation, aucune flèche du moteur n'est tracée, ni celles d'Affichage > Flèches fréquence bibliothèque ou de Lichess > Flèches fréquence Lichess, l'infobox n'a aucune ligne, le graphique a les coups sans leurs évaluations, et la barre d'état n'ajoute jamais `(stopped)` une fois une recherche finie. La seule exception est Affichage > Surbrillance pièce-clic : un clic sur l'une de vos pièces trace ses coups, tous comme pour une position que le moteur n'a pas regardée, de la couleur d'un coup sans analyse (`terrible_colour`, `#cc6666` par défaut) avec un `?` dans chaque tête, quoi que le moteur en sache, même après une analyse de la position suivie de Jouer > Jouer cette couleur. Un clic sur une tête joue le coup, et Affichage > Flèches les cache toujours toutes. Le moteur cherche et envoie toujours ses lignes, que Nibbler-NG garde comme d'habitude : elles s'affichent dès que la partie est finie (mat, pat, matériel insuffisant, règle des 50 coups, triple répétition) ou quittée, et elles vont dans les `[%eval]` d'un PGN enregistré (Fichier > Statistiques PGN sauvegardées > Évaluation). La partie est celle de la boîte jusqu'à ce qu'une autre partie soit ouverte ou lancée, ou que vous abandonniez : après un arrêt, Jouer > Jouer cette couleur la reprend, et cache de nouveau l'analyse. Une partie jouée par Jouer > Jouer cette couleur seul, sans la boîte, montre tout, comme l'analyse et l'auto-jeu.
* **Le tour du moteur.** Tant que le moteur a le trait dans une partie de la boîte, qu'il cherche, qu'il attende ou que le livre d'ouverture donne son coup, un clic sur l'échiquier ne sélectionne rien et ne joue rien, et la barre d'état affiche `Wait for the engine's move.` pendant 2 secondes. Un glisser ne commence pas. Auparavant, un clic ou un glisser pouvait déplacer l'une de ses pièces à sa place : le coup était celui du joueur, le coup que cherchait le moteur, pour une position qui n'était plus à l'écran, était abandonné, et le joueur avait de nouveau le trait. La garde porte sur la souris seule : les coups du moteur et du livre sont joués comme avant. Une partie jouée par Jouer > Jouer cette couleur seul, sans la boîte, laisse toujours déplacer les pièces du moteur.
* **Un rythme humain.** Chaque coup du moteur dans une partie de la boîte, ou du livre d'ouverture pour lui, attend avant d'être joué, un temps tiré au hasard à chaque coup, uniformément entre les clés `play_delay_min` et `play_delay_max` de `config.json`, en millisecondes, qu'aucun menu ne règle : 500 et 1500 par défaut. Le temps compte depuis le coup d'avant, le vôtre ou le début de la partie : un moteur qui a mis plus longtemps n'est pas ralenti davantage, si bien qu'à une seconde par coup, le coup vient après une seconde à une seconde et demie. Chaque clé accepte tout nombre de 0 à 60000, la première pas au-dessus de la seconde, sinon les deux reprennent leurs valeurs par défaut, et 0 pour les deux joue aussitôt. Si vous abandonnez ou quittez la partie entre-temps, le coup n'est jamais joué. Une partie jouée par Jouer > Jouer cette couleur seul, et l'auto-jeu, n'attendent pas.
* **Réglages pendant la partie.** Un réglage envoyé au moteur par `setoption`, comme Moteur > MultiPV, Moteur > Threads, Moteur > Hash, Moteur > Poids > Fichier poids Lc0... ou une option de Lc0, n'arrête pas la partie. Pendant une recherche du moteur, il attend dans la file du moteur, qui l'envoie après le `bestmove` de cette recherche : le coup est joué, puis le réglage s'applique, avant le `go` suivant. Hors d'une partie de la boîte, un réglage arrête d'abord le moteur.
* **La question.** Ce qui terminerait la partie demande d'abord, par `confirm()` : `Quitter la partie contre le moteur ?`, traduite comme les menus (`Leave the game against the engine?` en anglais). Electron 45 l'affiche dans une boîte du système, attachée à la fenêtre, à deux boutons, OK et Cancel. Leurs mots suivent le système, et non la langue choisie dans Nibbler-NG : Windows les écrit dans sa langue, GTK ne traduit que Cancel sous Linux (`Ok` et `Annuler` en français), et macOS affiche `OK` et `Cancel`. OK arrête le moteur, comme le fait Analyse > Arrêter, pour que son analyse s'affiche de nouveau, puis l'action se poursuit. Cancel, ou la touche Échap, laisse tout en l'état. Rien n'est demandé une fois la partie finie, ni quand aucune partie de la boîte n'est jouée.
* **Ce qui demande.** Un appel du menu, ou de son raccourci, demande avant que rien ne soit fait : Fichier > Nouvelle partie, Fichier > Nouvelle partie 960, les entrées des menus Fichier et Lichess qui ouvrent une partie, une position, un problème ou les parties de Lichess, Arbre > Afficher la liste des parties PGN, Arbre > Supprimer le nœud (sauf à la racine, où il ne supprime que les coups qui la suivent, et la partie continue), Analyse > Démarrer, Analyse > Démarrer et verrouiller le moteur, Analyse > Arrêter, les deux Analyse > Auto-évaluer la ligne, Analyse > Oublier toutes les analyses, Jouer > Démarrer auto-jeu, Jouer > Arrêter, Jouer > Jouer contre un moteur..., Jouer > Problèmes de mat > Nouveau problème, Jouer > Problèmes de mat > Installer la base des problèmes..., Moteur > Choisir moteur..., Moteur > Choisir moteur connu..., Moteur > Installer les moteurs en plus..., Moteur > Poids > Définir sur <auto>, Moteur > Désactiver (le chemin Syzygy), Moteur > Scripts personnalisés, Moteur > Redémarrer moteur, Moteur > Réinitialisation douce moteur, Dev > Recharger engines.json (et redémarrer moteur), Dev > Lister options envoyées, Dev > Afficher journal erreurs et Lichess > Créer ou définir le jeton API.... Pour Fichier > Ouvrir PGN... et Moteur > Choisir moteur..., la question vient une fois le fichier choisi. Un déplacement vers une autre position de la partie (menu Arbre et ses flèches du clavier, un clic dans les coups ou sur le graphique, la molette de la souris sur l'échiquier ou le graphique) demande une fois la nouvelle position choisie, et Cancel ramène l'échiquier à la position de la partie. Une rafale de la molette ne demande qu'une fois : un cran fait avant la réponse (son `timeStamp`) a attendu pendant que la question était ouverte, et il est ignoré. Une FEN tapée sous l'échiquier puis Entrée, et un fichier déposé sur la fenêtre, demandent aussi. Le reste ne demande rien : les réglages ci-dessus, le menu Affichage, Jouer > Jouer cette couleur.
* **Abandonner.** L'entrée Jouer > Abandonner, juste en dessous de Jouer > Jouer contre un moteur..., n'est active que pendant une partie de la boîte, partie reprise par Jouer > Jouer cette couleur comprise : l'interface le dit au processus principal d'Electron à chaque changement (`ack_play_game`). Elle pose sa propre question par `confirm()`, traduite comme les menus (`Resign the game?` en anglais), dans la même boîte, et pas `Quitter la partie contre le moteur ?`. OK met la balise `Result` de la partie à `0-1` si le moteur jouait les Noirs, à `1-0` s'il jouait les Blancs, arrête le moteur comme le fait Analyse > Arrêter, même pendant sa recherche, dont le coup n'est alors pas joué, et oublie la partie et sa force : Jouer > Jouer cette couleur (F9) joue ensuite à pleine force, analyse affichée. L'arbre et la position sur l'échiquier restent tels quels, comme après un mat. L'export PGN garde la balise, et écrit le résultat après le dernier coup de la ligne principale, même quand la partie abandonnée est une variante, jouée après un coup repris, sauf si la ligne principale finit par un mat ou une nulle, qui donne alors le résultat. Rien d'autre n'est écrit : le standard PGN note un abandon par le résultat seul (sections 8.1.1.7 et 8.2.6), et sa balise `Termination`, facultative, ne dirait que `normal` (section 9.8.1). La barre d'état affiche `You resigned: 0-1` pendant 5 secondes. Cancel, ou la touche Échap, ne change rien.
* **Le résultat dans la barre d'état.** Quand une position termine la partie de la boîte, par mat, pat, matériel insuffisant, règle des 50 coups ou triple répétition, la barre d'état ajoute à la raison le résultat vu de votre côté, dans le même jaune : `Checkmate: you win, 1-0`, `Checkmate: you lose, 0-1`, `Stalemate: draw, 1/2-1/2`, et `Insufficient Material`, `50 Move Rule` ou `Triple Repetition` suivis de `: draw, 1/2-1/2`. Il s'affiche tant qu'une telle position est à l'écran, variante jouée après la partie comprise, jusqu'à ce qu'une autre partie soit ouverte ou lancée. Une partie jouée par Jouer > Jouer cette couleur seul, un PGN ouvert et une partie abandonnée gardent la raison seule. Votre côté est celui que le moteur ne joue pas. Jouer > Jouer cette couleur, sur toute position de cette partie qui ne la termine pas, donne le camp au trait au moteur et l'autre à vous : à votre propre tour, vous changez de camp, pour ce résultat comme pour la couleur que Jouer > Analyse de votre partie par IA... propose ensuite.
* **Options modifiées entre-temps.** Si autre chose modifie les mêmes options, comme Moteur > Poids > Fichier poids Lc0... pendant la partie, ou un script personnalisé (Moteur > Scripts personnalisés) une fois la partie quittée, Nibbler-NG le voit avant le coup suivant de la partie et renvoie la force. Un réseau choisi dans le menu est désormais le vôtre : c'est lui qui revient pour l'analyse.
* **La boîte.** Un Elo, ou un Skill Level, qui n'est pas un nombre entier compris dans les bornes est refusé en rouge : `Please enter a whole number from 1320 to 3190.` Entrée, dans le champ, vérifie le nombre puis demande la couleur : `Now click White, Black or Random.` Un clic sur un moteur de la liste fait ce que fait Moteur > Choisir moteur connu... : un moteur que Nibbler-NG n'a jamais démarré reçoit d'abord la boîte de sa limite de nœuds, puis la boîte de la partie revient. Sans moteur en service, la boîte ne fait que lister les moteurs, ou vous renvoie à Moteur > Choisir moteur... Le problème du jour de Lichess ne bloque pas la boîte : la nouvelle partie prend la place du problème.
* **Ce qu'elle ne fait pas.** Ni pendule, ni classement du joueur, ni Chess960, ni autre handicap que la force. Une partie de la boîte est une partie ordinaire de Nibbler-NG, depuis la position de départ, que vous pouvez enregistrer, analyser ou quitter à tout moment.
* **Rien ne sort de votre machine.** Le moteur tourne sur votre ordinateur et les réseaux sont des fichiers de l'application : ni la boîte ni la partie ne font de requête.

## Moteurs fournis

[ENGINES.fr.md](ENGINES.fr.md#moteurs-fournis) présente les moteurs fournis avec Nibbler-NG : ce que contient chaque archive, le premier lancement, leurs mises à jour, une nouvelle version dans un autre dossier, leurs licences et leur provenance. Sous le capot :

* **Où.** Le dossier `engines` se trouve à côté de `nibbler-ng.exe` sous Windows, et à côté de `nibbler-ng` sous Linux (`/opt/nibbler-ng/engines` ou `~/.local/share/nibbler-ng/engines` avec `install.sh`). Son propre `engines.json` décrit les moteurs au format de l'`engines.json` du dossier de réglages, avec des chemins relatifs au dossier `engines` et un nom (`name`), affiché dans Moteur > Choisir moteur connu...
* **Fichiers manquants sous Windows.** L'`engines.json` du dossier `engines` liste sous `requires` les DLL dont Lc0 a besoin : `MSVCP140.dll`, `VCRUNTIME140.dll`, `VCRUNTIME140_1.dll` et `VCOMP140.DLL`. Avant de démarrer un moteur fourni, Nibbler-NG les cherche à côté du moteur, puis dans `%SystemRoot%\System32`. S'il en manque une, Nibbler-NG ne démarre pas ce moteur et indique les fichiers qui manquent à Windows : en bleu au démarrage, où il démarre le moteur suivant à la place, et dans une boîte quand vous choisissez ce moteur.
* **Homebrew sous macOS.** Nibbler-NG cherche Lc0, Stockfish et Fairy-Stockfish dans `/opt/homebrew/bin` (Apple Silicon), puis dans `/usr/local/bin` (Intel). L'`engines.json` de macOS marque Fairy-Stockfish de `"extra": true`, comme les moteurs en plus de Windows et Linux : Nibbler-NG ne le démarre pas de lui-même, et demande sa limite de nœuds la première fois qu'il est choisi.
* **Lc0 sous Linux.** Le `engines.json` de l'archive Linux nomme un moteur de plus, `lc0/lc0`, avec `"built": true` : aucune archive ne le contient, et Nibbler-NG le cherche dans le dossier de réglages, dans `~/.config/Nibbler-NG/lc0/lc0`, où `install_lc0.sh` le range (voir [Scripts d'installation](#scripts-dinstallation)). Il est listé dès qu'il s'y trouve, sous le nom `Lc0 0.32.1, built by install_lc0.sh`. Comme un moteur en plus, il n'est pas démarré de lui-même au premier lancement, et reçoit sa boîte de limite de nœuds la première fois qu'il est choisi. Il n'est pas dans le dossier `engines` du dossier de réglages, que Moteur > Installer les moteurs en plus... remplace en entier.

## Moteurs en plus

[ENGINES.fr.md](ENGINES.fr.md#moteurs-en-plus) présente les quatre moteurs en plus : pourquoi ces quatre, comment les installer, leurs réglages, ce dont ils ont besoin, leurs licences, leurs mises à jour et ce que nous en avons vu. Sous le capot :

* **Comment Nibbler-NG les trouve.** L'`engines.json` du dossier `engines`, fourni avec Nibbler-NG, nomme déjà les quatre, chacun avec `"extra": true`, et Nibbler-NG ne liste que les moteurs dont l'exécutable existe (voir [Moteurs fournis](#moteurs-fournis)). Il cherche un moteur en plus à deux endroits : le dossier `engines` de Nibbler-NG, où l'archive peut être extraite à la main, puis le dossier `engines` du dossier de réglages, où le menu le place. Un moteur présent aux deux endroits est listé une fois, depuis le dossier de Nibbler-NG. Sans l'archive, rien ne s'affiche. L'archive contient le seul dossier `engines`, avec un dossier par moteur et sans `engines.json`.
* **L'installation depuis le menu.** `release.sh` construit d'abord les archives de moteurs en plus, puis écrit le fichier `extra.json` dans le dossier `engines` de chaque Nibbler-NG : le nom, la taille et le SHA256 de l'archive de moteurs en plus de la même plateforme. Moteur > Installer les moteurs en plus... n'existe que là où ce fichier existe, donc ni sous macOS ni quand Nibbler-NG est lancé depuis ses sources. Sa boîte ne demande rien au réseau. Sur Download and install, le processus principal d'Electron demande `https://github.com/deuza/nibbler-ng/releases/download/v4.3.0/nibbler-ng-4.3.0-engines-linux.tar.gz` (pour la version 4.3.0 sous Linux), par le proxy du système s'il y en a un, sans aucun cookie, et écrit ce qui arrive dans le dossier `engines.download` du dossier de réglages. Il s'arrête s'il arrive plus que la taille attendue. Il compare ensuite la taille et le SHA256 du fichier à ceux d'`extra.json`, et supprime le fichier si l'un des deux diffère : rien n'en est extrait. Il extrait le fichier dans `engines.download`, y écrit `installed.json`, puis met le dossier extrait à la place du dossier `engines` du dossier de réglages, en le renommant : les moteurs qui s'y trouvent sont les anciens ou les nouveaux, jamais un mélange. `engines.download` est retiré quoi qu'il arrive, ou au démarrage suivant de Nibbler-NG s'il a été fermé entre-temps.
* **Mises à jour.** `installed.json` garde les noms des moteurs installés, versions comprises : la boîte du menu les compare à ceux du Nibbler-NG en service, et dit soit que les mêmes versions sont installées, soit que d'autres versions le sont et qu'installer les remplace.
* **Ce qu'il refuse.** Nibbler-NG extrait l'archive lui-même (`files/src/modules/unpack.js`), sans programme extérieur, et ne lit que ce que `release.sh` écrit : des fichiers ordinaires et des dossiers, à l'intérieur du dossier `engines`. Un lien, un nom qui sort de ce dossier, un fichier qui vient deux fois, une entrée chiffrée ou abîmée, ou tout autre format arrête l'installation, et rien n'est gardé. Il ne remplace jamais un dossier `engines` du dossier de réglages qu'il n'a pas fait lui-même : il vous demande de le déplacer. Et il n'installe pas tant que le moteur en service est l'un de ceux de ce dossier : choisissez d'abord un autre moteur.
* **Rien n'est lancé.** L'installation ne démarre aucun moteur. Un moteur installé démarre quand vous le choisissez, comme tout autre.
* **Une autre adresse.** La clé `extra_engines_url` de `config.json`, qu'aucun menu ne règle, donne l'adresse complète de l'archive, qui commence par `http://` ou `https://`, à la place de celle de la version : un miroir, ou un serveur à vous. Ce qui en vient est vérifié contre `extra.json` de la même façon : ce ne peut donc être que la même archive.
* **Échecs.** La boîte dit pourquoi : pas de réseau, une erreur HTTP (404 quand la version n'a pas ce fichier), un téléchargement coupé, un fichier qui n'est pas celui attendu. `Nothing was changed.` suit chacun d'eux. Fermer la boîte n'arrête pas un téléchargement : l'entrée du menu le montre de nouveau, et la barre d'état dit comment il a fini.

## Problèmes de mat

Le [README](README.fr.md#problèmes-de-mat) présente Jouer > Problèmes de mat. Sous le capot :

* **La base.** Les problèmes viennent de la [base de problèmes de Lichess](https://database.lichess.org/#puzzles), que Lichess publie sous licence Creative Commons CC0, en un seul fichier, `lichess_db_puzzle.csv.zst`, qu'il remplace de temps en temps : 6 217 718 problèmes dans le fichier du 1er décembre 2026, tirés de parties jouées sur Lichess. Chacun a des thèmes, et un mat a l'un des thèmes `mateIn1` à `mateIn5`, le dernier pour un mat en 5 ou plus : 1 976 774 problèmes de ce fichier, 917 785 mats en 1, 822 998 en 2, 200 354 en 3, 29 342 en 4 et 6 295 en 5 ou plus. Lichess dit que chaque coup de la solution est le seul bon, sauf pour un mat en 1, qui peut en avoir plusieurs, et que "Any move that checkmates should win the puzzle" (tout coup qui fait mat doit résoudre le problème).
* **Le paquet.** Chaque version de Nibbler-NG est livrée avec un paquet de ces problèmes, `nibbler-ng-<version>-mate-puzzles.tar.gz`, le même pour tous les systèmes : 71 475 255 octets pour le fichier du 1er décembre 2026, et 162 918 293 octets une fois extrait. Il contient un dossier `puzzles` : un fichier par niveau, `mate1.csv` à `mate5.csv`, et un `README.txt` qui nomme le fichier de Lichess dont ils viennent, son SHA256 et sa licence. Chaque fichier commence par la ligne `PuzzleId,FEN,Moves,Rating`, puis contient un problème par ligne, avec ces quatre colonnes de la base, dans son ordre. Comme dans la base, `FEN` est la position avant le coup de l'adversaire, le premier de `Moves`, en notation UCI, et les autres coups sont la solution : 2 coups en tout pour un mat en 1, 4 pour un mat en 2, et ainsi de suite, 10 ou plus pour un mat en 5 ou plus.
* **Son manifeste.** `files/src/mate_puzzles.json` donne la taille et le SHA256 du paquet, ainsi que l'adresse, le SHA256 et la date du fichier de Lichess dont il est tiré. Il fait partie des sources : chaque Nibbler-NG connaît donc le paquet de sa propre version, macOS compris, puisque `install_mac.sh` construit l'application à partir des sources du tag. Jouer > Problèmes de mat > Installer la base des problèmes... n'apparaît que là où ce fichier existe.
* **L'installation.** Sa boîte ne demande rien au réseau. Sur Download and install, le processus principal d'Electron demande `https://github.com/deuza/nibbler-ng/releases/download/v<version>/nibbler-ng-<version>-mate-puzzles.tar.gz`, avec la version du Nibbler-NG en service, par le proxy du système s'il y en a un, sans aucun cookie, écrit ce qui arrive dans le dossier `puzzles.download` du dossier de réglages, et s'arrête s'il arrive plus que la taille attendue. Il compare ensuite la taille et le SHA256 du fichier à ceux de `mate_puzzles.json`, et supprime le fichier si l'un des deux diffère : rien n'en est extrait. Il extrait le fichier lui-même, avec le même code et les mêmes refus que pour les moteurs en plus (voir [Moteurs en plus](#moteurs-en-plus)), vérifie que les cinq fichiers sont là, écrit `installed.json`, puis met le dossier extrait à la place du dossier `puzzles` du dossier de réglages, en le renommant : les problèmes qui s'y trouvent sont les anciens ou les nouveaux, jamais un mélange. `puzzles.download` est retiré quoi qu'il arrive, ou au démarrage suivant de Nibbler-NG s'il a été fermé entre-temps. Un dossier `puzzles` qu'il n'a pas fait, sans `installed.json`, n'est jamais remplacé : la boîte vous demande de le déplacer. Fermer la boîte n'arrête pas un téléchargement : l'entrée du menu la montre de nouveau, et la barre d'état dit comment il s'est terminé. La boîte dit pourquoi un téléchargement a échoué, suivi de `Nothing was changed.`.
* **Une autre adresse.** La clé `mate_puzzles_url` de `config.json`, qu'aucun menu ne règle, donne l'adresse complète du paquet, qui commence par `http://` ou `https://`, à la place de celle de la version. Ce qui en vient est vérifié contre `mate_puzzles.json` de la même façon : ce ne peut donc être que le même paquet.
* **Le tirage d'un problème.** Nouveau problème lit le fichier du niveau coché (`mate_puzzles_level` dans `config.json`), et ne le charge jamais en entier : il tire au hasard un octet parmi ceux des problèmes, et prend la ligne qui le contient, lue dans une fenêtre de 1 Ko. Un tirage prend le même temps quelle que soit la taille du fichier. Une ligne plus longue a un peu plus de chances d'être tirée qu'une plus courte : dans le fichier du 1er décembre 2026, les lignes d'un niveau diffèrent en longueur d'un facteur 1,9 au plus, et leurs chances aussi. Le niveau mystère tire d'abord l'un des cinq niveaux, chacun avec la même chance : un mat en 5 ou plus vient donc aussi souvent qu'un mat en 1, bien que la base en compte environ 146 fois moins. Une ligne illisible est tirée de nouveau, cinq tirages au plus.
* **La partie.** Le problème est joué sur un échiquier à partir de sa FEN : le coup de l'adversaire et les coups de la solution doivent être légaux, et le dernier doit faire mat, sinon un autre problème est tiré. La partie commence à cette FEN, avec le seul coup de l'adversaire, et le curseur après lui. L'échiquier est tourné pour que le camp qui a le trait soit en bas, comme le fait Affichage > Retourner l'échiquier. La solution est gardée à part, comme celle du problème du jour, et le même code juge vos coups : voir [Charger le problème du jour Lichess](#problème-du-jour), pour le jugement, les réponses jouées après 500 ms, le moteur et l'API en ligne qui attendent la fin, et la solution. Le problème à l'écran est soit un problème de mat, soit le problème du jour : charger l'un remplace l'autre.
* **Ses balises.** `Event` donne `Lichess puzzle`, puis l'identifiant du problème, son niveau et sa cote, par exemple `Lichess puzzle 00sHx, mate in 2 (1760)`, `Site` sa page sur Lichess (`https://lichess.org/training/<id>`), `Date` le jour où vous le chargez, et `FEN` et `SetUp` la position de départ. Le niveau mystère donne `mate in ?` et aucune cote jusqu'à la fin. À la fin, le niveau mystère et le niveau de 5 ou plus donnent la longueur du mat, dans `Event` et dans la barre d'état. Il n'y a ni `White` ni `Black` : le paquet ne contient pas les joueurs.
* **Le lien.** Jouer > Problèmes de mat > Voir le problème sur Lichess ouvre `https://lichess.org/training/<id>` dans votre navigateur, depuis le processus principal d'Electron, comme les autres liens de Nibbler-NG. Il est grisé pendant qu'un problème est en cours, et activé une fois celui-ci terminé, résolu ou sa solution affichée, pour un problème de mat comme pour le problème du jour, jusqu'au problème suivant.
* **Rien n'est gardé.** Ni historique, ni score, ni statistiques : l'état du problème n'est gardé qu'en mémoire, comme pour le problème du jour. Seul le niveau coché est enregistré, dans `config.json`.
* **Messages.** Dans une boîte titrée "Alert", en anglais dans toutes les langues : `Load a puzzle first: Play > Mate puzzles > New puzzle.` quand Afficher la solution ne trouve aucun problème à l'écran, `The mate puzzles could not be read (<error>). Install them again: Play > Mate puzzles > Install the puzzle database...` quand un fichier manque ou ne peut pas être lu, et `No mate puzzle could be read. Install them again: Play > Mate puzzles > Install the puzzle database...` après cinq lignes tirées illisibles.
* **Le paquet dans `release.sh`.** `release.sh` construit le paquet à partir du fichier de Lichess, qu'il ne télécharge jamais : le mainteneur le dépose dans `files/scripts/puzzles_zipped`, et `release.sh` le vérifie contre le SHA256 de `mate_puzzles.json`. Il le décompresse avec `zstd`, et garde avec `awk` les lignes qui ont exactement l'un des thèmes `mateIn1` à `mateIn5`, un identifiant, une FEN, des coups en notation UCI au nombre que demande le niveau, et une cote. Sept problèmes du fichier du 1er décembre 2026 ont le thème `mate` sans aucun `mateIn` : ils sont laissés de côté. Les fichiers gardent l'ordre du fichier de Lichess, et la date du paquet est celle du fichier de Lichess, pas celle du commit : le paquet ne dépend que du fichier de Lichess, sa taille et son SHA256 peuvent donc être écrits dans `mate_puzzles.json` avant le commit de la version. `release.sh` s'arrête si le paquet qu'il construit n'est pas celui qui y est décrit, et donne les deux valeurs à écrire quand le fichier de Lichess est nouveau. Avec le même fichier, `mawk` et GNU `awk` donnent le même paquet, octet pour octet.
* **Une nouvelle base.** Lichess ne sert que la dernière version de son fichier. Pour une version avec des problèmes plus récents : téléchargez ce fichier dans `files/scripts/puzzles_zipped`, écrivez son SHA256 et sa date dans `mate_puzzles.json`, lancez `release.sh`, qui s'arrête et donne la taille et le SHA256 du nouveau paquet, écrivez-les dans `mate_puzzles.json`, faites le commit, et relancez `release.sh`. Gardez le fichier : une fois que Lichess l'a remplacé, c'est le seul moyen de reconstruire le paquet de cette version.

## Analyse de votre partie par IA

Jouer > Analyse de votre partie par IA... fait un prompt de la partie à l'écran et le copie dans le presse-papiers. Le code est dans `files/src/renderer/77_ai_analysis.js` (les chiffres et le texte) et dans `95_hub.js` (la boîte, l'évaluation, Lichess), et le texte du prompt dans `files/src/prompts/ai_analysis.txt`. Nibbler-NG n'envoie le prompt nulle part.

* **La partie.** La ligne principale de l'arbre, depuis le début. Elle doit partir de la position initiale habituelle, et être finie : un mat ou une nulle sur l'échiquier (pat, matériel insuffisant, règle des 50 coups, triple répétition), ou une balise `Result` à `1-0`, `0-1` ou `1/2-1/2`, que donne un abandon (Jouer > Abandonner) ou un PGN. Sinon une alerte dit pourquoi, et aucune boîte ne s'ouvre.
* **Le gabarit.** Du texte brut en anglais, les consignes pour l'IA. `{{NAME}}` est remplacé par une valeur, et une ligne qui commence par `#!` est une directive, jamais copiée : `if NAME`, `if not NAME`, `else` et `end` gardent ou retirent un passage, `note` est un commentaire. Ce sont les marques des gabarits d'[ianalyze-web](https://github.com/deuza/ianalyze-web). Une ligne de plus de 79 caractères une fois remplie est coupée, sauf dans les blocs de code. Modifier le fichier modifie le prompt, sans toucher au code.
* **Les évaluations.** Pour chaque position de la ligne principale, celle que Fichier > Sauvegarder cette partie... écrirait en `[%eval]` (voir [Évaluations dans le PGN](#évaluations-dans-le-pgn)) : la première ligne du moteur, ou le `[%eval]` lu dans un PGN tant que le moteur n'a pas cherché la position depuis. Une position qui n'en a pas reçoit un tiret dans le tableau, et le prompt dit à l'IA que les chiffres sont partiels. Le moteur ne juge un coup, faible ou non, que si la position d'avant et celle d'après en ont toutes deux une : tout autre coup est marqué `not judged` dans le tableau, et le prompt dit à l'IA que le moteur n'en dit rien.
* **Coups faibles.** Pour chaque coup, le score attendu du camp qui l'a joué, de 0 à 100, avant le coup et après, par la formule du graphique : 100 / (1 + 10^(-pions / 4)), un mat comptant 100 ou 0. Une perte de 7 points ou plus fait une imprécision (inaccuracy), 14 une erreur (mistake), 25 une gaffe (blunder) : à peu près un demi-pion, un pion et deux pions près de l'égalité. Le premier coup de la ligne du moteur n'est jamais un coup faible. La perte s'écrit en pions, ou comme un mat manqué ou permis. La meilleure ligne est celle du moteur depuis la position d'avant le coup, longue de 5 demi-coups, ou de 6 si le cinquième est une prise, suivie de la FEN de cette position. Quand le moteur n'a pas jugé tous vos coups, le prompt en donne le compte, par exemple `The engine judged 3 of the 8 moves of the player`, nomme les coups faibles parmi ceux-là, et dit à l'IA que les autres peuvent cacher des erreurs : elle ne doit pas écrire que vous n'avez fait aucune erreur, et ce qu'elle trouve elle-même dans un coup non jugé est son avis, jamais celui du moteur. La dernière boîte donne le compte en jaune, `Your moves judged by the engine: 3 of 8.`, ou `Moves judged by the engine` avec la couleur Neither, puis, sauf si le moteur vient d'évaluer toute la partie, `To have them all judged, answer Yes to "Evaluate the whole game first".` Une partie tout juste jouée contre le moteur est le cas courant : le moteur n'a cherché qu'à son propre tour, et aucun coup n'a donc d'évaluation des deux côtés.
* **Puni ou non.** Un coup faible dont la réponse est aussi un coup faible est marqué "not punished", sinon "punished".
* **Faits.** Le premier roque de chaque camp, le coup après lequel il ne reste aucune dame, le coup après lequel les pièces (cavaliers et fous 3, tours 5, dames 9, les deux camps ensemble) valent 26 ou moins, et, quand un camp a gagné, le coup à partir duquel son évaluation est restée à 2 pions ou plus, ou à un mat, jusqu'à la fin. Une victoire alors que le gagnant n'avait pas un pion d'avance dans la dernière position évaluée, ou une nulle alors qu'un camp avait 3 pions d'avance, est signalée comme décidée hors de l'échiquier.
* **Le livre.** Avec un livre d'ouverture chargé (menu Jouer), chaque coup du début de la partie que le livre connaît est marqué `book`, et le premier qu'il ne connaît pas `out of book`, avec les trois coups qu'il préférerait là.
* **Les joueurs.** Après une partie de Jouer > Jouer contre un moteur... (la dernière, jusqu'à ce qu'une autre partie soit ouverte), la boîte connaît votre couleur, celle que Jouer > Jouer cette couleur vous a laissée si vous l'avez lancé pendant cette partie, et le prompt nomme le moteur par son `id name` UCI, avec sa force : un Elo (`UCI_Elo`) ou un réseau Maia. Sinon le nom enregistré est cherché dans les balises `White` et `Black`.
* **L'évaluation de toute la partie.** Avec Yes, l'échiquier revient au début, et le moteur travaille comme avec Analyse > Auto-évaluer la ligne, avec la limite de la boîte à la place de Moteur > Limite - auto-éval / jeu : `go nodes`, ou `go movetime` avec les secondes en millisecondes. Un moteur qui n'est pas de la famille de Lc0 reçoit d'abord `setoption name MultiPV value 1`, puis, à la fin, le MultiPV d'`engines.json`, ou la valeur par défaut du moteur, que l'évaluation soit allée au bout ou ait été arrêtée. Un moteur de la famille de Lc0 est refusé, avec `Lc0 is too slow for this. Load Stockfish (Engine > Choose known engine...), or answer No.` : il garde ses nombreuses lignes, et sans carte graphique il met des minutes par position à la limite par défaut. Une position finie (mat, nulle) n'est pas cherchée. Tout ce qui arrête Analyse > Auto-évaluer la ligne (Analyse > Arrêter, un déplacement dans la partie, une autre partie) met fin à l'évaluation, et un coup joué sur l'échiquier aussi, qu'Auto-évaluer la ligne seul suit dans sa variante : le moteur s'arrête, la barre d'état affiche `AI analysis stopped: no prompt was copied.`, et rien n'est copié. Le coup reste joué. Le prompt est fait quand la dernière position est atteinte.
* **Le nom de l'ouverture.** Avec un jeton d'API Lichess, et si les balises de la partie n'ont pas d'`Opening`, la base des maîtres de l'explorateur d'ouvertures de Lichess est interrogée, avec le jeton, sur la position après chaque coup tour à tour (`https://explorer.lichess.org/masters?topGames=0&fen=...`), une requête par seconde, 40 au plus, jusqu'à une position dont elle n'a aucune partie. Le champ `opening` de la dernière réponse qui en a un donne le nom et son code ECO. Cela se fait pendant l'évaluation, et le prompt l'attend. Si une requête échoue (Lichess injoignable, une erreur HTTP), les requêtes s'arrêtent là : le nom trouvé jusque-là est gardé, et la dernière boîte ajoute `The name may be incomplete:` et l'erreur, en jaune, ou `The opening was not named:` et l'erreur quand aucun nom n'a été trouvé. Pendant ce temps, les commandes Lichess attendent, car Lichess demande une requête à la fois.
* **Le nom de votre compte.** Avec un jeton et aucun nom enregistré, la boîte demande à `https://lichess.org/api/account` le nom de votre compte, et le met dans le champ si le champ est encore vide.
* **Ce que reçoit l'IA.** La partie en PGN, ligne principale seule, sans commentaires ni variantes, avec les balises Event, Site, Date, Round, White, Black, Result, WhiteElo, BlackElo, TimeControl, Termination, ECO et Opening que la partie a, et PlyCount. White et Black reçoivent votre nom et le moteur quand les balises n'ont pas de nom. Puis votre nom, votre Elo et votre question si vous les avez tapés, le moteur et sa limite, et le tableau des chiffres. Jamais le jeton, et rien de vos réglages.

## Livre d'ouverture fourni

Le [README](README.fr.md#livre-douverture-fourni) présente le livre d'ouverture fourni avec Nibbler-NG, et la boîte qui le propose au premier lancement. Les détails :

* **Où.** `books/gnuchess/book.bin`, dans le dossier de l'application : `resources/app`, à côté de `nibbler-ng.exe` sous Windows et à côté de `nibbler-ng` sous Linux (`/opt/nibbler-ng/resources/app` ou `~/.local/share/nibbler-ng/resources/app` avec `install.sh`), et `Nibbler-NG.app/Contents/Resources/app` sous macOS. Dans ce dépôt, `files/src/books/gnuchess/` contient aussi un `README.md` sur sa provenance.
* **Premier lancement.** Nibbler-NG propose le livre quand, à son démarrage, il ne trouve pas de `config.json` dans le dossier de réglages et trouve `book.bin`. La boîte vient après celles des limites de nœuds des moteurs fournis. Si vous fermez l'une de celles-ci avec Échap, la boîte du livre ne s'affiche pas non plus. Use this book charge le livre, coche Jouer > Recharger la bibliothèque au démarrage et écrit `config.json` aussitôt.
* **Réglages.** Le dernier livre chargé est retenu dans `config.json` sous `book_type` et `book_path` : `polyglot` ou `pgn` avec le chemin du fichier, ou `bundled` avec un chemin vide pour le livre fourni. Au démarrage, avec Jouer > Recharger la bibliothèque au démarrage, `bundled` charge le `book.bin` de l'installation en cours. Si ce fichier manque, Nibbler-NG l'indique en rouge, comme pour un livre déplacé, et cesse de le chercher. Chaque chargement écrit `Loaded Polyglot book: <chemin>` dans Dev > Afficher journal erreurs, et chaque déchargement `Unloaded Polyglot book: <chemin>`, avec `Book unloaded` dans la ligne d'état (`PGN` à la place de `Polyglot` pour un livre PGN).
* **Contenu.** La source du livre compte 145 716 parties de maîtres, de 1792 à 2000, l'essentiel entre 1980 et 1995 : sa théorie s'arrête au milieu des années 1990. Mesuré avec Stockfish 19, à 1,5 million de nœuds par position, sur 600 parties tirées comme Nibbler-NG le fait en auto-jeu (coups tirés selon leurs poids, des deux côtés, jusqu'à 10 coups) : 75 % des positions où le livre s'arrête sont à moins d'un demi-pion, 95 % à moins d'un pion, et aucune au-delà de 2,13 pions. Une ligne du livre dure 17,5 demi-coups en moyenne, et atteint la limite de 10 coups dans 52 % des parties.
* **Taille.** Le livre ajoute 1,8 Mo aux archives compressées, et 2,9 Mo une fois décompressées.
* **Licence.** Domaine public. Le fichier `copyright` du paquet Debian l'indique : "This opening book is in the public domain." Stuart Cracraft et Simon Waters l'ont rassemblé et nettoyé, à partir de "FREE game collections" du serveur d'échecs de l'université de Pittsburgh, qui, selon les mots de Stuart Cracraft, "are NOT copyrighted and are PUBLIC".
* **Provenance.** Le fichier est le `book.bin` du paquet `gnuchess-book` de Debian et d'Ubuntu, inchangé : ses versions 1.02-2.1 et 1.02-2.2 contiennent le même fichier. Le paquet le compile avec `gnuchess --addbook` à partir de `book_1.02.pgn.gz`, que le projet GNU publie avec sa signature sur <https://ftp.gnu.org/gnu/chess/>. GNU Chess ne retient que les parties dont il connaît l'un des joueurs, d'après sa liste de grands maîtres.
* **Somme de contrôle.** 2 885 728 octets, SHA256 `4b59fd532267a3508f63780c40fd9b91ff13f7f75654abb5c934885ae36ea6a0`. Pour la comparer à celle du paquet, sous Debian ou Ubuntu :

```sh
apt-get download gnuchess-book
dpkg-deb --fsys-tarfile gnuchess-book_*.deb | tar -xO ./usr/share/games/gnuchess/book.bin | sha256sum
```

## Scripts d'installation

* **Où les trouver.** `install.sh` et `install_mac.sh` sont joints à chaque version, tels qu'ils sont dans ce dépôt à son tag, et son `SHA256SUMS` les liste, pour que la signature du mainteneur les couvre aussi (voir [Vérifier une version](#vérifier-une-version)). L'adresse `https://github.com/deuza/nibbler-ng/releases/latest/download/` suivie du nom d'un script donne toujours le script de la dernière version, celui que le README fait télécharger par `curl -fLO`. Aucun clone de ce dépôt n'est nécessaire, ni git, que macOS n'a qu'avec Xcode ou ses Command Line Tools. Depuis un clone, `bash files/scripts/install.sh` et `bash files/scripts/install_mac.sh` fonctionnent de la même façon : aucun des deux n'utilise les autres fichiers du clone. `install_lc0.sh` n'est pas joint aux versions, car il lit `engines.lock`, à côté de lui dans `files/scripts` (voir [Lc0 et Maia sous Linux](ENGINES.fr.md#lc0-et-maia-sous-linux) dans ENGINES.fr.md).
* **`install.sh`** (Linux) demande d'abord où installer Nibbler-NG. Pour tous les utilisateurs, le choix de la touche Entrée : dans `/opt/nibbler-ng`, avec la commande `/usr/local/bin/nibbler-ng`, et l'entrée de menu et les icônes dans `/usr/local/share`. Pour vous seulement : dans `~/.local/share/nibbler-ng`, avec la commande `~/.local/bin/nibbler-ng`, et l'entrée de menu et les icônes dans `~/.local/share` (`$XDG_DATA_HOME` prend la place de `~/.local/share` dans les deux dossiers, quand il contient un chemin absolu, comme le dit la spécification XDG Base Directory). Avant tout téléchargement, il demande avant de remplacer une installation antérieure, et refuse de remplacer un dossier qui n'est pas une installation de Nibbler-NG. Seule une installation pour tous les utilisateurs a besoin de `sudo`, que le script demande aussitôt, et cette installation appartient à root, comme les fichiers d'un paquet. Le script télécharge ensuite la dernière version, vérifie l'archive contre la liste `SHA256SUMS` de cette version, et l'installe. Il a besoin de `curl` et de `sha256sum`, travaille dans un dossier temporaire, et supprime ce dossier à la fin, même après une erreur, un refus ou un Ctrl-C. Une installation de l'autre sorte reste telle quelle, et le script le signale. Une installation de Nibbler dans `/opt/nibbler` reste elle aussi telle quelle. Il ne vérifie pas la signature OpenPGP de cette liste : voir [Vérifier une version](#vérifier-une-version). L'entrée de menu lance Nibbler-NG par son chemin complet, avec `--no-sandbox`, une option de Chromium qui désactive le bac à sable du moteur de navigateur. Quand les deux installations existent, votre menu montre celle qui est pour vous seulement : les deux entrées de menu s'appellent `nibbler-ng.desktop`, et celle de votre dossier personnel passe en premier. La commande `nibbler-ng` marche dès que son dossier est dans votre `PATH`. Le `~/.profile` que Debian donne à un nouveau compte ajoute `~/.local/bin` à la connexion quand ce dossier existe : après une première installation pour vous seulement, la commande marche donc à partir de votre prochaine connexion.
* **`install_mac.sh`** (macOS) construit `Nibbler-NG.app` sur votre Mac à partir des sources de la version et de l'Electron officiel, dont il vérifie l'archive contre la liste des sommes de contrôle d'Electron. Il demande d'abord où la ranger. Pour tous les utilisateurs du Mac, le choix de la touche Entrée : dans `/Applications/Nibbler-NG`, avec `sudo`, qui demande le mot de passe d'un administrateur, et l'application appartient alors à root, comme les applications installées par un administrateur. Pour vous seulement : dans `~/Applications/Nibbler-NG`, sans `sudo`. Avant tout téléchargement, il demande avant de remplacer un `Nibbler-NG.app` antérieur, et refuse d'en remplacer un qui n'est pas Nibbler-NG, ou d'utiliser un dossier `Nibbler-NG` qui ne contient aucun `Nibbler-NG.app`. Il travaille dans un dossier à lui, que `mktemp` crée dans le dossier temporaire de votre compte (ou dans `/tmp` quand `TMPDIR` n'est pas défini), au nom impossible à deviner, pour qu'aucun autre compte du Mac ne puisse y poser un dossier avant lui, ni modifier ce qu'il construit. Il prend l'Electron de votre processeur (arm64 ou x64, d'après `uname -m`), télécharge le zip du tag de la version depuis ce dépôt, et donne à l'application l'identifiant `com.deuza.nibbler-ng`. À côté de `Nibbler-NG.app`, le dossier contient `Nibbler-NG on GitHub.webloc`, un lien que le Finder ouvre dans votre navigateur, sur la page de ce dépôt. Jusqu'à la version 4.1.0, le script rangeait `Nibbler-NG.app` directement dans `~/Applications` : une installation pour vous seulement supprime cette copie une fois la nouvelle en place. Une installation de l'autre sorte reste telle quelle, et le script le signale. Une fois l'application en place, le script supprime son dossier de travail, comme après une erreur, un refus ou Ctrl-C, et montre l'application dans le Finder, quand le Finder est joignable.
* **`install_lc0.sh`** (Linux) compile Lc0 sur votre ordinateur, pour votre compte. Le projet Lc0 ne publie aucune version pour Linux ("Use your package manager or build from source for latest", dit sa [page de téléchargement](https://lczero.org/play/download/)), Debian 13 n'en a pas de paquet, et un Lc0 compilé l'est pour le processeur qui le compile (`-march=native`) : il ne peut donc pas passer d'un ordinateur à un autre, et c'est pourquoi aucun Lc0 n'est fourni dans l'archive Linux. Avant tout téléchargement, le script vérifie ce qu'il lui faut : `git`, `g++`, `meson`, `ninja`, `python3`, `curl`, `sha256sum`, et les bibliothèques OpenBLAS et zlib avec leurs en-têtes. Il n'installe rien et n'appelle jamais `sudo` : il nomme ce qui manque, et la commande pour root sous Debian ou Ubuntu, `apt install git g++ meson ninja-build libopenblas-dev zlib1g-dev curl`. Il télécharge ensuite l'archive Windows officielle de Lc0 0.32.1, la vérifie contre son SHA256 dans `engines.lock`, et en prend le réseau, 791556. Il récupère les sources de Lc0 par les deux commits que nomme `engines.lock`, ceux du Lc0 de l'archive Windows, et les compile avec le backend BLAS de Lc0, sur OpenBLAS. Meson télécharge abseil-cpp et Eigen pour la compilation, et les vérifie contre les sommes que donnent les sources de Lc0. Le script réunit ensuite Lc0, sa licence (`COPYING`) et le réseau dans un dossier, demande un coup à ce Lc0, et alors seulement en fait le dossier `lc0` du dossier de réglages, à la place d'un Lc0 antérieur (`$XDG_CONFIG_HOME` prend la place de `~/.config` quand il contient un chemin absolu). Il demande avant de remplacer un Lc0 qu'il a déjà compilé, refuse un dossier `lc0` qui ne contient aucun Lc0, et refuse de tourner en root. Il travaille dans un dossier temporaire, qui atteint environ 150 Mo, et supprime ce dossier à la fin, même après une erreur, un refus ou un Ctrl-C. Sur une Debian 13 qui n'avait rien d'autre que ces paquets, le tout a pris moins de deux minutes sur quatre cœurs. Le Lc0 compilé a besoin de la bibliothèque OpenBLAS pour tourner : gardez le paquet `libopenblas0` si vous retirez les autres. Lc0 prend le réseau le plus récent de son dossier : pour lui en donner un autre, utilisez Moteur > Poids > Fichier poids Lc0... (voir [Réseaux et versions de Lc0](ENGINES.fr.md#réseaux-et-versions-de-lc0) dans ENGINES.fr.md).
* **En root.** Lancez les scripts depuis votre compte : `install.sh` et `install_mac.sh` n'utilisent `sudo` que pour une installation pour tous les utilisateurs, et lancés en root, ils installent sans lui. `install_lc0.sh` refuse de tourner en root. Ne lancez pas Nibbler-NG en root : Electron refuse de le démarrer en root sans `--no-sandbox` (`Running as root without --no-sandbox is not supported`), et cette option désactive le bac à sable de Chromium. L'entrée de menu d'`install.sh` passe cette option, la commande `nibbler-ng` ne la passe pas.
* **Supprimer Nibbler-NG.** Après une installation pour tous les utilisateurs par `install.sh`, lancez `sudo rm -r /opt/nibbler-ng /usr/local/bin/nibbler-ng /usr/local/share/applications/nibbler-ng.desktop /usr/local/share/icons/hicolor/512x512/apps/nibbler-ng.png /usr/local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`. Après une installation pour vous seulement, lancez `rm -r ~/.local/share/nibbler-ng ~/.local/bin/nibbler-ng ~/.local/share/applications/nibbler-ng.desktop ~/.local/share/icons/hicolor/512x512/apps/nibbler-ng.png ~/.local/share/icons/hicolor/scalable/apps/nibbler-ng.svg`. Sous macOS, mettez le dossier `Nibbler-NG` de `/Applications` ou de `~/Applications` à la corbeille. Les réglages de chaque compte restent dans son dossier de réglages (voir [Fichiers de réglages](#fichiers-de-réglages)), avec les moteurs en plus et les problèmes de mat installés depuis les menus, et le Lc0 compilé par `install_lc0.sh`. Le README donne toute la procédure, Windows compris : [Désinstaller Nibbler-NG](README.fr.md#désinstaller-nibbler-ng).

## Raccourcis sous Windows

L'archive Windows n'installe rien : Nibbler-NG tourne depuis le dossier où il a été extrait, et ne figure pas dans la liste des applications installées de Windows. Deux choses aident à le retrouver :

* **Le lien de l'archive.** À côté de `nibbler-ng.exe`, `Nibbler-NG on GitHub.url` est un raccourci Internet, un fichier texte que Windows ouvre dans le navigateur par défaut, sur la page de ce dépôt. `builder.py` l'écrit dans la version Windows seulement, comme `install_mac.sh` range `Nibbler-NG on GitHub.webloc` à côté de l'application sous macOS.
* **Les raccourcis.** Quand vous les demandez, Nibbler-NG écrit, pour votre compte seulement et sans droits d'administrateur, `Nibbler-NG.lnk` dans `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Nibbler-NG`, le dossier du menu Démarrer de votre compte, avec une copie de `Nibbler-NG on GitHub.url`, et `Nibbler-NG.lnk` sur votre bureau (le dossier `desktop` que donne Electron, `app.getPath("desktop")`). Ils lancent `nibbler-ng.exe` depuis son dossier, avec son icône, celle d'Electron. Ils sont hors du dossier de réglages de Nibbler-NG (voir [Fichiers de réglages](#fichiers-de-réglages)), et rien n'est envoyé sur le réseau pour les créer.
* **Quand Nibbler-NG pose la question.** Une fois : au premier lancement, après la boîte du livre d'ouverture, et pour une installation qui a déjà ses réglages, à son prochain démarrage. La boîte propose Add the shortcuts ou No shortcuts. Sa réponse va dans `config.json` (`windows_shortcuts` : `"yes"` ou `"no"`) dès qu'elle s'affiche : la fermer par Échap vaut un non, et Nibbler-NG ne repose plus la question. Si une boîte du premier lancement est fermée par Échap, la question attend le démarrage suivant. Fichier > Ajouter au menu Démarrer et au bureau crée les raccourcis à tout moment, écrit ceux qui manquent, remplace ceux qui existent, et fait de la réponse un oui.
* **Une autre copie.** Les raccourcis ouvrent la copie qui les a créés, et une nouvelle version s'extrait dans un dossier à elle (`nibbler-ng-X.Y.Z-windows`). Tant que la réponse est oui, Nibbler-NG lit donc à chaque démarrage la cible de ses deux raccourcis. Si l'un d'eux ouvre une autre copie, une boîte montre les deux : Open this copy fait ouvrir la copie lancée aux raccourcis qui existent (un raccourci que vous avez supprimé n'est pas recréé), Leave them as they are fait de la réponse un non. Les chemins sont comparés sans tenir compte des majuscules, comme le sont les chemins de Windows, et deux chemins qui diffèrent sont comparés de nouveau par les chemins finaux que Windows donne des deux fichiers : une copie atteinte par un lecteur réseau, un lecteur créé par `subst` ou une jonction n'est pas prise pour une autre.
* **Un raccourci qui ne peut pas être écrit** est nommé dans un message, et les autres sont écrits quand même.
* **Les retirer.** Supprimez `Nibbler-NG` du bureau et le dossier `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Nibbler-NG`. Pour retirer tout Nibbler-NG : [Désinstaller Nibbler-NG](README.fr.md#désinstaller-nibbler-ng).

## Vérifier une version

Ne faites pas confiance, vérifiez. Chaque version est accompagnée de `SHA256SUMS`, la liste des sommes de contrôle de ses archives et de ses deux scripts d'installation, et de `SHA256SUMS.asc`, la signature de cette liste par la clé OpenPGP du mainteneur :

```text
root@deuza.net
F04C 74F3 6625 0DE2 A309  1E46 A91A D62A 5CB8 9279
```

C'est aussi la clé qui signe les tags de ce dépôt et ses commits depuis la version 3.0.0. Elle est publiée dans le Web Key Directory de [deuza.net](https://deuza.net) et sur [keys.openpgp.org](https://keys.openpgp.org). Dans le dossier où vous avez téléchargé les fichiers de la version :

```bash
gpg --auto-key-locate clear,wkd,nodefault --locate-external-keys root@deuza.net
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c --ignore-missing SHA256SUMS
```

`gpg --verify` doit annoncer une signature valide de `root@deuza.net`, faite par la clé dont l'empreinte figure ci-dessus, et `sha256sum` doit afficher `OK` pour chaque fichier que vous avez téléchargé. Sous Windows, `Get-FileHash nibbler-ng-4.3.0-windows.zip -Algorithm SHA256` dans PowerShell donne la somme à comparer avec la ligne de `SHA256SUMS`, et Gpg4win fournit `gpg`. Sous macOS, `shasum -a 256` prend la place de `sha256sum` : `grep ' install_mac.sh$' SHA256SUMS | shasum -a 256 -c -` vérifie le script, et Homebrew fournit `gpg` (`brew install gnupg`).

gpg peut ajouter un avertissement indiquant que la clé "n'est pas certifiée par une signature de confiance". Il ne concerne pas la signature, qui est valide : il signifie que rien, sur votre machine, n'atteste encore que cette clé appartient bien au mainteneur, puisque n'importe qui peut créer une clé à n'importe quel nom. C'est à cela que sert l'empreinte. Comparez celle qu'affiche gpg avec celle donnée ci-dessus, qui figure aussi dans les notes de la version. Si elles concordent et que vous avez vous-même une clé OpenPGP, vous pouvez certifier cette clé sur votre seule machine, et l'avertissement disparaît :

```bash
gpg --lsign-key F04C74F366250DE2A3091E46A91AD62A5CB89279
```

Sans clé personnelle, l'avertissement reste affiché. Une fois l'empreinte vérifiée, vous pouvez l'ignorer.

## Construire votre propre version

Vous n'êtes pas non plus obligé de croire les archives sur parole : vous pouvez les construire vous-même, à partir du tag signé, et comparer.

### 1. Les outils

Les archives sont construites par le script `files/scripts/release.sh`.

Le script a besoin de `git`, `curl`, `sha256sum`, `python3`, `zip`, de GNU `tar`, de `gzip` et de `zstd` (pour le paquet des problèmes de mat), ainsi que de `find`, `sort`, `touch` (GNU coreutils, pour `touch -d @SECONDS`), `chmod`, `awk` et `sed`. Il est écrit pour un shell POSIX et a été testé sous Debian.

Sous Debian ou Ubuntu, en root, cette commande installe ceux qui manquent, ainsi que `gpg`, dont se sert `git verify-tag` à l'étape 2. Les autres sont fournis avec toute installation :

```bash
apt install git curl gnupg python3 zip zstd
```

### 2. Les sources

```bash
git clone https://github.com/deuza/nibbler-ng.git
cd nibbler-ng
git verify-tag v4.3.0
git checkout v4.3.0
```

`git verify-tag` vérifie la signature du tag avec les clés de votre trousseau gpg : la clé du mainteneur doit donc y figurer d'abord. Si gpg répond `No public key` (ou son équivalent dans la langue du système), récupérez la clé avec la première commande de "Vérifier une version", ou depuis un serveur de clés :

```bash
gpg --keyserver hkps://keys.openpgp.org --recv-keys F04C74F366250DE2A3091E46A91AD62A5CB89279
```

Relancez ensuite `git verify-tag v4.3.0`. Il doit annoncer une signature valide de `root@deuza.net`. S'il affiche une ligne d'empreinte de la clé primaire (`Primary key fingerprint` avec gpg en anglais), cette empreinte doit être celle donnée plus haut. Comme `gpg --verify`, il affiche aussi l'avertissement sur la certification, pour la même raison.

### 3. Les moteurs

Si la version fournit des moteurs, c'est-à-dire si son `files/scripts/engines.lock` en décrit, déposez leurs archives officielles dans `files/scripts/engines_zipped` avant de lancer `release.sh`, qui les vérifie mais ne les télécharge jamais. Il en va de même pour les moteurs en plus, dont certains sont publiés sous la forme d'un simple exécutable. Depuis la racine du clone :

```bash
mkdir -p files/scripts/engines_zipped
awk '$1 == "archive" || $1 == "file" { print $5 }' files/scripts/engines.lock |
	(cd files/scripts/engines_zipped && xargs -n 1 curl -fLO)
```

### 4. Le fichier de Lichess

Il en va de même pour le fichier de Lichess dont est tiré le paquet des problèmes de mat, que nomme `files/src/mate_puzzles.json` (voir [Problèmes de mat](#problèmes-de-mat)) :

```bash
mkdir -p files/scripts/puzzles_zipped
curl -fL -o files/scripts/puzzles_zipped/lichess_db_puzzle.csv.zst https://database.lichess.org/lichess_db_puzzle.csv.zst
```

Lichess ne sert que la dernière version de ce fichier. Une fois qu'il a remplacé celui de la version, `release.sh` refuse le nouveau, dont le SHA256 diffère : `SKIP_MATE_PUZZLES=1 sh files/scripts/release.sh` construit alors les autres fichiers, qui sont les mêmes, sans le paquet des problèmes de mat.

Pour une version avec des problèmes plus récents, voyez "Une nouvelle base" dans [Problèmes de mat](#problèmes-de-mat).

### 5. La construction

Depuis la racine du clone :

```bash
sh files/scripts/release.sh
```

`files/scripts/release.sh` ensuite :

* Télécharge les archives officielles d'Electron indiquées dans `files/scripts/builder.py`, et les vérifie contre la liste des sommes de contrôle d'Electron.
* Refuse de construire si `files/src`, `files/res`, `files/engines`, `files/scripts/engines.lock`, `files/scripts/install.sh`, `files/scripts/install_mac.sh`, `files/misc/screenshots` ou les fichiers de la racine que les archives contiennent (voir plus bas) diffèrent en quoi que ce soit du commit.
* Vérifie les fichiers des moteurs, moteurs en plus compris, contre les SHA256 de `files/scripts/engines.lock`, et s'arrête si l'un manque ou diffère. Pour un fichier manquant, il donne son adresse officielle.
* Vérifie le fichier de Lichess contre le SHA256 de `files/src/mate_puzzles.json`, et s'arrête s'il manque ou diffère, sauf avec `SKIP_MATE_PUZZLES=1`.
* Lance `builder.py`, range les moteurs dans le dossier `engines` de chaque version construite, avec les sources de Lc0 récupérées par git au commit indiqué dans `engines.lock`, fait de même pour les moteurs en plus dans un dossier `engines` à part, crée les deux archives de moteurs en plus, écrit le nom, la taille et le SHA256 de chacune dans l'`engines/extra.json` du Nibbler-NG de la même plateforme, puis crée les deux archives de Nibbler-NG dans `files/scripts/dist`, avec toutes les dates fixées à celle du commit (ou à `SOURCE_DATE_EPOCH` si vous la définissez : ne la définissez pas pour obtenir les archives publiées) et des droits, un ordre des fichiers et des propriétaires normalisés.
* Construit le paquet des problèmes de mat à partir du fichier de Lichess, daté par ce fichier, le vérifie contre `mate_puzzles.json` (voir [Problèmes de mat](#problèmes-de-mat)), copie `install.sh` et `install_mac.sh` dans `files/scripts/dist`, tels qu'ils sont dans le commit, puis écrit le `SHA256SUMS` des sept fichiers, ou des six autres avec `SKIP_MATE_PUZZLES=1`.

En haut de chaque archive de Nibbler-NG, à côté de l'exécutable, `builder.py` place la licence de Nibbler-NG, `LICENSE.md` (GPL v3), et sa documentation : `README.md`, `ENGINES.md`, `TECHNICAL.md`, leurs versions françaises et `CHANGELOG.md`, les mêmes fichiers que dans le dépôt. Les captures d'écran que montrent le README et ENGINES les accompagnent, dans `files/misc/screenshots`, où ces documents les cherchent. La licence d'Electron (MIT), que son archive nomme `LICENSE`, est renommée `LICENSE.electron.txt`, comme le fait electron-builder, pour ne pas passer pour celle de Nibbler-NG. À côté, `LICENSES.chromium.html` donne les licences de Chromium et des bibliothèques qu'il utilise.

### 6. La comparaison

Téléchargez le `SHA256SUMS` de la version depuis sa page, et vérifiez vos archives avec lui :

```bash
(cd files/scripts/dist && sha256sum -c --ignore-missing /chemin/vers/SHA256SUMS)
```

Chacun de vos fichiers doit afficher `OK`.

Construites avec les mêmes outils (GNU tar, gzip et zip d'Info-ZIP), vos archives sont identiques aux archives publiées, octet pour octet : les deux fichiers `SHA256SUMS` sont donc identiques eux aussi. Si vos versions de ces outils produisent une archive différente, comparez plutôt les contenus, qui doivent être identiques quels que soient les outils :

```bash
mkdir publiee locale
tar -xzf /chemin/vers/nibbler-ng-4.3.0-linux.tar.gz -C publiee
tar -xzf files/scripts/dist/nibbler-ng-4.3.0-linux.tar.gz -C locale
diff -r publiee locale && echo "Contenus identiques"
```

Un fichier diffère alors, `engines/extra.json`, puisqu'il contient le SHA256 de votre propre archive de moteurs en plus : comparez de la même façon les contenus des deux archives de moteurs en plus.

## Lancer depuis les sources

Pour lancer Nibbler-NG directement depuis les sources, installez Electron 45.8.2 (par exemple `npm install -g electron@45.8.2`), puis lancez `electron .` dans `files/src`. Nibbler-NG n'a alors pas de dossier `engines`, mais il a le livre d'ouverture, qui fait partie des sources, et Jouer > Problèmes de mat > Installer la base des problèmes..., puisque `files/src/mate_puzzles.json` en fait partie aussi : il télécharge le paquet de la version que donne `files/src/package.json`. Il utilise le même dossier de réglages qu'un Nibbler-NG installé : sous Linux, donnez à `XDG_CONFIG_HOME` un autre dossier pour les séparer. En root, Chromium demande aussi `--no-sandbox`. Lancé de cette façon, et seulement ainsi, Nibbler-NG contrôle ses traductions au démarrage et écrit dans le terminal, pour chaque langue, les entrées que le français a et qui manquent à cette langue (`Español missing: Coordinates`, par exemple). Chaque langue les a toutes : il n'écrit donc rien. Une entrée ajoutée aux menus reçoit une traduction dans chacune de ces langues, assez courte pour son menu. Dans un sous-menu, deux entrées ne doivent avoir le même libellé dans aucune langue, car Nibbler-NG retrouve les entrées à cocher ou à activer par leur libellé traduit.

## Essayer une modification

**Dans une version installée.** Les sources sont le dossier `resources/app` d'une installation. Gardez-en une copie, puis copiez `files/src` par-dessus. Sous Windows, dans PowerShell, depuis la racine du clone, avec le dossier de la version dans `$R` :

```powershell
Copy-Item -Recurse "$R\resources\app" "$R\resources\app.avant-test"
robocopy files\src "$R\resources\app" /MIR
```

Pour revenir en arrière, supprimez `app` et renommez `app.avant-test` en `app`. Pour partir de réglages neufs, renommez le dossier de réglages pendant que Nibbler-NG est fermé (`Rename-Item "$env:APPDATA\Nibbler-NG" "Nibbler-NG.avant-test"`) : le démarrage suivant est un premier lancement. Le renommer à l'inverse rend vos réglages.

**Erreurs de Lichess.** Elles sont difficiles à obtenir exprès, et provoquer un 429 serait abuser de Lichess : on les simule dans la console de l'interface. Dev > Basculer outils développeur, onglet Console (si elle refuse le collage, tapez `allow pasting`). Gardez d'abord la vraie fonction, avec `nibbler_fetch = window.fetch.bind(window)`, puis remplacez-la :

| À coller dans la console | Une commande Lichess donne alors |
| --- | --- |
| `window.fetch = () => Promise.resolve(new Response("", {status: 429}))` | `Lichess says: too many requests. Please wait a minute.`, puis `Lichess asked Nibbler-NG to slow down. Please wait <n> seconds.` |
| `window.fetch = () => Promise.reject(new TypeError("Failed to fetch"))` | `Could not reach Lichess.` |
| `window.fetch = () => Promise.resolve(new Response("<html>oops</html>"))` | `Lichess sent a reply that Nibbler-NG cannot read.` |
| `window.fetch = (u, o) => new Promise(r => setTimeout(r, 20000)).then(() => nibbler_fetch(u, o))` | chaque requête attend 20 secondes, le temps de voir `Nibbler-NG is already waiting for Lichess. Please wait.` |

`window.fetch = nibbler_fetch` remet tout en place. L'explorateur d'ouvertures passe par la même fonction, et la recherche d'une nouvelle version, faite par le processus principal, n'est pas touchée.

**Un moteur qui s'arrête.** Tuez le processus du moteur pendant une analyse, avec le Gestionnaire des tâches de Windows par exemple, ou `kill -9` sous Linux et macOS. Nibbler-NG affiche alors une fois `The engine has quit unexpectedly.` et arrête l'analyse, et Moteur > Redémarrer moteur relance le moteur. Un moteur que Nibbler-NG arrête lui-même, quand vous en choisissez un autre ou fermez la fenêtre, ne dit rien.

**Un PGN qui arrive trop tard.** Un PGN est lu en arrière-plan, puis sa partie remplace celle de l'échiquier. Pour obtenir le cas d'un disque lent avec n'importe quel fichier, collez dans la console, sur une seule ligne, `hub.open("<PGN>"), hub.new_game()` avec le chemin du fichier à la place de `<PGN>` (sous Windows, écrivez chaque `\` du chemin `\\`) : le fichier n'est pas encore lu quand la nouvelle partie commence, et cette nouvelle partie doit rester. Avec `hub.load_from_fenbox("<FEN>")` à la place de `hub.new_game()`, la position de la FEN doit rester.

**Un dossier de pièces illisible.** Copiez le dossier `pieces` des sources et écrivez du texte dans son `K.png` : Chromium refuse cette image, et Affichage > Pièces > Choisir dossier pièces... doit refuser le dossier avec `Some of the pieces in that folder could not be loaded.` et garder les pièces en place. Un PNG coupé en deux ne suffit pas : Chromium le charge quand même, et le dossier est accepté.

**Sous Linux sans écran.** Nibbler-NG tourne sous un écran virtuel (`xvfb-run`), piloté par Playwright (`_electron.launch`), avec `--no-sandbox` en root et `XDG_CONFIG_HOME` qui pointe vers un dossier neuf, pour des réglages à part. Les menus se cliquent depuis le processus principal (`Menu.getApplicationMenu()`), et `hub`, `config` et `engineconfig` se lisent dans la page. Une question de l'interface, comme `Quitter la partie contre le moteur ?`, vient de `confirm()`, qu'Electron 45 change en un `dialog.showMessageBox()` du processus principal : remplacé là, il répond OK avec `{response: 0}` et Cancel avec `{response: 1}`. Les boîtes de l'interface ne reviennent pas à la ligne et cachent ce qui dépasse à droite : mesurez chaque nouvelle boîte à la largeur par défaut de la fenêtre, 1280 pixels (`fullbox_content.scrollWidth - fullbox_content.clientWidth` doit valoir 0 ou moins). Pour vérifier ce qu'un moteur reçoit réellement, enveloppez le `stdin.write` de son processus (`hub.engine.exe`) : un `setoption` envoyé pendant une recherche attend dans une file, et ne part qu'une fois cette recherche terminée.

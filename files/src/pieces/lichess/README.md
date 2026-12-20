# The piece sets of Lichess

The 16 folders here are piece sets of [Lichess](https://lichess.org), from the folder `public/piece` of its repository [lichess-org/lila](https://github.com/lichess-org/lila), at the commit `f821455a3f04bf47ddf20845d6c79c9d10a106bf` of 2026-12-20. They are the sets that the file `COPYING.md` of that repository gives under a free licence. Nibbler-NG comes with them unchanged, under the names that Lichess gives their files (`wK.svg` for the white king, `bK.svg` for the black king), and offers them in Display > Pieces. The default pieces of Nibbler-NG are the PNG files of the folder above.

* **Authors and licences.** As `COPYING.md` of lila gives them:

| Set | Author | Licence |
| --- | --- | --- |
| `cburnett` | Colin M.L. Burnett | GPLv2+ |
| `celtic` | Maurizio Monge | MIT |
| `chessnut` | Alexis Luengas | Apache 2.0 |
| `fantasy` | Maurizio Monge | MIT |
| `firi` | James Faure | CC BY 4.0 |
| `kiwen-suwi` | neverRare | CC BY 4.0 |
| `letter` | usolando | AGPLv3+ |
| `merida` | Armando Hernandez Marroquin | GPLv2+ |
| `mpchess` | Maxime Chupin | GPLv3+ |
| `papercut` | Nikolay Anzarov | CC BY 4.0 |
| `pirouetti` | pirouetti | AGPLv3+ |
| `pixel` | therealqtpi | AGPLv3+ |
| `rhosgfx` | RhosGFX | CC0 1.0 |
| `shapes` | flugsio | CC BY-SA 4.0 |
| `spatial` | Maurizio Monge | MIT |
| `totoy` | Kosal Sen | CC BY 4.0 |

* **Licence texts.** In the folder `LICENSES`, each one copied unchanged:
  * `AGPL-3.0.txt`, the file `LICENSE` of lila, for `letter`, `pirouetti` and `pixel`. Section 13 of the GPLv3, the licence of Nibbler-NG, allows a work under the GPLv3 to be combined with a work under the AGPLv3.
  * `Apache-2.0.txt`, the file `LICENSE.txt` of [LexLuengas/chessnut-pieces](https://github.com/LexLuengas/chessnut-pieces) (commit `2b8eaf1`), for `chessnut`. The file `COPYRIGHT.txt` of that repository says "Copyright 2015 Alexis Luengas". It has no `NOTICE` file.
  * `MIT-chess-art.txt`, the file `LICENSE` of [maurimo/chess-art](https://github.com/maurimo/chess-art) (commit `18baed2`), "Copyright (c) Maurizio Monge", for `celtic`, `fantasy` and `spatial`.
* **The other licences.** `cburnett` and `merida` (GPLv2 or later) and `mpchess` (GPLv3 or later) come under the GPLv3, the licence of Nibbler-NG, whose text is the file `LICENSE.md` at the root of its repository. The Creative Commons licences ask for the author, the licence and a link to it, which this file gives: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for `firi`, `kiwen-suwi`, `papercut` and `totoy`, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) for `shapes`. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) asks for nothing, and `rhosgfx` keeps the name of its author all the same.
* **Changes.** None by Nibbler-NG. The files are those of Lichess, which adapted some of them from the files of their authors (names, colours, SVG optimisation). For example, `chessnut` and `shapes` differ from the files of the repositories of their authors, [LexLuengas/chessnut-pieces](https://github.com/LexLuengas/chessnut-pieces) and [flugsio/chess_shapes](https://github.com/flugsio/chess_shapes).
* **totoy and papercut.** `COPYING.md` gives them in its table of non-free exceptions, but with the licence CC BY 4.0. Their authors added them to lila themselves, with that licence. The commit `87ff903` of Kosal Sen says "12 SVG pieces by Kosal Sen, licensed under CC BY 4.0.", and the commit `2762d81`, by Nikoichu, added the set with its line of `COPYING.md`, which names Nikolay Anzarov, with a link to [nikoichu.itch.io](https://nikoichu.itch.io/).
* **Left out.** The 28 other sets of `public/piece`. 25 of them are under a NonCommercial licence or a licence that is not free, as `COPYING.md` says: `alpha`, `anarcandy`, `caliente`, `california`, `cardinal`, `chess7`, `chessboart`, `companion`, `cooke`, `disguised`, `dubrovny`, `fresca`, `gioco`, `horsey`, `icpieces`, `leipzig`, `maestro`, `minimal-warmth`, `monarchy`, `reillycraig`, `riohacha`, `shahi-ivory-brown`, `staunty`, `tatiana` and `xkcd`. `COPYING.md` does not list the sets `governor` and `kosal`, left out as a precaution. `mono` has six files of one colour only.
* **Content.** 16 sets of 12 SVG files, 192 files, 370,458 bytes in all.
* **Checksums.** The SHA256 of each file is in `sha256sums.txt`, by its path in this folder, which is also its path in the folder `public/piece` of lila. In this folder, `sha256sum -c sha256sums.txt` checks the files of an installation.
* **Check it yourself**, in an empty folder. This takes the files of the commit only, not the history of lila:

```sh
git clone --depth 1 --filter=blob:none --sparse --no-checkout https://github.com/lichess-org/lila.git
cd lila
git fetch --depth 1 --filter=blob:none origin f821455a3f04bf47ddf20845d6c79c9d10a106bf
git sparse-checkout set public/piece public/images/board
git checkout f821455a3f04bf47ddf20845d6c79c9d10a106bf
cd public/piece
sha256sum -c /path/to/pieces/lichess/sha256sums.txt
```

On macOS, `shasum -a 256 -c` does the same as `sha256sum -c`. The same clone checks the boards (`boards/lichess/README.md`).

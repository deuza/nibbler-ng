# The boards of Lichess

The 19 images here are boards of [Lichess](https://lichess.org), from the folder `public/images/board` of its repository [lichess-org/lila](https://github.com/lichess-org/lila), at the commit `f821455a3f04bf47ddf20845d6c79c9d10a106bf` of 2026-12-20. Each one is the image of a whole board, with its 64 squares. Nibbler-NG comes with them unchanged, under the names of their files on Lichess, and offers them in Display > Background. It also offers there the five boards of two colours of Lichess, which it draws from their colours, as it draws its default board, so they need no file.

* **Licence.** AGPLv3+, which `COPYING.md` of lila gives for `public/images/board`, whose authors it names as "the lila authors and pirouetti". `LICENSE` is the file of that name of lila, unchanged. Section 13 of the GPLv3, the licence of Nibbler-NG, allows a work under the GPLv3 to be combined with a work under the AGPLv3.
* **The images.** By their name on Lichess, which `config.json` keeps (`board_theme`):

| File | Name on Lichess | Display > Background | Pixels |
| --- | --- | --- | --- |
| `wood.jpg` | `wood` | Wood | 1024 x 1024 |
| `wood2.jpg` | `wood2` | Wood 2 | 1024 x 1024 |
| `wood3.jpg` | `wood3` | Wood 3 | 1024 x 1024 |
| `wood4.jpg` | `wood4` | Wood 4 | 1024 x 1024 |
| `maple.jpg` | `maple` | Maple | 800 x 800 |
| `maple2.jpg` | `maple2` | Maple 2 | 1024 x 1024 |
| `marble.jpg` | `marble` | Marble | 1024 x 1024 |
| `blue-marble.jpg` | `blue-marble` | Blue marble | 1024 x 1024 |
| `blue2.jpg` | `blue2` | Blue 2 | 1024 x 1024 |
| `blue3.jpg` | `blue3` | Blue 3 | 1024 x 1024 |
| `metal.jpg` | `metal` | Metal | 1024 x 1024 |
| `leather.jpg` | `leather` | Leather | 1024 x 1024 |
| `canvas2.jpg` | `canvas` | Canvas | 1024 x 1024 |
| `olive.jpg` | `olive` | Olive | 1024 x 1024 |
| `grey.jpg` | `grey` | Grey | 1024 x 1024 |
| `green-plastic.png` | `green-plastic` | Green plastic | 1024 x 1024 |
| `pink-pyramid.png` | `pink` | Pink pyramid | 1024 x 1024 |
| `purple-diag.png` | `purple-diag` | Purple diagonal | 1024 x 1024 |
| `svg/newspaper.svg` | `newspaper` | Newspaper | SVG |

* **The colours.** Those of the images of two colours of Lichess, light squares first:

| Name on Lichess | Display > Background | Light squares | Dark squares |
| --- | --- | --- | --- |
| `brown` | Brown | `#f0d9b5` | `#b58863` |
| `blue` | Blue | `#dee3e6` | `#8ca2ad` |
| `green` | Green | `#ffffdd` | `#86a666` |
| `purple` | Purple | `#9f90b0` | `#7d4a8d` |
| `ic` | Khaki | `#ececec` | `#c1c18e` |

* **Left out.** `horsey.jpg`, as a precaution: it is under the same licence, but it is the board of the theme horsey, whose pieces are under a NonCommercial licence. `svg/chessboart.svg`, under a NonCommercial licence. `ncf-board.png`, which Lichess does not offer as a board. The other files of the folder are not boards: small previews (`.thumbnail.`), larger originals of seven images (`.orig.jpg`) and the marks of the squares of horsey (`horsey.*.png`).
* **Changes.** None by Nibbler-NG.
* **Content.** 19 files, 1,758,134 bytes in all.
* **Checksums.** The SHA256 of each file is in `sha256sums.txt`, by its path in this folder, which is also its path in the folder `public/images/board` of lila. In this folder, `sha256sum -c sha256sums.txt` checks the files of an installation.
* **Check it yourself**, with the clone of `pieces/lichess/README.md`, from the folder `lila`:

```sh
cd public/images/board
sha256sum -c /path/to/boards/lichess/sha256sums.txt
```

On macOS, `shasum -a 256 -c` does the same as `sha256sum -c`.

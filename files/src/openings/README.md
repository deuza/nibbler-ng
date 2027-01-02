# The names of the openings

`a.tsv` to `e.tsv` are the list of openings of Lichess, the one that names the opening of a game there. Nibbler-NG comes with these files unchanged. It reads them to write the `ECO` and `Opening` tags of a saved game (File > PGN saved statistics > Opening and ECO code), and to show the opening in File > Game information...

* **Licence.** Public domain. The README of the list says: "As a collection of facts, this data set is in the public domain. Insofar as that qualifies for copyright, the work is released under the CC0 Public Domain Dedication."
* **Source.** <https://github.com/lichess-org/chess-openings>. Lichess publishes the same list as a dataset, <https://huggingface.co/datasets/Lichess/chess-openings>: the files hold the same 3,865 lines as its version of 30 December 2026.
* **Content.** One file for each letter of the ECO codes, one line for each opening: its ECO code, its name in English, and the moves that lead to it. The opening of a game is the name of the last of its positions that has one, whatever the order of the moves that led to it, as the README of the list suggests.
* **Checksums.** SHA256:

```
3282e4c9155289a29224f9a85fba0decb46efa35c2fa5e39662d2ac48fb0f793  a.tsv
1caf6e1d6c95bb98a146d2fbd762aec8509941bc690629a7b32a97a236d7f6e1  b.tsv
ebae9b555b1d2b9384865f6085ee51c30779aa5d4572d447901b43d173a3f571  c.tsv
1cf4057a8aece94f27bb3f278ad410ee2844831a642364eeceaafa091dbcceda  d.tsv
c77173d82ed8a4a08605857b2cabf93bdbd18d208c8158c38029ae4fbb6085f7  e.tsv
```

"use strict";

// Fork: the piece sets and the boards that come with Nibbler-NG, all taken unchanged from Lichess (see
// pieces/lichess/README.md and boards/lichess/README.md). Display > Pieces and Display > Background offer them.
//
// Each one is known by its name on Lichess, which config.json keeps (piece_set, board_theme): a path would change with
// each new installation, since the folder of Nibbler-NG carries its version on Windows. The pieces and the board of
// Nibbler-NG itself are the defaults, and are not listed here.

const fs = require("fs");
const path = require("path");

// The sets: their name on Lichess, which is also the name of their folder in pieces/lichess, and the label of their
// entry in Display > Pieces. Those labels are the names that their authors gave them, proper names that are the same in
// every language, so they are not translated.

const piece_sets = [
	["cburnett",	"Cburnett"],
	["celtic",		"Celtic"],
	["chessnut",	"Chessnut"],
	["fantasy",		"Fantasy"],
	["firi",		"Firi"],
	["kiwen-suwi",	"Kiwen-suwi"],
	["letter",		"Letter"],
	["merida",		"Merida"],
	["mpchess",		"Mpchess"],
	["papercut",	"Papercut"],
	["pirouetti",	"Pirouetti"],
	["pixel",		"Pixel"],
	["rhosgfx",		"Rhosgfx"],
	["shapes",		"Shapes"],
	["spatial",		"Spatial"],
	["totoy",		"Totoy"],
];

// The boards: their name on Lichess, the label of their entry in Display > Background (translated, see translations.js),
// and either the colours of the light and dark squares, drawn like the default board, or the file of an image of the
// whole board in boards/lichess, under the name it has on Lichess. Lichess has the colours as images of two colours
// only, which need no file here. The order is that of the menu.

const boards = [
	{name: "brown",			label: "Brown",				light: "#f0d9b5", dark: "#b58863"},
	{name: "blue",			label: "Blue",				light: "#dee3e6", dark: "#8ca2ad"},
	{name: "green",			label: "Green",				light: "#ffffdd", dark: "#86a666"},
	{name: "purple",		label: "Purple",			light: "#9f90b0", dark: "#7d4a8d"},
	{name: "ic",			label: "Khaki",				light: "#ececec", dark: "#c1c18e"},
	{name: "wood",			label: "Wood",				file: "wood.jpg"},
	{name: "wood2",			label: "Wood 2",			file: "wood2.jpg"},
	{name: "wood3",			label: "Wood 3",			file: "wood3.jpg"},
	{name: "wood4",			label: "Wood 4",			file: "wood4.jpg"},
	{name: "maple",			label: "Maple",				file: "maple.jpg"},
	{name: "maple2",		label: "Maple 2",			file: "maple2.jpg"},
	{name: "marble",		label: "Marble",			file: "marble.jpg"},
	{name: "blue-marble",	label: "Blue marble",		file: "blue-marble.jpg"},
	{name: "blue2",			label: "Blue 2",			file: "blue2.jpg"},
	{name: "blue3",			label: "Blue 3",			file: "blue3.jpg"},
	{name: "metal",			label: "Metal",				file: "metal.jpg"},
	{name: "leather",		label: "Leather",			file: "leather.jpg"},
	{name: "canvas",		label: "Canvas",			file: "canvas2.jpg"},
	{name: "olive",			label: "Olive",				file: "olive.jpg"},
	{name: "grey",			label: "Grey",				file: "grey.jpg"},
	{name: "green-plastic",	label: "Green plastic",		file: "green-plastic.png"},
	{name: "pink",			label: "Pink pyramid",		file: "pink-pyramid.png"},
	{name: "purple-diag",	label: "Purple diagonal",	file: "purple-diag.png"},
	{name: "newspaper",		label: "Newspaper",			file: "svg/newspaper.svg"},
];

const pieces_folder = path.join(__dirname, "..", "pieces", "lichess");
const boards_folder = path.join(__dirname, "..", "boards", "lichess");

exports.piece_sets = piece_sets;
exports.boards = boards;

exports.piece_folder = (name) => {				// The folder of a set, or null if the name is not one of them.
	for (let set of piece_sets) {
		if (set[0] === name) {
			return path.join(pieces_folder, name);
		}
	}
	return null;
};

exports.piece_set_of = (folder) => {			// The name of the set whose folder this is, or null.
	if (typeof folder !== "string") {
		return null;
	}
	for (let set of piece_sets) {
		if (path.resolve(folder) === path.resolve(pieces_folder, set[0])) {
			return set[0];
		}
	}
	return null;
};

exports.board = (name) => {						// A board that can be drawn, its image with its full path, or null.
	for (let board of boards) {
		if (board.name === name) {
			if (!board.file) {
				return board;
			}
			let file = path.join(boards_folder, board.file);
			return fs.existsSync(file) ? Object.assign({}, board, {file: file}) : null;
		}
	}
	return null;
};

// The label of the entry to tick in Display > Pieces: that of the set of this name, "Default" for any other name (the
// default pieces are then shown), or "" for null, which stands for a folder of the user's and ticks no entry at all.

exports.piece_set_label = (name) => {
	if (name === null) {
		return "";
	}
	for (let set of piece_sets) {
		if (set[0] === name) {
			return set[1];
		}
	}
	return "Default";
};

// The same for Display > Background, null standing for an image of the user's.

exports.board_label = (name) => {
	if (name === null) {
		return "";
	}
	for (let board of boards) {
		if (board.name === name) {
			return board.label;
		}
	}
	return "Default";
};

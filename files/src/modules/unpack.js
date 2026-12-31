"use strict";

// Fork: unpacks the archive of extra engines (see extra_engines.js) and the package of mate puzzles (see mate_puzzles.js)
// with what Node has, zlib, and nothing else.
//
// Two formats, the ones scripts/release.sh writes: a tar.gz for the engines of Linux and for the puzzles (GNU tar) and a
// zip for the engines of Windows (Info-ZIP, stored or deflated files, no zip64). An archive holds one top folder, and
// what is inside that folder goes into the folder given, made if it does not exist. Only regular files and directories
// are accepted: a link, a device, a name that leaves the top folder, a file that comes twice or an entry in a format not
// listed here stops the unpacking with an error, and the caller throws away what was unpacked.
//
// Both functions return a promise of the number of files written. "tick", if given, is called with that number after
// each file, and may throw to stop the unpacking (see the cancel of extra_engines.js).

const fs = require("fs");
const path = require("path");
const stream = require("stream");
const zlib = require("zlib");

function target(dest, top, name) {

	// The path that the entry "name" of an archive gets under dest, or null for the top folder itself. Archive names
	// use "/", and nothing else is allowed to separate folders.

	let parts = name.split("/");

	if (parts[parts.length - 1] === "") {			// "engines/arasan/" is the folder engines/arasan
		parts.pop();
	}

	if (parts.length === 0 || parts[0] !== top) {
		throw new Error(`unexpected entry outside of ${top}: ${name}`);
	}

	parts.shift();

	for (let part of parts) {
		if (part === "" || part === "." || part === ".." || /[\\:\0]/.test(part)) {
			throw new Error(`unexpected name: ${name}`);
		}
	}

	return parts.length === 0 ? null : path.join(dest, ...parts);
}

async function write_file(filepath, chunks, executable) {

	// "wx": a file that is already there is an error, since dest was empty and no archive of ours names a file twice.

	await fs.promises.mkdir(path.dirname(filepath), {recursive: true});

	let handle = await fs.promises.open(filepath, "wx", executable ? 0o755 : 0o644);

	try {
		for (let chunk of chunks) {
			await handle.write(chunk, 0, chunk.length);
		}
	} finally {
		await handle.close();
	}

	if (process.platform !== "win32") {
		await fs.promises.chmod(filepath, executable ? 0o755 : 0o644);		// Whatever the umask
	}
}

// ---------------------------------------------------------------------------------------------------------------------
// tar.gz

function tar_string(block, start, length) {
	let end = start;
	while (end < start + length && block[end] !== 0) {
		end++;
	}
	return block.toString("utf8", start, end);
}

function tar_number(block, start, length) {

	// An octal number in ASCII, ended by a space or a NUL. GNU tar writes a size of 8 GiB or more in binary instead
	// (first bit set), which no engine comes near: refused.

	if (block[start] & 0x80) {
		throw new Error("tar: number too large");
	}

	let s = tar_string(block, start, length).trim();

	if (s === "") {
		return 0;
	}
	if (/^[0-7]+$/.test(s) === false) {
		throw new Error("tar: bad number");
	}
	return parseInt(s, 8);
}

function tar_header(block) {

	// null for a block of zeros (the end of the archive), or else {name, type, size, mode}. The checksum is the sum of
	// the bytes of the block, with its own eight bytes read as spaces.

	if (block.every(b => b === 0)) {
		return null;
	}

	let sum = 0;

	for (let i = 0; i < 512; i++) {
		sum += (i >= 148 && i < 156) ? 32 : block[i];
	}

	if (sum !== tar_number(block, 148, 8)) {
		throw new Error("tar: bad header checksum");
	}

	let name = tar_string(block, 0, 100);

	if (block.toString("latin1", 257, 263) === "ustar\0") {			// POSIX: a prefix may hold the start of a long name
		let prefix = tar_string(block, 345, 155);
		if (prefix) {
			name = prefix + "/" + name;
		}
	}

	return {
		name: name,
		type: block[156] === 0 ? "0" : String.fromCharCode(block[156]),
		size: tar_number(block, 124, 12),
		mode: tar_number(block, 100, 8),
	};
}

exports.untar_gz = async (archive, dest, top, tick) => {

	// pipeline(), and not pipe(), so that an error while reading the file reaches the iterator below, and that the file is
	// closed with the rest. It is waited for at the end, as a file that is still open keeps its space on the disk.

	let file = fs.createReadStream(archive);
	let file_closed = new Promise(resolve => file.once("close", resolve));
	let gunzip = zlib.createGunzip();

	stream.pipeline(file, gunzip, () => {});

	let pending = [];			// Buffers read and not used yet
	let pending_length = 0;
	let iterator = gunzip[Symbol.asyncIterator]();

	// take(n): the next n bytes of the tar, as a list of buffers, or null if the tar ends before.

	let take = async (n) => {
		while (pending_length < n) {
			let o = await iterator.next();
			if (o.done) {
				return null;
			}
			pending.push(o.value);
			pending_length += o.value.length;
		}
		let ret = [];
		let need = n;
		while (need > 0) {
			let first = pending[0];
			if (first.length <= need) {
				ret.push(pending.shift());
				need -= first.length;
			} else {
				ret.push(first.subarray(0, need));
				pending[0] = first.subarray(need);
				need = 0;
			}
		}
		pending_length -= n;
		return ret;
	};

	let count = 0;
	let long_name = null;		// Set by a GNU "L" entry for the entry that follows it

	try {
		while (true) {

			let blocks = await take(512);

			if (blocks === null) {
				throw new Error("tar: unexpected end");
			}

			let header = tar_header(Buffer.concat(blocks, 512));

			if (header === null) {
				break;
			}

			let padded = Math.ceil(header.size / 512) * 512;
			let body = padded > 0 ? await take(padded) : [];

			if (body === null) {
				throw new Error("tar: unexpected end");
			}

			if (header.type === "L") {									// GNU: the body is the name of the next entry
				long_name = tar_string(Buffer.concat(body, padded), 0, header.size);
				continue;
			}

			let name = long_name !== null ? long_name : header.name;
			long_name = null;

			if (header.type === "5") {

				let dirpath = target(dest, top, name);
				if (dirpath !== null) {
					await fs.promises.mkdir(dirpath, {recursive: true});
				}

			} else if (header.type === "0") {

				let filepath = target(dest, top, name);
				if (filepath === null) {
					throw new Error(`unexpected file: ${name}`);
				}

				// The body without its padding...

				let chunks = [];
				let left = header.size;

				for (let chunk of body) {
					if (left <= 0) {
						break;
					}
					chunks.push(chunk.length <= left ? chunk : chunk.subarray(0, left));
					left -= chunk.length;
				}

				await write_file(filepath, chunks, (header.mode & 0o111) !== 0);

				count++;
				if (tick) {
					tick(count);
				}

			} else {
				throw new Error(`tar: unexpected entry of type ${header.type}: ${name}`);
			}
		}
	} finally {
		gunzip.destroy();
		await file_closed;
	}

	return count;
};

// ---------------------------------------------------------------------------------------------------------------------
// zip

let crc_table = null;

function crc32(buf) {

	if (crc_table === null) {
		crc_table = new Int32Array(256);
		for (let n = 0; n < 256; n++) {
			let c = n;
			for (let k = 0; k < 8; k++) {
				c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
			}
			crc_table[n] = c;
		}
	}

	let crc = -1;

	for (let i = 0; i < buf.length; i++) {
		crc = crc_table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
	}

	return (crc ^ -1) >>> 0;
}

async function read_exactly(handle, length, position) {
	let buf = Buffer.alloc(length);
	let o = await handle.read(buf, 0, length, position);
	if (o.bytesRead !== length) {
		throw new Error("zip: unexpected end");
	}
	return buf;
}

function inflate_raw(buf) {
	return new Promise((resolve, reject) => {
		zlib.inflateRaw(buf, (err, result) => {
			if (err) {
				reject(err);
			} else {
				resolve(result);
			}
		});
	});
}

exports.unzip = async (archive, dest, top, tick) => {

	let handle = await fs.promises.open(archive, "r");
	let count = 0;

	try {

		let size = (await handle.stat()).size;

		// The end record is the last thing in the file, after a comment of 65535 bytes at most...

		let tail_length = Math.min(size, 22 + 65535);
		let tail = await read_exactly(handle, tail_length, size - tail_length);
		let end = -1;

		for (let i = tail.length - 22; i >= 0; i--) {
			if (tail.readUInt32LE(i) === 0x06054b50) {
				end = i;
				break;
			}
		}

		if (end === -1) {
			throw new Error("zip: no end record");
		}

		let total = tail.readUInt16LE(end + 10);
		let directory_size = tail.readUInt32LE(end + 12);
		let directory_offset = tail.readUInt32LE(end + 16);

		if (total === 0xFFFF || directory_size === 0xFFFFFFFF || directory_offset === 0xFFFFFFFF) {
			throw new Error("zip: zip64 is not supported");
		}
		if (directory_offset + directory_size > size) {
			throw new Error("zip: bad directory");
		}

		let directory = await read_exactly(handle, directory_size, directory_offset);
		let p = 0;

		for (let n = 0; n < total; n++) {

			if (p + 46 > directory.length || directory.readUInt32LE(p) !== 0x02014b50) {
				throw new Error("zip: bad directory entry");
			}

			let made_by = directory.readUInt16LE(p + 4);
			let flags = directory.readUInt16LE(p + 8);
			let method = directory.readUInt16LE(p + 10);
			let crc = directory.readUInt32LE(p + 16);
			let packed_size = directory.readUInt32LE(p + 20);
			let real_size = directory.readUInt32LE(p + 24);
			let name_length = directory.readUInt16LE(p + 28);
			let extra_length = directory.readUInt16LE(p + 30);
			let comment_length = directory.readUInt16LE(p + 32);
			let attributes = directory.readUInt32LE(p + 38);
			let offset = directory.readUInt32LE(p + 42);
			let name = directory.toString("utf8", p + 46, p + 46 + name_length);

			p += 46 + name_length + extra_length + comment_length;

			if (flags & 1) {
				throw new Error(`zip: encrypted entry: ${name}`);
			}
			if (packed_size === 0xFFFFFFFF || real_size === 0xFFFFFFFF || offset === 0xFFFFFFFF) {
				throw new Error("zip: zip64 is not supported");
			}

			// An entry made on Unix carries its file type in the high bits of the attributes: a link is refused.

			if ((made_by >>> 8) === 3 && ((attributes >>> 16) & 0o170000) === 0o120000) {
				throw new Error(`zip: unexpected link: ${name}`);
			}

			if (name.endsWith("/")) {
				let dirpath = target(dest, top, name);
				if (dirpath !== null) {
					await fs.promises.mkdir(dirpath, {recursive: true});
				}
				continue;
			}

			let filepath = target(dest, top, name);
			if (filepath === null) {
				throw new Error(`unexpected file: ${name}`);
			}

			let local = await read_exactly(handle, 30, offset);

			if (local.readUInt32LE(0) !== 0x04034b50) {
				throw new Error(`zip: bad local header: ${name}`);
			}

			let packed = await read_exactly(handle, packed_size, offset + 30 + local.readUInt16LE(26) + local.readUInt16LE(28));
			let data;

			if (method === 0) {
				data = packed;
			} else if (method === 8) {
				data = await inflate_raw(packed);
			} else {
				throw new Error(`zip: unexpected compression method ${method}: ${name}`);
			}

			if (data.length !== real_size || crc32(data) !== crc) {
				throw new Error(`zip: damaged entry: ${name}`);
			}

			await write_file(filepath, [data], false);

			count++;
			if (tick) {
				tick(count);
			}
		}

	} finally {
		await handle.close();
	}

	return count;
};

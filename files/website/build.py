#!/usr/bin/env python3
# Builds the website of Nibbler-NG, https://www.nibbler-ng.net: a home page and a manual, in English and in French.
#
# The manual has no text of its own, apart from a few sentences in pages.py. It is the documentation of the repository,
# README.md, ENGINES.md, TECHNICAL.md and their French versions, cut into pages as pages.py says, with its screenshots: a
# change to the documentation is a change to the site. Its page of menus and shortcuts is read from main.js. Only the home
# pages are written here (home.en.html and home.fr.html), and what they say is checked against README.md.
#
# The result is a folder of plain files, for any web server: no script, no cookie, nothing taken from another site. Its
# links are relative, so it can also be read straight from the disk.
#
# It needs python3-markdown-it (apt install python3-markdown-it). From the root of the repository:
#
#     python3 files/website/build.py [folder]
#
# The site takes the place of the one built before in files/website/dist, or goes to the folder given, which must not
# exist yet. It only appears once everything has been checked. No version number is written in this folder: they are all
# read from the repository, so the site follows each release by being built again.

import copy, html, itertools, json, os, posixpath, re, shutil, struct, sys, tempfile
from html.parser import HTMLParser
from urllib.parse import quote, unquote, urlsplit

from markdown_it import MarkdownIt
from markdown_it.token import Token

import pages
from pages import languages, words

here = os.path.dirname(os.path.realpath(__file__))
root = os.path.normpath(os.path.join(here, "..", ".."))

screenshots = "files/misc/screenshots"

markdown = MarkdownIt("commonmark").enable("table")


def stop(message):
	sys.exit("build.py: " + message)


def read(*names):
	with open(os.path.join(root, *names), encoding="utf-8") as f:
		return f.read()


# ---------------------------------------------------------------------------------------------------------------------
# The documentation, cut at its headings.


class Section:

	def __init__(self, doc, level, heading, anchor):
		self.doc = doc				# "README", "ENGINES" or "TECHNICAL"
		self.level = level			# 1 to 3
		self.heading = heading		# The token that holds the text of the heading.
		self.anchor = anchor		# The one that GitHub gives it, which the links of the documentation use.
		self.body = []				# The tokens of its text, up to the next heading.
		self.at_top = False			# Whether a link to it goes to the top of its page.


def plain(token):
	"""The text of an inline token, without its marks."""
	return "".join(child.content for child in token.children if child.type in ("text", "code_inline"))


def filled(token):
	"""The children of an inline token, without the empty texts that the parser leaves around the marks."""
	return [child for child in token.children if child.type != "text" or child.content]


def github_anchor(text, seen):
	anchor = re.sub(r"[^\w\- ]", "", text.strip().lower()).replace(" ", "-")
	seen[anchor] = seen.get(anchor, -1) + 1
	return anchor if seen[anchor] == 0 else "{}-{}".format(anchor, seen[anchor])


def read_doc(doc, lang):

	name = pages.docs[doc][lang]
	text = read(name)

	for sentence in pages.cuts[lang].get(doc, []):
		if text.count(sentence) != 1:
			stop("{} no longer has, once, the sentence that pages.py cuts: {}".format(name, sentence))
		text = text.replace(sentence, "")

	for pattern, replacement in pages.wording[lang]:
		text = re.sub(pattern, replacement, text)

	sections = []
	seen = {}
	tokens = iter(markdown.parse(text))

	for token in tokens:
		if token.type == "heading_open":
			heading = next(tokens)
			next(tokens)			# heading_close
			sections.append(Section(doc, int(token.tag[1]), heading, github_anchor(plain(heading), seen)))
		elif sections:
			sections[-1].body.append(token)

	return sections


class Page:

	def __init__(self, part, names, title, sections):
		self.part = part
		self.names = names				# The name of its file, in each language.
		self.titles = title or {}		# Its title, unless it is a heading of the documentation.
		self.menus = sections == "menus"
		self.sections = []				# (section, in each language, and whether it keeps its heading)

	def path(self, lang):
		return pages.manual_folder[lang] + self.names[lang] + ".html"


class Manual:

	def __init__(self):

		self.docs = {doc: {lang: read_doc(doc, lang) for lang in languages} for doc in pages.docs}
		self.pages = []
		self.targets = {}			# (language, document, anchor) -> (page, anchor on the page, or None for its top)
		self.headings = {}			# (language, document, text of the heading) -> anchor

		# The two versions of a document go together, heading by heading.

		self.by_anchor = by_anchor = {}

		for doc, versions in self.docs.items():
			outlines = [[section.level for section in versions[lang]] for lang in languages]
			if any(outline != outlines[0] for outline in outlines):
				stop("the versions of {} do not have the same headings".format(pages.docs[doc]["en"]))
			for same in zip(*(versions[lang] for lang in languages)):
				by_anchor[(doc, same[0].anchor)] = dict(zip(languages, same))

		# Each section goes on one page.

		waiting = set(by_anchor)

		for doc, anchors in pages.left_out.items():
			waiting -= {(doc, anchor) for anchor in anchors}

		for part in pages.parts:
			for names, title, anchors in part["pages"]:
				page = Page(part, names, title, anchors)
				self.pages.append(page)
				for anchor in [] if page.menus else anchors:
					keeps_heading = not anchor.startswith("-")
					doc, anchor = anchor.lstrip("-").split("#") if "#" in anchor else (part["doc"], anchor.lstrip("-"))
					if (doc, anchor) not in waiting:
						stop("pages.py: {}#{} does not exist, or is on two pages".format(doc, anchor))
					waiting.remove((doc, anchor))
					page.sections.append((by_anchor[(doc, anchor)], keeps_heading))

		if waiting:
			stop("pages.py: on no page: " + ", ".join("{}#{}".format(*key) for key in sorted(waiting)))

		# Where each section is, for the links. A page without a title takes the first heading that it keeps.

		for page in self.pages:
			for lang in languages:
				for versions, keeps_heading in page.sections:
					section = versions[lang]
					section.at_top = not keeps_heading
					if keeps_heading and lang not in page.titles:
						page.titles[lang] = plain(section.heading)
						section.at_top = True
					self.targets[(lang, section.doc, section.anchor)] = (page, None if section.at_top else section.anchor)
					self.headings[(lang, section.doc, plain(section.heading))] = section.anchor

		# A link to a whole document goes to the first page of its part.

		for part in pages.parts:
			first = next(page for page in self.pages if page.part is part)
			for lang in languages:
				self.targets[(lang, part["doc"], "")] = (first, None)

	def introduction(self, lang):
		"""The text under the title of README.md, which opens the manual: a section without its presentation."""
		section = copy.copy(self.docs["README"][lang][0])
		body = []
		tokens = iter(section.body)
		for token in tokens:
			if token.type == "paragraph_open":
				text, end = next(tokens), next(tokens)
				if not text.content.startswith(pages.presentation[lang]):
					body += [token, text, end]
			else:
				body.append(token)
		if len(body) == len(section.body):
			stop("{} has lost its paragraph \"{}...\"".format(pages.docs["README"][lang], pages.presentation[lang]))
		section.body = body
		return section


# ---------------------------------------------------------------------------------------------------------------------
# The menus of Nibbler-NG, read from its sources.


class Entry:

	def __init__(self, label=None):
		self.label = label
		self.keys = None
		self.separator = False
		self.windows_only = False
		self.not_macos = False
		self.short = False
		self.entries = []


def read_menus():
	"""The menus, as menu_build() in main.js writes them: an object for each entry, its submenu inside it."""

	def code(*names):
		"""A source file, with the names of the two settings files where it builds a label with them: `Show ${...}`."""
		text = read("files", "src", *names)
		text = text.replace("${config_io.filename}", "config.json").replace("${engineconfig_io.filename}", "engines.json")
		return re.sub(r'`([^`"\\\n$]*)`', r'"\1"', text)

	source = code("main.js")
	themes = code("modules", "bundled_themes.js")
	translations = code("modules", "translations.js")

	for name, string in re.findall(r'^const (\w+) = ("[^"\n]*");', translations, re.M):
		translations = translations.replace("[{}]:".format(name), string + ":")

	piece_sets = re.findall(r'^\t\["[\w-]+",\s*"([^"]+)"\],', themes, re.M)
	boards = re.findall(r'\{name: "[^"]+",\s*label: "([^"]+)",\s*(light|file):', themes)
	scripts = re.findall(r'scriptlist_in_menu\.push\(\{\s*label: translate\.t\("([^"]+)"\)', source)
	all_languages = re.findall(r'^\t"([^"]+)": \{', translations, re.M)

	start = source.index("let template = [", source.index("function menu_build()"))
	tokens = re.findall(r'//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|[\w$]+|[^\s\w]', source[start:], re.S)
	tokens = [token for token in tokens if not token.startswith(("//", "/*"))]

	top = Entry("")
	stack = [top]
	depth = 0
	windows_only = False

	def owner():
		return next(entry for entry in reversed(stack) if entry.label is not None)

	for i, token in enumerate(tokens):

		following = tokens[i + 1:i + 8]

		if token == "[":
			depth += 1
		elif token == "]":
			depth -= 1
			if depth == 0:
				break					# The end of the template.
		elif token == "{":
			stack.append(Entry())
		elif token == "}":
			entry = stack.pop()
			if entry.label or entry.separator:
				owner().entries.append(entry)

		elif token == "label" and following[0] == ":":
			string = following[5] if following[1:5] == ["translate", ".", "t", "("] else following[1]
			if string.startswith('"'):
				stack[-1].label = json.loads(string)
				stack[-1].windows_only = windows_only
				windows_only = False
		elif token == "accelerator" and following[0] == ":":
			stack[-1].keys = json.loads(following[1]).replace("CommandOrControl", "Ctrl/Cmd")
		elif token == "type" and following[:2] == [":", '"separator"']:
			stack[-1].separator = True
		elif token == "windows_shortcuts" and following[:2] == [".", "available"]:
			windows_only = True
		elif token == "visible" and following[:4] == [":", "extra_engines", ".", "info"]:
			stack[-1].not_macos = True			# No archive of extra engines for macOS.

		# The entries that are lists of something.

		elif token == "piece_sets" and following[:2] == [".", "map"]:
			owner().entries += [Entry(name) for name in piece_sets]
		elif token == "board_entries":
			kind = "light" if "!" in tokens[i:i + 14] else "file"
			owner().entries += [Entry(label) for label, of_kind in boards if of_kind == kind]
		elif token == "scriptlist_in_menu":
			owner().entries += [Entry(label) for label in scripts]
		elif token == "language_choices_submenu":
			owner().entries += [Entry(label) for label in all_languages]

	def translated(entry, labels):
		entry = copy.copy(entry)
		entry.short = len(entry.label or "") < 18		# In English, so that all the languages have the same lines.
		entry.label = labels.get(entry.label, entry.label)
		entry.entries = [translated(child, labels) for child in entry.entries]
		return entry

	menus = {}

	for lang in languages:
		block = re.search(r'^\t"' + words[lang]["language"] + r'": \{(.*?)^\t\}', translations, re.M | re.S).group(1)
		labels = {json.loads(a): json.loads(b) for a, b in re.findall(r'^\s*("(?:\\.|[^"\\])*"): ("(?:\\.|[^"\\])*"),', block, re.M)}
		menus[lang] = translated(top, labels)

	return menus


# ---------------------------------------------------------------------------------------------------------------------
# From the documentation to HTML.


def raw(content):
	return Token("html_block", "", 0, content=content)


def relative(target, page_path):
	"""The address of a file of the site, as a page of the site writes it."""
	return posixpath.relpath(target, posixpath.dirname(page_path) or ".")


def attributes(**values):
	return "".join(' {}="{}"'.format(name, html.escape(str(value))) for name, value in values.items())


def png_size(path):
	with open(path, "rb") as f:
		header = f.read(24)
	if header[:8] != b"\x89PNG\r\n\x1a\n":
		stop("not a PNG file: " + path)
	return struct.unpack(">II", header[16:24])


def spaced(text, lang):
	"""French has a space before : ? ! and %, and in its numbers: one that does not end a line."""
	if lang == "fr":
		text = re.sub(r"(?<!\s) (?=[:?!%](?:\W|$))", "\u00a0", text)
		text = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "\u00a0", text)
	return text


class Writer:
	"""Turns the text of the sections that go on one page into HTML."""

	keys = r"Ctrl/Cmd\+(?:Shift\+)?(?:Backspace|Enter|Entrée|Up|Down|[A-Z.=\-\[\]/])|Shift\+F\d{1,2}|\bF(?:1[0-2]|[1-9])\b"

	def __init__(self, manual, menus, lang, path):
		self.manual = manual
		self.menu = menus[lang]
		self.lang = lang
		self.path = path
		self.section = None
		self.outline = []			# (level, anchor, HTML of the heading)
		self.shown = []				# The screenshots of the page.
		tops = "|".join(re.escape(entry.label) for entry in self.menu.entries)
		self.special = re.compile(r'"(?P<quoted>[^"]+)"|(?<![\w>])(?P<menu>' + tops + r") > |"
			r"\((?P<only_keys>" + self.keys + r")\)|(?P<keys>" + self.keys + ")")

	def address(self, target):
		page, anchor = target
		return relative(page.path(self.lang), self.path) + ("#" + quote(anchor) if anchor else "")

	def link(self, href):
		if re.match(r"https?://|mailto:", href):
			return href
		name, _, anchor = href.partition("#")
		doc = self.section.doc
		if name:
			doc = next((doc for doc in pages.docs if pages.docs[doc][self.lang] == name), None)
		target = self.manual.targets.get((self.lang, doc, unquote(anchor)))
		if not target:
			stop("{}, \"{}\": this link leads nowhere on the site: {}".format(
				pages.docs[self.section.doc][self.lang], plain(self.section.heading), href))
		return self.address(target)

	# A text of the documentation: its shortcuts become keys, a path in the menus holds together, and the name of a
	# section between quotes, which is how the documentation refers to one, becomes a link.

	def text(self, text, in_link):
		out = []
		position = 0
		while True:
			match = self.special.search(text, position)
			if not match:
				break
			end = match.end()
			if match["keys"] or match["only_keys"]:			# A key stands out by itself, without its brackets.
				rich = "<kbd>{}</kbd>".format(html.escape(match["keys"] or match["only_keys"]))
			elif match["menu"]:
				end = self.end_of_menu_path(text, match)
				rich = '<span class="menu">{}</span>'.format(html.escape(text[match.start():end])) if end else None
			else:
				anchor = self.manual.headings.get((self.lang, self.section.doc, match["quoted"]))
				target = self.manual.targets.get((self.lang, self.section.doc, anchor))
				rich = None
				if target and not in_link:
					rich = "<a{}>{}</a>".format(attributes(href=self.address(target)), html.escape(match["quoted"]))
			if rich is None:					# Nothing special after all: go on after its first character.
				end = match.start() + 1
				rich = html.escape(text[match.start():end], quote=False)
			out.append(html.escape(spaced(text[position:match.start()], self.lang), quote=False) + rich)
			position = end
		out.append(html.escape(spaced(text[position:], self.lang), quote=False))
		return "".join(out)

	def end_of_menu_path(self, text, match):
		"""Where a path such as Play > Mate puzzles > New puzzle ends in the text, or None if it is not one. It can end
		with several entries of the same menu: Lichess > Results (masters), Results (players)."""

		def entry_at(position):
			found = None
			for child in menu.entries:
				for label in {child.label, (child.label or "").removesuffix("...")} - {None, ""}:
					follows = text[position + len(label):position + len(label) + 1]
					if text.startswith(label, position) and not (follows.isalnum() or follows == "_"):
						if not found or len(label) > len(found[1]):
							found = (child, label)
			return found

		menu = next(entry for entry in self.menu.entries if entry.label == match["menu"])
		end = None
		position = match.end()
		while True:
			found = entry_at(position)
			if not found:
				return end
			end = position + len(found[1])
			if text.startswith(" > ", end):
				menu = found[0]
				position = end + 3
			elif text.startswith(", ", end):
				position = end + 2
			else:
				return end

	def inline(self, token):
		in_link = False
		children = filled(token)
		if children and children[0].type == "strong_open":
			closed = next(i for i, child in enumerate(children) if child.type == "strong_close")
			if closed + 1 < len(children) and "".join(child.content for child in children[:closed]).endswith("."):
				children[0].attrSet("class", "lead")		# "**Later.** Play > ...": the title of a paragraph.
		for child in children:
			if child.type == "link_open":
				in_link = True
				child.attrSet("href", self.link(child.attrGet("href")))
			elif child.type == "link_close":
				in_link = False
			elif child.type == "text":
				child.type, child.content = "html_inline", self.text(child.content, in_link)
			elif child.type == "image":
				stop("an image in the middle of a text: " + child.content)

	def picture(self, name, alt, first=False):
		"""A screenshot, which a click shows alone."""
		width, height = png_size(os.path.join(root, screenshots, name))
		self.shown.append(name)
		address = relative("screenshots/" + name, self.path)
		loading = {} if first else {"loading": "lazy"}
		return '<a{}><img{}></a>'.format(
			attributes(href=address, title=words[self.lang]["full_size"]),
			attributes(src=address, width=width, height=height, alt=alt, **loading))

	def figure(self, image, caption):
		source = image.attrGet("src")
		if not source.startswith(screenshots + "/"):
			stop("not a screenshot of the repository: " + source)
		alt = plain(image) if image.children else image.content
		if caption:
			self.inline(caption)
			text = markdown.renderer.render(caption.children, markdown.options, {})
			text = "<figcaption>{}</figcaption>".format(text)
		else:													# The caption repeats the alternative text.
			text = '<figcaption aria-hidden="true">{}</figcaption>'.format(self.text(alt, False))
		first = not self.shown and not self.outline
		return "<figure>{}{}</figure>\n".format(self.picture(source[len(screenshots) + 1:], alt, first), text)

	def body(self, tokens):

		def paragraph_of(i, kind):
			"""The inline token of a paragraph that holds nothing but an image, or a text in italics."""
			if i + 1 < len(tokens) and tokens[i].type == "paragraph_open":
				children = filled(tokens[i + 1])
				if kind == "image" and [child.type for child in children] == ["image"]:
					return tokens[i + 1]
				if kind == "em" and children[0].type == "em_open" and children[-1].type == "em_close":
					if sum(child.type == "em_open" for child in children) == 1:
						return tokens[i + 1]
			return None

		tokens = copy.deepcopy(tokens)			# They are changed on the way.
		out = []
		headers = []
		column = 0
		i = 0

		while i < len(tokens):
			token = tokens[i]
			image = paragraph_of(i, "image")
			if image:
				caption = paragraph_of(i + 3, "em")
				out.append(raw(self.figure(filled(image)[0], caption)))
				i += 6 if caption else 3
				continue
			if token.type == "html_block":			# "With love by DeuZa": the site has it at the foot of its pages.
				i += 1
				continue
			if token.type == "inline":
				self.inline(token)
			elif token.type == "table_open":
				headers = []
				out.append(raw('<div class="table">'))
			elif token.type == "th_open":
				headers.append(plain(tokens[i + 1]))
				if headers[-1]:
					token.attrSet("scope", "col")
				else:								# The empty corner of a table is no header.
					token.tag = tokens[i + 2].tag = "td"
			elif token.type == "tr_open":
				column = 0
			elif token.type == "td_open":			# On a phone, each cell shows the header of its column.
				token.attrSet("data-label", spaced(headers[column], self.lang))
				column += 1
			out.append(token)
			if token.type == "table_close":
				out.append(raw("</div>\n"))
			i += 1

		text = markdown.renderer.render(out, markdown.options, {}).replace("<pre>", '<pre tabindex="0">')

		# In a table, a SHA256 can be cut, every 16 characters: in one piece, it pushes the last column off the screen.

		return re.sub(r"(<td[^>]*><code>)([0-9a-f]{64})", lambda match: match[1] + "<wbr>".join(re.findall(".{16}", match[2])), text)

	def heading(self, level, anchor, content):
		self.outline.append((level, anchor, content))
		return '<h{0} id="{1}">{2}<a class="here"{3}>#</a></h{0}>\n'.format(level, html.escape(anchor), content, attributes(
			href="#" + quote(anchor), **{"aria-label": words[self.lang]["link_here"]}))

	def sections(self, page):
		out = []
		kept = [versions[self.lang] for versions, _ in page.sections if not versions[self.lang].at_top]
		highest = min((section.level for section in kept), default=0)
		for versions, _ in page.sections:
			self.section = section = versions[self.lang]
			if section in kept:
				heading = copy.deepcopy(section.heading)
				self.inline(heading)
				content = markdown.renderer.render(heading.children, markdown.options, {})
				out.append(self.heading(2 + section.level - highest, section.anchor, content))
			out.append(self.body(section.body))
		return "".join(out)

	# The page of the menus, and of their shortcuts.

	def menus(self):

		w = words[self.lang]
		shortcuts = []

		def label(entry):
			return html.escape(spaced(entry.label, self.lang), quote=False)

		def simple(entry):
			return entry.short and not (entry.separator or entry.keys or entry.entries)

		def walk(entries, path):
			out = []
			for is_simple, group in itertools.groupby(entries, simple):
				group = list(group)
				if is_simple and len(group) > 2 and len(path) > 1:			# Sizes, numbers of nodes...: on one line.
					out.append('<li class="values">{}</li>'.format(", ".join(label(entry) for entry in group)))
				else:
					out += [line(entry, path) for entry in group]
			return "\n".join(out)

		def line(entry, path):
			if entry.separator:
				return '<li class="separator" aria-hidden="true"></li>'
			here = path + [label(entry)]
			out = "<span>{}</span>".format(label(entry))
			if entry.keys:
				shortcuts.append((entry.keys, " &gt; ".join(here)))
				out += " <kbd>{}</kbd>".format(html.escape(entry.keys))
			if entry.windows_only:
				out += " <small>{}</small>".format(w["windows_only"])
			if entry.not_macos:
				out += " <small>{}</small>".format(w["not_macos"])
			if entry.entries:
				out += "\n<ul>\n{}\n</ul>\n".format(walk(entry.entries, here))
			return "<li{}>{}</li>".format(' class="keyed"' if entry.keys else "", out)

		menus = []
		for menu in self.menu.entries:
			anchor = github_anchor(menu.label, {})
			menus.append('<section class="menu-box">\n<h3 id="{}">{}</h3>\n<ul>\n{}\n</ul>\n</section>'.format(
				html.escape(anchor), label(menu), walk(menu.entries, [label(menu)])))

		out = ["<p>{}</p>\n".format(html.escape(spaced(w["menus_intro"], self.lang), quote=False))]
		out.append(self.heading(2, github_anchor(w["shortcuts"], {}), w["shortcuts"]))
		out.append('<table class="shortcuts">\n<thead><tr><th scope="col">{}</th><th scope="col">{}</th></tr></thead>\n<tbody>\n'.format(w["shortcut"], w["entry"]))
		for keys, path in shortcuts:
			out.append('<tr><td><kbd>{}</kbd></td><td>{}</td></tr>\n'.format(html.escape(keys), path))
		out.append("</tbody></table>\n")
		out.append(self.heading(2, github_anchor(w["all_menus"], {}), w["all_menus"]))
		out.append('<div class="menus">\n{}\n</div>\n'.format("\n".join(menus)))
		return "".join(out)


# ---------------------------------------------------------------------------------------------------------------------
# The pages.


def fill(template, values):
	"""Replaces each {{name}} of a template."""
	def value(match):
		if match[1] not in values:
			stop("a template asks for {{" + match[1] + "}}, which does not exist")
		return values[match[1]]
	return re.sub(r"\{\{([^{}]+)\}\}", value, template)


class Site:

	def __init__(self, folder):

		self.folder = folder
		self.manual = Manual()
		self.menus = read_menus()
		self.shown = {lang: set() for lang in languages}		# The screenshots, for each language.
		self.addresses = []										# The pages, {language: path}, for the sitemap.

		self.template = self.own("page.html")
		self.version = json.loads(read("files", "src", "package.json"))["version"]
		self.fingerprint = re.search(r"(?:[0-9A-F]{4} +){9}[0-9A-F]{4}", read("TECHNICAL.md"))[0]

	def own(self, name):
		return read("files", "website", name)

	def write(self, path, content):
		path = os.path.join(self.folder, path)
		os.makedirs(os.path.dirname(path), exist_ok=True)
		with open(path, "x", encoding="utf-8", newline="\n") as f:
			f.write(content)

	# What every page has: its head, the bar at its top and its foot.

	def page(self, lang, paths, kind, title, description, top, main):

		w = words[lang]
		path = paths[lang]
		other = next(other for other in languages if other != lang)

		def address(target):
			return html.escape(relative(target, path))

		alternates = "\n".join('<link rel="alternate" hreflang="{}" href="{}">'.format(code, html.escape(self.absolute(paths[of])))
			for code, of in [(code, code) for code in languages] + [("x-default", languages[0])])

		self.write(path, fill(self.template, {
			"lang": lang,
			"kind": kind,
			"title": html.escape(spaced(title, lang)),
			"description": html.escape(spaced(description, lang)),
			"canonical": html.escape(self.absolute(path)),
			"alternates": alternates,
			"picture": pages.site + "/social.png",
			"root": relative("site.css", path)[:-len("site.css")],
			"home": address(pages.home_folder[lang] + "index.html"),
			"manual": address(pages.manual_folder[lang] + "index.html"),
			"other": address(paths[other]),
			"other_lang": other,
			"other_language": words[other]["language"],
			"repository": pages.repository,
			"top": top,
			"main": main,
			**{"w." + name: html.escape(spaced(word, lang), quote=False) for name, word in w.items()},
		}))
		if paths not in self.addresses:
			self.addresses.append(paths)

	def absolute(self, path):
		"""The address of a page on the Web: that of its folder, for the first page of a folder."""
		return "{}/{}".format(pages.site, quote(re.sub(r"(^|/)index\.html$", r"\1", path)))

	# The list of the pages of the manual, beside each of them.

	def contents(self, lang, path, current):
		out = []
		for part in pages.parts:
			out.append('<details class="{}"{}>\n<summary>{}</summary>\n<ul>'.format(
				part["name"], " open" if current.part is part else "", html.escape(part["title"][lang], quote=False)))
			for page in self.manual.pages:
				if page.part is part:
					out.append("<li><a{}{}>{}</a></li>".format(
						attributes(href=relative(page.path(lang), path)),
						' aria-current="page"' if page is current else "",
						html.escape(spaced(page.titles[lang], lang), quote=False)))
			out.append("</ul>\n</details>")
		return (
			'<button class="open" type="button" popovertarget="contents">{0}</button>\n'
			'<nav id="contents" popover aria-label="{0}">\n'
			'<button class="close" type="button" popovertarget="contents" popovertargetaction="hide">{1}</button>\n'
			'<a class="all" href="{2}">{3}</a>\n{4}\n</nav>').format(
				words[lang]["contents"], words[lang]["close"],
				relative(pages.manual_folder[lang] + "index.html", path), words[lang]["all_pages"], "\n".join(out))

	def band(self, lang, above, title):
		return '<div class="band">\n<p>{}</p>\n<h1>{}</h1>\n</div>'.format(
			html.escape(above, quote=False), html.escape(spaced(title, lang), quote=False))

	def manual_pages(self):

		for number, page in enumerate(self.manual.pages):

			page.outline = {}
			before = self.manual.pages[number - 1] if number > 0 else None
			after = self.manual.pages[number + 1] if number + 1 < len(self.manual.pages) else None

			for lang in languages:

				w = words[lang]
				path = page.path(lang)
				writer = Writer(self.manual, self.menus, lang, path)
				text = writer.menus() if page.menus else writer.sections(page)
				page.outline[lang] = writer.outline
				self.shown[lang].update(writer.shown)

				main = ["<main>"]

				# Nibbler-NG starts in English: a French page that names menus says how to have them in French, unless its text does.

				if "menus_note" in w and page.names["en"] != "first-steps" and (page.menus or 'class="menu"' in text):
					main.append('<p class="note">{}</p>'.format(html.escape(w["menus_note"], quote=False)))

				if len(writer.outline) > 2:
					main.append('<nav class="outline" aria-label="{0}">\n<p>{0}</p>\n<ul>\n{1}\n</ul>\n</nav>'.format(w["on_this_page"], "\n".join(
						'<li class="level{}"><a href="#{}">{}</a></li>'.format(level, quote(anchor), content)
						for level, anchor, content in writer.outline)))

				main.append(text)

				if page.menus:
					origin = html.escape(w["origin_menus"], quote=False)
				else:
					section = page.sections[-1][0][lang] if len(page.sections) == 1 else next(
						versions[lang] for versions, _ in page.sections if versions[lang].doc == page.part["doc"])
					name = pages.docs[section.doc][lang]
					origin = html.escape(w["origin"], quote=False).format('<a href="{}/blob/main/{}#{}">{}</a>'.format(
						pages.repository, name, quote(section.anchor), name))
				main.append('<p class="origin">{}</p>'.format(origin))

				around = []
				for name, neighbour in (("previous", before), ("next", after)):
					if neighbour:
						around.append('<a class="{}" rel="{}" href="{}"><span>{}</span> {}</a>'.format(
							name, name[:4], relative(neighbour.path(lang), path), w[name],
							html.escape(spaced(neighbour.titles[lang], lang), quote=False)))
				main.append('<nav class="around" aria-label="{}, {}">\n{}\n</nav>\n</main>'.format(w["previous"], w["next"].lower(), "\n".join(around)))
				main.append(self.contents(lang, path, page))

				description = pages.descriptions[page.names["en"]][lang] if page.names["en"] in pages.descriptions else self.describe(text)

				self.page(lang, {of: page.path(of) for of in languages}, "manual " + page.part["name"],
					"{} - Nibbler-NG".format(page.titles[lang]), description,
					self.band(lang, page.part["title"][lang], page.titles[lang]),
					'<div class="columns">\n{}\n</div>'.format("\n".join(main)))

	def describe(self, text):
		"""The beginning of the text of a page, for the search engines."""
		text = re.sub(r"<(h\d|figure|pre|table)\b.*?</\1>", " ", text, flags=re.S)
		text = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"</(p|li)>", " ", text)))
		text = re.sub(r"\s+", " ", text).strip()
		return text if len(text) <= 160 else text[:157].rsplit(" ", 1)[0].rstrip(",:.") + "..."

	def manual_contents(self):

		paths = {lang: pages.manual_folder[lang] + "index.html" for lang in languages}

		for lang in languages:

			w = words[lang]
			path = paths[lang]
			writer = Writer(self.manual, self.menus, lang, path)
			writer.section = self.manual.introduction(lang)
			text = writer.body(writer.section.body)
			self.shown[lang].update(writer.shown)

			main = '<main class="cover">\n{}{}\n</main>'.format(text, self.table_of_contents(lang, path, True))

			self.page(lang, paths, "manual user", "{} - Nibbler-NG".format(w["manual"]), self.describe(text),
				self.band(lang, "Nibbler-NG " + self.version, w["manual_title"]), main)

	def table_of_contents(self, lang, path, with_sections):
		out = ['<div class="parts">']
		for part in pages.parts:
			out.append('<section class="{}">\n<h2 id="{}">{}</h2>\n<ul>'.format(
				part["name"], part["name"], html.escape(part["title"][lang], quote=False)))
			for page in self.manual.pages:
				if page.part is part:
					address = relative(page.path(lang), path)
					line = '<a href="{}">{}</a>'.format(address, html.escape(spaced(page.titles[lang], lang), quote=False))
					if with_sections and page.outline[lang]:
						line += "\n<ul>\n{}\n</ul>".format("\n".join('<li><a href="{}#{}">{}</a></li>'.format(address, quote(anchor), content)
							for _, anchor, content in page.outline[lang]))
					out.append("<li>{}</li>".format(line))
			out.append("</ul>\n</section>")
		return "\n".join(out + ["</div>"])

	# The home pages: home.en.html and home.fr.html, whose {{...}} are filled here.

	def home_pages(self):

		paths = {lang: pages.home_folder[lang] + "index.html" for lang in languages}

		for lang in languages:

			documentation = read(pages.docs["README"][lang])
			for fact in pages.facts[lang]:
				if fact not in documentation:
					stop("{} no longer says \"{}\", which the home page says too".format(pages.docs["README"][lang], fact))

			path = paths[lang]
			writer = Writer(self.manual, self.menus, lang, path)
			alternatives = {}
			for sections in self.manual.docs.values():
				for section in sections[lang]:
					for token in section.body:
						for child in token.children or []:
							if child.type == "image":
								alternatives[os.path.basename(child.attrGet("src"))] = (child.attrGet("src"), child.content)

			engines = self.engines(lang)
			values = {
				"version": self.version,
				"fingerprint": re.sub(r" +", " ", self.fingerprint),
				"repository": pages.repository,
				"root": relative("site.css", path)[:-len("site.css")],
				**self.elo(lang, engines),
				"parts": self.table_of_contents(lang, path, False),
				"manual": relative(pages.manual_folder[lang] + "index.html", path),
			}
			for page in self.manual.pages:
				values["page " + page.names["en"]] = relative(page.path(lang), path)
			for name, (address, version) in engines.items():
				values["engine " + name] = '<a href="{}">{}</a>{}'.format(html.escape(address), name, version and "\u00a0" + version)
			for name, (source, alt) in alternatives.items():
				values["screenshot " + name[:-len(".png")]] = writer.picture(source[len(screenshots) + 1:], alt)

			text = self.own("home.{}.html".format(lang))
			title = re.search(r"<!-- title: (.*?) -->\n", text)
			description = re.search(r"<!-- description: (.*?) -->\n", text)
			text = re.sub(r"(?<=>)[^<>]+(?=<)", lambda match: spaced(match[0], lang), text[description.end():])
			top, main = fill(text, values).split("<!-- main -->\n")

			# The commands of that list, such as those that install Nibbler-NG, must be on the home page as the README gives them.

			for command in re.findall(r"`([^`]+)`", " ".join(pages.facts[lang])):
				if html.escape(command, quote=False) not in main:
					stop("home.{}.html does not give the command \"{}\", which {} gives".format(lang, command, pages.docs["README"][lang]))

			self.page(lang, paths, "home", title[1], description[1], top.strip(), main.strip())

	def engines(self, lang):
		"""The engines that ENGINES.md links to their sites, each with that address and the version that Nibbler-NG has."""

		found = {}
		for anchor in ("engines-included", "extra-engines", "at-a-glance"):
			for token in self.manual.by_anchor[("ENGINES", anchor)][lang].body:
				if token.type == "inline":
					for name, address, version in re.findall(r"\[([\w-]+)\]\((https?://[^\s()]+)\)(?: (\d+(?:\.\d+)*))?", token.content):
						found.setdefault(name, (address, version))
		return found

	def elo(self, lang, engines):
		"""The table of ENGINES.md that gives the Elo of each engine, as bars on one scale, and its two ends."""

		section = self.manual.by_anchor[("ENGINES", "at-a-glance")][lang]
		rows, row = [], []
		for i, token in enumerate(section.body):
			if token.type in ("th_open", "td_open"):
				row.append(plain(section.body[i + 1]))
			elif token.type == "tr_close":
				rows.append(row)
				row = []
		start = next(i for i, row in enumerate(rows) if len(row) == 3 and row[1] == "Elo")
		scales = [(row[0], *(int(number) for number in re.findall(r"\d+", row[1]))) for row in rows[start + 1:]]
		low, high = 300, 3500				# The ends of the scale.
		out = []
		for name, first, last in scales:
			if name not in engines:
				stop("{} gives no link to the site of {}".format(pages.docs["ENGINES"][lang], name))
			out.append('<li><b><a href="{}">{}</a></b> <span>{}</span>\n<svg aria-hidden="true"><rect x="{:.2f}%" width="{:.2f}%" height="100%" rx="8"/></svg></li>'.format(
				html.escape(engines[name][0]), name, words[lang]["elo_from_to"].format(first, last),
				100 * (first - low) / (high - low), 100 * (last - first) / (high - low)))
		out.append('<li class="scale" aria-hidden="true"><svg>{}</svg></li>'.format("".join(
			'<text{} x="{:.2f}%" y="80%" text-anchor="{}">{}</text>'.format(
				' class="between"' if tick % 1000 == 0 else "",
				100 * (tick - low) / (high - low), "end" if tick == high else "middle", tick)
			for tick in range(500, high + 1, 500))))
		return {
			"elo": '<ul class="elo">\n{}\n</ul>'.format("\n".join(out)),
			"elo_low": str(min(first for _, first, _ in scales)),
			"elo_high": str(max(last for _, _, last in scales)),
		}

	# What comes with the pages.

	def files(self):

		shutil.copytree(os.path.join(here, "static"), self.folder, dirs_exist_ok=True)
		shutil.copytree(os.path.join(root, screenshots), os.path.join(self.folder, "screenshots"))

		for source, name in (
				("files/res/nibbler.svg", "nibbler.svg"),
				("files/res/nibbler-small.svg", "nibbler-small.svg"),
				("files/res/nibbler.png", "nibbler.png"),
				("files/src/nibbler.ico", "favicon.ico")):
			shutil.copyfile(os.path.join(root, source), os.path.join(self.folder, name))

		self.write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: {}/sitemap.xml\n".format(pages.site))

		out = ['<?xml version="1.0" encoding="UTF-8"?>',
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
		for paths in self.addresses:
			for lang in languages:
				out.append("<url>\n<loc>{}</loc>".format(html.escape(self.absolute(paths[lang]))))
				for of in languages:
					out.append('<xhtml:link rel="alternate" hreflang="{}" href="{}"/>'.format(of, html.escape(self.absolute(paths[of]))))
				out.append("</url>")
		self.write("sitemap.xml", "\n".join(out + ["</urlset>", ""]))

		# The page of the addresses that do not exist: it can be shown at any depth, so its links start at the root.

		self.write("404.html", fill(self.own("404.html"), {
			"{}.{}".format(lang, name): html.escape(word, quote=False) for lang in languages for name, word in words[lang].items()}))

	# Every screenshot of the repository is on the site, in the version of its language.

	def check_screenshots(self):
		for folder, _, names in os.walk(os.path.join(root, screenshots)):
			for name in names:
				name = os.path.relpath(os.path.join(folder, name), os.path.join(root, screenshots))
				for lang in languages:
					if os.path.dirname(name) in ("", lang) and name not in self.shown[lang]:
						stop("the screenshot {} is on no page of the {} version".format(name, words[lang]["language"]))


# ---------------------------------------------------------------------------------------------------------------------
# A last look at the result: every address of the site that a page gives must exist, down to the anchor.


class Addresses(HTMLParser):

	def __init__(self, content):
		super().__init__()
		self.ids = []
		self.addresses = []
		self.feed(content)

	def handle_starttag(self, tag, attrs):
		for name, value in attrs:
			if name == "id":
				self.ids.append(value)
			elif name in ("href", "src") and not (tag == "link" and "://" in value):
				self.addresses.append(value)


def check_addresses(folder):

	parsed = {}
	outside = set()

	for path, _, names in os.walk(folder):
		for name in names:
			if name.endswith(".html"):
				name = os.path.normpath(os.path.join(path, name))
				with open(name, encoding="utf-8") as f:
					parsed[name] = Addresses(f.read())

	for name, page in parsed.items():
		on_site = os.path.relpath(name, folder)
		if len(page.ids) != len(set(page.ids)):
			stop("{}: two sections have the same anchor".format(on_site))
		for address in page.addresses:
			parts = urlsplit(address)
			if parts.scheme:
				outside.add(address)
				continue
			base = folder if parts.path.startswith("/") else os.path.dirname(name)
			target = os.path.normpath(os.path.join(base, unquote(parts.path).lstrip("/"))) if parts.path else name
			if os.path.isdir(target):
				target = os.path.join(target, "index.html")
			if not os.path.isfile(target):
				stop("{}: {} does not exist".format(on_site, address))
			if parts.fragment and unquote(parts.fragment) not in parsed[target].ids:
				stop("{}: {} has no such section".format(on_site, address))

	return len(parsed), outside


def main():

	named = len(sys.argv) > 1
	folder = os.path.abspath(sys.argv[1]) if named else os.path.join(here, "dist")

	if named and os.path.exists(folder):
		stop("{} exists already: remove it first, or give another folder".format(folder))

	os.makedirs(os.path.dirname(folder), exist_ok=True)

	with tempfile.TemporaryDirectory(dir=os.path.dirname(folder)) as temporary:

		site = Site(os.path.join(temporary, "site"))
		site.manual_pages()
		site.manual_contents()
		site.home_pages()
		site.files()
		site.check_screenshots()
		number, outside = check_addresses(site.folder)

		if os.path.exists(folder):					# Only files/website/dist: the site built before goes with the temporary folder.
			os.rename(folder, os.path.join(temporary, "before"))
		os.rename(site.folder, folder)

	print("{}: {} pages, {} screenshots, {} addresses of other sites".format(
		folder, number, sum(len(shown) for shown in site.shown.values()), len(outside)))


if __name__ == "__main__":
	main()

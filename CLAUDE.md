# CLAUDE.md

A static, dependency-free web component, `<svg-browser>`, that lists the SVGs in a folder and, when a markdown file with the same basename exists, replaces the figure's labels and shows descriptions from it, in several languages. See `README.md` for usage.

## Layout

- `public/`: production. Exactly this folder is deployed to <https://madsh.github.io/svg-browser/>.
  - `svg-browser.js`: the whole component. It must stay a single file with no dependencies and no build step.
  - `index.html`: the example site, showing `examples/`. Its only figure, `EIF-blueprint`, is a copy of `test/4-archi-export`; when one changes, copy it to the other.
- `template/`: pages users copy. Both load the published component.
  - `figures.html`: for local folders. Its Content-Security-Policy blocks other servers, and `local-only` hides "Load site".
  - `figures-insecure.html`: no policy, for figures opened by URL. Otherwise keep the two alike.
- `test/`: figures, Cucumber scenarios and steps. Never deployed, and `public/` must not refer to it.
- `.github/workflows/deploy.yml`: tests every push to `main` and pull request, then deploys `main`. Needs the Pages source set to "GitHub Actions".

## Rules for production

- **Local data stays local.** The component must not send anything elsewhere, or load anything except the figures and texts the user or page chose. The policy in `figures.html` enforces this in the browser; don't loosen it. It can't stop a script from navigating the page away, so the component must never do that.
- The URL of `svg-browser.js` and the `src` and `local-only` attributes are a public interface: copies of the template exist outside this repo, and a deploy reaches all of them at once.

## Running

Serve the pages over HTTP. From `file://`, figures next to the page can't be read; pick a folder or open a URL.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# http://127.0.0.1:8000/public/             the example site
# http://127.0.0.1:8000/test/browse.html    the test figures, with the local component
```

Add `#name` to open a specific figure.

## Testing

```sh
npm install   # once
npm test      # all scenarios
npx bddgen && npx playwright test --grep "Danish"   # scenarios matching a name
```

Tests are Gherkin scenarios run by Playwright through `playwright-bdd`, in the installed Google Chrome. The config starts its own `python3` server on port 8123. All steps are in `test/steps.js`. `bddgen` generates specs into `.features-gen/` (git-ignored); never edit those.

There are four tests, each with its own figure and divided into rules:

- `1-loading`: figures from a local folder and from a repo on the web, texts from markdown replacing those in the SVG, translations, rereading after edits, and the protection in `figures.html`. Any visible "SVG …" label is a bug. In English the figure has no warnings.
- `2-validation`: the right warnings. The figure and markdown contain every mistake, with one check per rule. When adding a validation, add the mistake to the figure, a row to the table and one to the count.
- `3-navigation`: keyboard, narrative, mouse, and the panes.
- `4-archi-export`: an unchanged Archi export: finding its boxes and relations, and matching headings to them. Its markdown is real content about the European Interoperability Framework, with sources; the scenarios bring their own sample text, so it can be edited freely.

Put new scenarios in one of these rather than adding a file. Two figures without markdown support them: `2-validation-no-markdown.svg` and `1-loading-external-image.svg`, which is there for security: it refers to an image on another server, and the secure template must block it.

Scenarios on GitHub Pages visit the real `madsh.github.io` address, answered from `public/` without folder listings. Those with a local HTML file open a template as a `file://` page. The native folder dialog can't be automated, so check it by hand.

## How figures are found

Figures come from a *source*, an object with `name`, `list()` and `read(file)`:

- `folderSource`: a folder the user picks with `showDirectoryPicker` (Chrome, Edge). `filesSource` does the same from `<input webkitdirectory>` in other browsers. Subfolders are ignored. On a `file://` page the component starts empty until the user picks something.
- `pageSource`: the `.svg` links on a page, in any folder or on any site; links are not followed further. Markdown is looked for next to each SVG. If two links have the same file name, the first wins. Used for "Load site" and for `src`. Other sites must allow CORS, and the policy in `figures.html` blocks them.

What `src` can be:

- **A folder (`src="./"`)**: uses the listing `python3 -m http.server` generates, or the folder's `index.html` if there is one. Used by the template and `test/`, so don't add an `index.html` to `test/`.
- **A listing file**: needed on GitHub Pages, which generates no listings. After adding a figure to `public/examples/`, link it in `public/examples/index.html`.
- **Exactly `src="index.html"` (also the default) on `*.github.io`**: asks the GitHub contents API for the files next to the page, falling back to `index.html`. This assumes the site is deployed from the repo root, so this repo's own site doesn't use it.

## SVG files

There are two kinds. Any `id` outside `<defs>` makes a figure the second kind.

**Exported from Archi** (the main case). Used exactly as exported; never ask users to edit the file. In Archi's export dialog, "Render text as shapes" must be off (the option exists since Archi 5.2), and the viewBox on.

- The export has no ids or groups, only parts in drawing order: per box its filled body, outline, icon and name lines, then per relation its line, arrowhead and label.
- `findElements()` groups these and gives ids. A box is known by its name: "Data provider" is `data-provider`. A relation is known by the boxes its line starts and ends at: `data-provider--service-provider`. If several go the same way, the label is added: `a--b--label`.
- In dark mode these figures keep a white background, because Archi draws in black.
- The drawing must stay pixel-identical until a label is replaced, except that names are no longer clipped: in other fonts than Archi's, the clipping cuts off letters. A scenario checks this.
- It is only tested on boxes with one relation type. Nested boxes have code but no real export to test with; junctions and other unnamed shapes are skipped, and so are relations to them. Get a real export before extending it.

**With ids**, usually written by hand:

- Put the `id` on a `<g>` wrapping the shape and its `<text>`, not on the `<text>`. The label is the first `<text>` whose nearest ancestor with an id is that group. Groups can nest.
- Labels are set through `textContent`, so `<tspan>`s in a label are lost.
- Use theme variables with light fallbacks, e.g. `var(--ink,#1c1f24)`, `var(--muted,#5b6370)`, `var(--rule,#aab1ba)`. The component defines them for light and dark mode; the fallbacks apply when the SVG is opened directly.

For both: set a `viewBox`; root `width` and `height` are removed. Scripts, `foreignObject`, elements from other namespaces, `on*` attributes and `javascript:` links are stripped. Ids consist of letters (any language), digits, `_` and `-`.

## Markdown format

This is a small custom format, not full markdown. `test/4-archi-export.md` is the reference example for Archi, `test/3-navigation.md` for a figure with ids.

```markdown
---
title:
  en: English title
  da: Dansk titel
---

English narrative, with a link to a [box](#data-provider).

# Data provider
Describes the box with that name.

## Data provider → Service Provider
Describes the relation. `->` works too.

## Data provider → Service Provider: supports
The same, when several relations go from one to the other.

# New name {#data-provider}
With an id, the heading is a new name for the box.

# Narrativ {#narrative lang=da}
# Dataudbyder {#data-provider lang=da}
## leverer til {#data-provider--service-provider lang=da}
```

- Every `#` or `##` heading is an entry. `#` is a box or an item in a box; `##` is a relation.
- Without `{#id}`, the id is made from the heading the same way as from the names in an Archi figure. Links and translations always use the id.
- A relation heading with an arrow only identifies the relation; its label in the figure stays.
- The main language is English, unless the front matter has a line like `lang: da`. Everything without `lang=xx` is in the main language, which the figure opens in and other languages fall back to. Other languages, then also English, need `lang=xx`, and the heading level must match the entry in the main language. Where this file says English about texts, it means the main language.
- In a figure with ids, an English `##` entry needs a `target` that is an English `#` entry. Place it under its source box: the parser records the preceding `#` as `source`, though nothing uses that yet.
- `[text](#element-id)` links to an element in the figure. In the narrative it makes a presentation: each paragraph or list item is a step, → and ← (or Page Down and Page Up) move between them, and a light falls on the linked elements while the rest of the figure is shaded. Highlighting must never change the colour or size of elements, and is only for narrative steps. A selected element is identified by the heading in the text pane alone. A narrative without such links has no steps. In a description, the link opens that element.
- The step number is kept when the language changes, so translations of the narrative should have the same steps.
- Names (labels) should be unique within a figure, across boxes and relations (in Archi figures only boxes; relations may share a label), because the heading in the text pane is all that identifies a selected element. Shared names give a warning, checked in the language being shown.
- `[@key, part]` in a text cites a part of a source: a page, a heading, or something with a name, like `[@Blueprint, User-centric (principle)]`. `[@key]` cites all of it. An address in parentheses right after it links to the part; otherwise the citation links to the source. Put citations before the full stop.
- Citations follow Pandoc, and each must be on one line: `[see @a, page 3; also @b]`, `[-@a, page 3]`, which shows only the part, and `@a [page 3]` in a sentence. `\@` is an ordinary @. Two things are our own: the address after a citation, which applies to its last source, and the list of sources; Pandoc reads its sources from a bibliography. `@{key}` is not supported.
- Sources are listed once, at the end of the file under `# Sources`, as `- [@key]: source`. They belong to the whole file and all its languages. The key is also the label readers see, with the whole source as its tooltip, so choose short, readable ones like `EIF2017`. Write something after a link with a one-word title, as in `[ELAP](https://…), Joinup`: other markdown viewers hide a source that is only an address or such a link. The cited sources are listed below the text. The text at the mouse leaves citations out.
- `narrative` is a reserved id. The English narrative is the text before the first entry, never a heading.
- Supported body syntax: paragraphs, flat lists (`-`, `*` or `1.`), `**bold**`, `*italic*` or `_italic_`, `` `code` ``, links, and hard breaks (trailing `\` or two spaces). `\*` is an ordinary `*`, and `1\.` starts a line without making a list. Link URLs must start with `http(s)://`, `/`, `.` or `#`.
- Use LF line endings; CRLF breaks front matter parsing.

All warnings go in their own pane in the left menu, above the source, never among the texts. Its top edge can be dragged; the pane is never higher than its warnings need. Loading errors open the menu if it is collapsed. Each name in a warning links to its place in the markdown: `named()` holds the line, and `passage()` makes the `#:~:text=` address that browsers scroll to and highlight. Give new warnings names with lines too. `warnings()` finds them for the current figure in the current language only: mistakes in that language's entries, citations without a source, sources never cited (English), missing descriptions (English) or translations (other languages), and shared names. More than five missing descriptions or translations are counted as boxes and relations, with the names listed below. Missing texts fall back to English.

## Working in svg-browser.js

- `CSS` and `HTML` are single-quoted JS strings with backslash line continuations. Every line but the last must end in `\` with nothing after it, and single quotes must be escaped.
- The code is compact, mostly ES5 style (`var`, `function`, promise chains) inside one IIFE. Match it.
- State lives in `S` within `connectedCallback`: `els` (SVG elements by id), `db` (entries keyed `lang:id`), `found` (what `findElements` returned; empty for figures with ids), `names` (labels in the SVG), `titles`, `lang`, `sel`, `error`, `hasMd`, `step` (0 is the whole narrative).
- Flow: `open(source)` → `load(name)` → `sanitize` and `parse` → `buildLangMenu` → `setLang` → `show(id)`. Loading a figure resets the language to its main one, `S.main`.
- `refresh()` reads the markdown again on every click, Tab and Space, and redraws only if it changed, keeping language, step and element. The SVG is read again only when its figure is chosen in the list.
- `refreshList()` reads the list of figures again each time the collapsed left menu is opened.
- The URL hash is read only at startup; there is no `hashchange` listener.
- The keyboard works in two modes. Normally Tab cycles the figure's elements and Space shows the whole view; while a button or link has the focus, both work as usual. Escape switches between them, and is the only way for keyboard users to reach the buttons, so keep it.
- Everything renders in a shadow root, so use the local `$` helper, not `document.getElementById`. It only knows the UI's own elements, since a figure may have an element called "text" or "title".
- Text from markdown goes into `innerHTML`; keep passing it through `esc()` or `inline()`.
- The UI is in English only: warnings, notes, menus, buttons and ARIA labels, whichever language is chosen. Only the figure's own texts are translated.

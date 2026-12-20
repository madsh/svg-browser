# svg-browser

A web component that shows SVG figures. If a markdown file has the same name as a figure, its labels and descriptions are shown with it, in several languages.

Example: <https://madsh.github.io/svg-browser/>

## Figures from Archi

1. In Archi, export the view as SVG. Turn off **Render text as shapes** (Archi 5.2 or later) and turn on **Set viewBox bounds**.
2. Write a markdown file with the same name, using the names from Archi as headings:

   ```markdown
   # Data provider
   Description of the box.

   ## Data provider → Service Provider
   Description of the relation between them.

   # Dataudbyder {#data-provider lang=da}
   Dansk beskrivelse.
   ```

Texts without `lang=` are in English. If your main language is another one, say so at the top of the file. Then the figure opens in it, and English is marked with `lang=en`:

   ```markdown
   ---
   lang: da
   ---
   ```

Links and translations use an id made from the name: "Data provider" is `data-provider`, and the relation above is `data-provider--service-provider`.

You can export again at any time. Moving things around is fine; after renaming a box, change its headings too. The viewer lists texts that no longer match.

## Choosing figures

- **Load folder…** shows the `.svg` files directly in a folder on your computer, not those in its subfolders. The choice is forgotten when you reload the page.
- **Load site…** takes the address of any page that links to `.svg` files. Those files become the list of figures. Links to other pages are not followed. The server must allow other sites to read it (CORS), as GitHub Pages does.

## Editing

Save the `.md` file and click anywhere in the figure to see the change. To see changes to the `.svg` file, click the figure in the list. To see new figures in the list, close and open the left menu. In browsers other than Chrome and Edge, you may have to load a local folder again first.

Texts can have **bold**, *italic*, `code`, links, and bulleted or numbered lists. Other markdown, such as tables, smaller headings (`###`) and lists in lists, is not supported. Any markdown editor will do, but its preview shows things like `{#data-provider}` as plain text.

Mistakes in the markdown are listed at the bottom of the left menu. Click a name in one to open the file in a new tab, with the place highlighted if your browser supports it.

## Citing sources

List the sources once, at the end of the file. Cite them with `[@key, part]`, where the part can be a page, a heading or anything else that has a name:

```markdown
Services are designed for the needs of their users [@Blueprint, User-centric (principle)].
A base registry is authoritative [@EIF2017, page 37](https://example.org/eif.pdf#page=37).

# Sources

- [@Blueprint]: [The blueprint](https://example.org/blueprint), 2026
- [@EIF2017]: [The framework](https://example.org/eif), 2017
```

The key is the label readers see, as in "[Blueprint, User-centric (principle)]", so choose a short and readable one, without spaces. Point at it to see the whole source. The cited sources are listed below the text. A citation links to the address in parentheses, or else to the source. All languages share the same list.

Citations are written as in [Pandoc](https://pandoc.org/MANUAL.html#citation-syntax):

| Write | Shown as |
|---|---|
| `[see @EIF2017, page 37; also @Blueprint]` | [see EIF2017, page 37; also Blueprint] |
| `@EIF2017 [page 37] says` | EIF2017 [page 37] says |

## Presenting a figure

The text at the top of the markdown file is the narrative. Link to elements in the figure by their id to turn it into a presentation:

```markdown
- The story starts in [step A](#a).
- It [moves on](#a-b) to [step B](#b).
```

Each list item or paragraph is a step. Press → and ← to move between steps, or use a presentation remote. A light falls on the elements linked in the current step, and the rest of the figure is shaded. Escape returns to the whole narrative.

## Mouse

Point at an element to see its description next to the mouse. Click it to keep the description in the text pane.

## Keyboard

| Key | Does |
|---|---|
| ← → | Previous or next step in the narrative |
| ↑ ↓ | Previous or next figure in the list |
| Tab, Shift+Tab | Next or previous element in the figure, with its description |
| − + | Close or open the left menu |
| Space | Back to the whole figure and its narrative |
| Escape | The same; press it again to reach the buttons with Tab |

## Use it on your own computer

Copy one of the templates, and open it in your browser from the File menu or by double-clicking:

| Template | Use it for | Protection |
|---|---|---|
| [`figures.html`](template/figures.html) | A folder on your computer | The browser blocks requests to other servers |
| [`figures-insecure.html`](template/figures-insecure.html) | Figures on web pages, by URL. Folders work too | None beyond the viewer's own code |

### What `figures.html` protects against

The page fetches one thing from the internet, the viewer script from GitHub Pages, so GitHub can see that your IP address requested it. The `Content-Security-Policy` line makes the browser block other requests, including images that a figure refers to, so your files are not sent.

Two limits: links in your texts open the site they point to when you click them, and the policy can't stop a script from sending the whole page to another address. The viewer doesn't do that, but you rely on the published script staying trustworthy.

### With a local web server

To list a folder automatically, without picking it, put the template in the folder and run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000/figures.html>. To show another folder, change `src`, for example `src="docs/figures/"`. If the folder has its own `index.html`, only the figures linked from it are shown. Without `--bind 127.0.0.1`, others on your network can read the folder.

## Development

```sh
npm install
npm test
```

The published files are in `public/`. Pushing to `main` runs the tests and then deploys that folder. See [CLAUDE.md](CLAUDE.md) for the figure and markdown formats.

## License

Copyright (c) 2026 Mads Hjorth. Licensed under the [EUPL 1.2](LICENSE).

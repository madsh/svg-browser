---
name: import
description: Import diagrams from a website as SVG and markdown files for svg-browser, so that the texts can be edited. Summarises what the site says, and can then either go deep, with AI texts citing external sources, or add an AI translation. Use when asked to import, copy or recreate figures, diagrams or architecture views from a URL, or to deepen or translate an imported figure.
---

# Import figures

Makes a folder with one `.svg` and one `.md` per figure, following "SVG files" (the kind with ids) and "Markdown format" in `CLAUDE.md`. Read those first. The files are a first version: from then on the user edits them.

## Marks for AI texts

Every text you write begins with a mark and the model that wrote it, so that the user can see what to check:

| Mark | Used for |
|---|---|
| `**AI Summary** [@Claude-Opus-5.5]: …` | What the site itself says (step 4) |
| `**AI Alternative** [@Claude-Opus-5.5]: …` | Texts from external sources (step 8) |
| `**AI Translation** [@Claude-Opus-5.5]: …` | A summary in another language (step 9) |

- The marks are in English, whatever the language of the text. Each description gets one. The narrative gets one, at the start of its first step and not on a line of its own, as that would be a step too.
- The key is the model writing that text, so use your own name and version. If you don't know them for certain, ask the user. Never guess, and never copy the model from this example or from texts already in the file.
- List each model once under `# Sources`, after the other sources, with name, exact ID, maker and the month it was used: `- [@Claude-Opus-5.5]: Claude Opus 5.5 (claude-opus-5-5), Anthropic, AI model, used December 2026`.
- A model is never evidence. Every statement still needs a citation to the site or an external source.
- The user approves a text by deleting the mark and the citation of the model after it. When no text cites the model any more, the viewer says "Source is never cited", and its source can be deleted too. Tell the user this in the report.

## 0. Ask what to do

Ask these first, together, with AskUserQuestion. Leave out what the user has already said.

1. **How much?**
   - **Initial import** (default): a single source, the site itself: the page and the pages it links to for its boxes. Each text is a short AI summary of what the site says, and what the site doesn't describe stays empty.
   - **Initial import and translation:** the same, and then an AI translation into one more language (step 9).
   - **Go deep:** the initial import, and then AI alternatives with citations to external sources (step 8). It takes much longer, and the user has to check the texts.
2. **What is the main language?** English is the default. The figure opens in it, and other languages fall back to it. If the site is in another language, say so in the question: the summaries are written in the main language, but names stay as on the site.

If a translation is wanted, also ask into which language.

The initial import always comes first. If the files exist already, go straight to step 8 or 9.

Steps 1 and 2 change nothing. Don't make any files before the user has agreed in step 2.

## 1. Look at the site

- Find the diagrams, whether they are SVG or pictures, and where the texts about them are. Look at each picture.
- Find the terms for reuse, and read them. Note limits on the number of figures or the amount of text.
- Read only the pages needed, at a gentle pace. If the site refuses, stop and say so.
- In a report from Archi, each view is a PNG with an image map (`<area coords>`) that gives the position of every box, and each element has its own page with a text. Also read the properties table on that page, where the definition may be instead, and the pages of the relations, which are linked from the view's table of relationships. Notes about the model itself, such as a relation being converted, are not descriptions. The routes of the lines are only in the picture.

## 2. Agree with the user

Suggest a few figures, two or three the first time, and show for each:

- its boxes and relations, and which of them have a text on the site
- which texts become descriptions, and which become the narrative (see step 4)
- names you would have to make up, such as for arrows without a label
- which version of the picture to use, if there are several: names must fit on one line in their box
- the main language and the language of the site, if they differ
- one finished summary as a sample
- what will be lost or missing, including the warnings to expect
- what the terms for reuse allow, also if the result is published

Then wait for a yes.

## 3. Make the SVG

If the site has an SVG that may be used, keep the drawing and only add the ids. Otherwise redraw the picture:

- Use the pixel coordinates of the largest version of the picture, and a `viewBox` cropped to the drawing. Use shapes and text only, never the picture itself.
- A name is one line, so make the type smaller when a name is too long for its box. The component doesn't wrap names in figures with ids.
- If the same name is used in several places, keep it, and put the name of the box around it in the id: `health-benefits`. Tell the user about the warnings.
- If a text speaks of several boxes as one, such as "the six main areas", a `<g id>` around them lets a link light them all. Tell the user, as it adds a box.
- Draw large boxes first, so that the boxes inside them can be clicked.
- A box is `<g id="data-holder">`: its shape, then its name as the first `<text>`, then any other text. Only the first text can be replaced from the markdown.
- A relation is `<g id="from--to">`: first the line again, transparent, 24 wide and with `pointer-events="stroke"`, so it is easy to hit, then the line and its ends. Draw arrowheads as paths in the group.
- Parts that only illustrate, such as notes, get no id.
- If the colours of the original carry meaning, keep them as fixed colours, with dark fixed text on them. Otherwise use theme colours with fallbacks, as also for everything drawn directly on the background: `--ink` for text and boxes, `--muted` for lines, `--rule` for faint parts, `--panel` for the inside of boxes, `--warn` for an accent.
- Leave out step numbers and decoration that belong to the page.
- Add a comment with the address of the original.

## 4. Make the markdown

- Summarise what the site says about each part in one to three plain sentences, in the main language, beginning with `**AI Summary**` as above. Keep the exceptions and limits that matter. Copy names word for word.
- **Never make up a description.** Add nothing that the site doesn't say, not even what is well known, and don't correct it: report mistakes instead. Other sources belong in step 8 only. If the site has no text about a part, write the heading and nothing below it. The viewer then lists it as missing.
- A text about one part is the description of that part. A text about how parts work together is a step in the narrative, as a list item. Link the words that name a part to it.
- Say so if a link depends on your interpretation, for example when the text and the figure use different names.
- If the main language isn't English, put it in the front matter, as `lang: xx`. Texts in the main language need no `lang=`.
- Every box and relation needs a heading. Names should be unique, so when you name relations yourself, make each name different, such as "Jurisdiction specialises Legal Act". Keep names the original repeats. Relations need `target`.
- List the page under `# Sources`, and cite the part of it that each text summarises, before the full stop: `[@Site, Structure, 2](https://…#structure)`.
- If a source is only an address or a link with a one-word title, write the name of the site after it: `- [@ELAP]: [ELAP](https://…), Joinup`. Other markdown viewers hide it otherwise.

## 5. Put them in a folder

Use `imported/<site>/`, never `public/`, since everything there is published. Number the file names if the order matters. Never overwrite files that exist, as the user may have edited them: use a new folder.

## 6. Check

Serve the repo and open the folder with "Load site…" in `public/`, in Chrome through Playwright:

- The only warnings are the ones agreed in step 2.
- No text is wider than its box (compare `getBBox()`).
- The steps of the narrative light up the right parts.
- It can be read in dark mode.
- Compare each figure with the original in one picture, side by side, and look at it.
- Read each summary again against the part of the page it cites, and remove whatever the page doesn't say.
- Every text has a mark with a model, and every model is listed as a source.

## 7. Report

Give the address to enter in "Load site…". List what is missing, what you named or interpreted yourself, which texts were hard to summarise, and what the terms mean for publishing. Don't commit.

After an initial import, offer to go deep or to translate.

## 8. Go deep

Agree with the user first. Suggest the kinds of sources, show one finished text as a sample, and propose one part of the figure to begin with, about 15 boxes. Do the next part only when the user is happy with the style.

**Find sources**

- Prefer the primary ones: laws, standards, official guidance and the owner's own glossary. Use encyclopedias where nothing else fits. Search results only lead to sources; they are not sources.
- Open each source and read the part you cite. Never cite from memory or from a search summary.
- Check that it is the version in force, and note its version and date.
- Don't put anything from the user's own files in a search unless they agree.

**Write**

- Put the text in an empty section, or as a paragraph of its own below the text that is there. Never change a text that exists, and read the file again just before writing.
- Begin each text with `**AI Alternative**` as above.
- Two to four sentences in plain words, in the main language: what it is, and who must do what. Keep the exceptions that matter, such as "as a rule".
- Every statement needs a citation with the exact part, before the full stop: `[@Key, section 7]`. Add each source to `# Sources` with title, version and link.
- A box that only groups others gets a short text with links to them.
- If there is no good source, leave the section empty and say so. Don't fill it with something general.

**Check**

- Read each text again against its source, and remove whatever the source doesn't say.
- Every source link answers, and no citation lacks a source. Open each text in the viewer.

**Report** where the meaning of a name is your own guess, which sources have later amendments that you haven't read, and which boxes are still empty. Remind the user that "No description" disappears as soon as there is a text, approved or not.

## 9. Translate

Only for a single-source import. If the file has texts from step 8, don't translate it: say why, and stop. They are marked `AI Alternative`, or `AI suggestion` in older files, and cite other sources than the site, also after the mark is deleted. A translation would put them into one more language.

Translate from the main language into the one language the user chose, in the same file:

- Add the title to the front matter, and the entries after those of the original, before `# Sources`. Use the same ids and heading levels, and `lang=xx`.
- The narrative is `# Name {#narrative lang=xx}`. Keep the same steps in the same order, as the step number is kept when the language changes.
- Translate the names in the headings too. Names must still be unique, and fit on one line in their box.
- Keep links, citations and their addresses. Sources are listed once, for all languages. Keep names of laws, products and organisations, unless they have an official translation.
- Translate what is there. Don't add, shorten, explain or correct. A section without a text gets a heading only.
- Begin with `**AI Translation**` as above, in place of `**AI Summary**` and its model.
- Never change the texts in the main language, or a translation that exists already.

Check in the viewer, in the new language: no warnings about missing translations or entries, no names wider than their box, and each narrative step lights the same parts as in the original. Report words you were unsure of, and that the terms for reuse may treat a translation differently from a copy.

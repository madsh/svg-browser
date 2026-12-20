Feature: Loading figures and their texts

  # The labels in 1-loading.svg all start with "SVG", and differ from those in 1-loading.md.
  # 2-validation-no-markdown.svg has no markdown file.

  Rule: Figures can come from a local folder

    Scenario: A local HTML file
      Given I open the local HTML file "figures.html"
      Then the title is "Load a folder to see its figures"
      When I pick the folder "test" in a browser without folder access
      Then the source is "file://…/test/"
      When I choose the figure "1-loading"
      Then the figure "1-loading" is shown
      And the title is "Title from markdown"
      And there are no warnings

    Scenario: The demo on GitHub Pages
      Given I open the demo on GitHub Pages
      When I pick the folder "test"
      Then the source is "file://…/test/"
      When I choose the figure "1-loading"
      Then the figure "1-loading" is shown
      And the title is "Title from markdown"
      And there are no warnings

  Rule: Figures can come from a repo on the web

    Scenario: The demo on GitHub Pages starts with its own examples
      Given I open the demo on GitHub Pages
      Then the source is "https://madsh.github.io/svg-browser/examples/index.html"
      When I choose the figure "EIF-blueprint"
      Then the figure "EIF-blueprint" is shown

    Scenario: A long address is cut after the site, and shown in full with the mouse over it
      Given I open the demo on GitHub Pages
      Then the source takes one line, with all of "madsh.github.io" visible
      When I drag the edge of the menu pane 80 pixels to the left
      Then the source takes one line, with all of "madsh.github.io" visible
      And the source is "https://madsh.github.io/svg-browser/examples/index.html"

    Scenario: The demo on GitHub Pages loads the SVG files a page links to
      Given I open the demo on GitHub Pages
      And the page "https://docs.example/guide.html" links to "figures/1-loading.svg, other.html, /figures/2-validation-no-markdown.svg"
      When I open the URL "https://docs.example/guide.html"
      Then the source is "https://docs.example/guide.html"
      And the list of figures is "1-loading, 2-validation-no-markdown"
      And the title is "Title from markdown"
      And there are no warnings

    Scenario: A local HTML file loads the SVG files a page links to
      Given I open the local HTML file "figures-insecure.html"
      And the page "https://docs.example/guide.html" links to "figures/1-loading.svg, other.html, /figures/2-validation-no-markdown.svg"
      When I open the URL "https://docs.example/guide.html"
      Then the source is "https://docs.example/guide.html"
      And the list of figures is "1-loading, 2-validation-no-markdown"
      And the title is "Title from markdown"
      And there are no warnings

    Scenario: A page that can't be read leaves the current figures in place
      Given I open the demo on GitHub Pages
      When I choose the figure "EIF-blueprint"
      And I open the URL "https://unreachable.example/"
      Then there is a warning about "https://unreachable.example/"
      And the source is "https://madsh.github.io/svg-browser/examples/index.html"
      And the figure "EIF-blueprint" is shown

  Rule: Text comes from the markdown and replaces the text in the SVG

    Scenario: The title and the labels
      Given I open the figure "1-loading"
      Then the title is "Title from markdown"
      And "a" has the label "Markdown A"
      And "a-b" has the label "Markdown relation"
      And "b" has the label "Markdown B"
      And the narrative says "Narrative from markdown."

    Scenario Outline: The description of <id>
      Given I open the figure "1-loading"
      When I click on "<id>"
      Then the description heading is "<heading>"
      And the description says "<description>"

      Examples:
        | id  | heading           | description                                |
        | a   | Markdown A        | Description of A from markdown.            |
        | a-b | Markdown relation | Description of the relation from markdown. |
        | b   | Markdown B        | Description of B from markdown.            |

    Scenario: Without markdown, the SVG keeps its own labels and the title is the file name
      Given I open the figure "2-validation-no-markdown"
      Then the title is "2-validation-no-markdown"
      And "a" has the label "Box A"

  Rule: Texts can be formatted with the shortcuts of a markdown editor

    Background:
      Given the file "1-loading.md" says
        """
        # Box A {#a}

        A text.
        """
      And I open the figure "1-loading"

    Scenario Outline: Formatting: <what>
      Given I edit "1-loading.md" from "A text." to "<markdown>"
      When I choose the figure "1-loading"
      And I click on "a"
      Then the description is formatted as "<html>"

      Examples:
        | what                     | markdown                                 | html                                                       |
        | bold                     | A **bold** word.                         | A <strong>bold</strong> word.                              |
        | italic                   | An *italic* and _another_ word.          | An <em>italic</em> and <em>another</em> word.              |
        | code                     | Use `a*b*c` and `@media`.                | Use <code>a*b*c</code> and <code>@media</code>.            |
        | italic in bold           | **All *of* it**                          | <strong>All <em>of</em> it</strong>                        |
        | HTML in code             | `<b>`                                    | <code>&lt;b&gt;</code>                                     |
        | not italic               | 2 * 3 * 4 in a_file_name                 | 2 * 3 * 4 in a_file_name                                   |
        | an ordinary star         | \\*not italic\\*                         | *not italic*                                               |
        | an address is unchanged  | See https://docs.example/_a_/*b*         | See https://docs.example/_a_/*b*                           |

    Scenario: An address with underscores still works in a link
      Given I edit "1-loading.md" from "A text." to "*See [this](https://docs.example/_a_/b).*"
      When I choose the figure "1-loading"
      And I click on "a"
      Then the description says "See this."
      And the link "this" goes to "https://docs.example/_a_/b"

    Scenario: Numbered lists, also with blank lines between the items
      Given the file "1-loading.md" says
        """
        # Box A {#a}

        1. First
        2. *Second*

        3. Third

        - A bullet

        4. Fourth

        The law is from
        2024. It is new.
        """
      When I choose the figure "1-loading"
      And I click on "a"
      Then the description has the parts
        | ol from 1 | First, Second, Third                 |
        | ul        | A bullet                             |
        | ol from 4 | Fourth                               |
        | p         | The law is from 2024. It is new.     |

  Rule: Citations in the texts point to a part of a source

    # Each source is listed once in the markdown, and used in all languages. A citation says
    # which part of it: a page, a heading or something else with a name.

    Background:
      Given the file "1-loading.md" says
        """
        The narrative links to [box A](#a) [@Report, page 3].

        # Box A {#a}

        First claim [@Law, Article 3]. Second claim [@Report, User-centric (principle)](https://docs.example/report.html#user) [@Law].

        # Box B {#b}

        A claim without a source.

        # Kasse A {#a lang=da}

        En påstand [@Report, side 3].

        # Sources

        - [@Report]: [The report](https://docs.example/report.html), 2026
        - [@Law]: A law without a link
        """
      And I open the figure "1-loading"

    Scenario: A citation shows the key of the source and the part
      When I click on "a"
      Then the description says "First claim [Law, Article 3]. Second claim [Report, User-centric (principle)] [Law]."

    Scenario: Each cited source is listed once below the text, in the order of the markdown
      When I click on "a"
      Then the sources are
        | Report | The report, 2026     |
        | Law    | A law without a link |

    Scenario: A citation links to the part if it has an address, and else to the source
      Then the citation "Report, page 3" links to "https://docs.example/report.html"
      When I click on "a"
      Then the citation "Report, User-centric (principle)" links to "https://docs.example/report.html#user"

    Scenario Outline: Citations are written as in Pandoc: <what>
      Given I edit "1-loading.md" from "A claim without a source." to "<markdown>"
      When I choose the figure "1-loading"
      And I click on "b"
      Then the description says "<text>"

      Examples:
        | what                          | markdown                                        | text                                           |
        | several sources               | A claim [@Law, Article 3; @Report, p. 4].       | A claim [Law, Article 3; Report, p. 4].               |
        | words before the source       | A claim [see @Law, Article 3; also @Report].    | A claim [see Law, Article 3; also Report].            |
        | words after the source        | A claim [@Report, pp. 4-6, 9 and elsewhere].    | A claim [Report, pp. 4-6, 9 and elsewhere].         |
        | a key in the sentence         | As @Report says, it is so.                      | As Report says, it is so.              |
        | a key in the sentence, part   | See @Report [p. 4].                             | See Report [p. 4].                      |
        | only the part                 | A claim [-@Report, p. 4].            | A claim [p. 4].                    |
        | a source that is not listed   | A claim [@Law; @other, p. 1].                   | A claim [Law; @other, p. 1].                     |
        | special characters            | A & B [see Q&A in @Law, §3 & 4].                | A & B [see Q&A in Law, §3 & 4].                  |
        | not an e-mail address         | Write to me@report.example or \\@Report.        | Write to me@report.example or @Report.         |
        | not a link                    | By [@someone](https://docs.example/someone).    | By @someone.                                   |

    Scenario: The text at the mouse keeps the key of a source in a sentence
      Given I edit "1-loading.md" from "A claim without a source." to "As @Report [p. 4] says [@Law]."
      When I choose the figure "1-loading"
      And I click outside the elements
      And I click on "b"
      Then the description says "As Report [p. 4] says [Law]."
      When I move the mouse away from the elements
      And I move the mouse over "b"
      Then the description at the mouse is "As Report says." with the heading "Box B"

    Scenario: The whole source is the tooltip of its key
      When I click on "a"
      Then the tooltip on "Report" is "The report, 2026"
      And the tooltip on "Law" is "A law without a link"

    Scenario: A text without citations has no list of sources
      When I click on "b"
      Then the description says "A claim without a source."
      And no sources are listed

    Scenario: The list of sources is not an element in the figure
      Then the warnings are
        | No description: a-b |

    Scenario: A translation uses the same sources
      When I choose the language "da"
      And I click on "a"
      Then the description says "En påstand [Report, side 3]."
      And the sources are
        | Report | The report, 2026 |

    Scenario: The sources of the narrative are not a step
      Then the sources are
        | Report | The report, 2026 |
      When I press "ArrowRight" 3 times
      Then the current step is "The narrative links to box A [Report, page 3]."

    Scenario: The text at the mouse leaves out citations, as they can't be clicked there
      When I move the mouse over "a"
      Then the description at the mouse is "First claim. Second claim." with the heading "Box A"

  Rule: Texts are translated where possible, and in English where not

    # Danish lacks box B. German has only box A and the label of the relation.

    Background:
      Given I open the figure "1-loading"

    Scenario: Danish texts are used when they exist
      When I choose the language "da"
      Then the title is "Titel fra markdown"
      And "a" has the label "Dansk A"
      And "a-b" has the label "Dansk relation"
      And the narrative says "Narrativ fra markdown."

    Scenario: The selected description follows the language
      When I click on "a"
      Then the description says "Description of A from markdown."
      When I choose the language "da"
      Then the description heading is "Dansk A"
      And the description says "Beskrivelse af A fra markdown."

    Scenario: A box without a translation falls back to English
      When I choose the language "da"
      And I click on "b"
      Then "b" has the label "Markdown B"
      And the description heading is "Markdown B"

    Scenario: A title and narrative without a translation fall back to English
      When I choose the language "de"
      Then "a" has the label "Deutsch A"
      And the title is "Title from markdown"
      And the narrative says "Narrative from markdown."

    Scenario: A translated label without a translated description
      When I choose the language "de"
      And I click on "a-b"
      Then the description heading is "Deutsche Relation"
      And the description says "Description of the relation from markdown."

    Scenario: The language menu is in English, whichever language is chosen
      When I choose the language "da"
      Then the language menu lists "English, Danish, German"

    Scenario: Edits to the markdown keep the chosen language
      When I choose the language "da"
      And I edit "1-loading.md" from "Beskrivelse af A fra markdown." to "En bedre beskrivelse."
      And I click on "a"
      Then the description says "En bedre beskrivelse."
      And the title is "Titel fra markdown"

  Rule: A markdown file can have another main language than English

    Background:
      Given the file "1-loading.md" says
        """
        ---
        lang: da
        title:
          da: Dansk titel
          en: English title
        ---

        Dansk narrativ.

        # Boks A {#a}

        Dansk beskrivelse af A.

        ## Fører til {#a-b target=b}

        Dansk beskrivelse af relationen.

        # Boks B {#b}

        Dansk beskrivelse af B.

        # Box A {#a lang=en}

        English description of A.

        # Extra {#extra lang=en}
        """
      And I open the figure "1-loading"

    Scenario: The figure opens in its main language, without warnings
      Then the title is "Dansk titel"
      And "a" has the label "Boks A"
      And the narrative says "Dansk narrativ."
      And there are no warnings
      And the language menu lists "Danish, English"

    Scenario: English is a translation, and what it lacks falls back to the main language
      When I choose the language "en"
      Then the title is "English title"
      And "a" has the label "Box A"
      And "b" has the label "Boks B"
      And the narrative says "Dansk narrativ."
      And the warnings are
        | Id not found in the SVG: extra    |
        | No Danish entry: extra            |
        | No translation: narrative, a-b, b |

    Scenario: The next figure opens in English again
      When I choose the figure "3-navigation"
      Then the language menu lists "English, Danish"

  Rule: The markdown is read again on every click, so edits show without reloading the page

    Background:
      Given I open the figure "1-loading"

    Scenario: Clicking an element
      When I click on "a"
      Then the description says "Description of A from markdown."
      When I edit "1-loading.md" from "Description of A" to "A better description"
      And I click on "a"
      Then the description says "A better description from markdown."

    Scenario: Clicking outside the elements
      When I edit "1-loading.md" from "arkdown" to "ARKDOWN"
      And I click outside the elements
      Then the title is "Title from mARKDOWN"
      And "b" has the label "MARKDOWN B"
      And the narrative says "Narrative from mARKDOWN."

    Scenario: Clicking the figure in the list
      When I edit "1-loading.md" from "Title from" to "New title from"
      And I choose the figure "1-loading"
      Then the title is "New title from markdown"

    Scenario: The markdown has been deleted
      When I delete "1-loading.md"
      And I click on "a"
      Then there is the warning 'No markdown file: 1-loading.md'
      And "a" has the label "SVG label A"

    Scenario: The server has stopped
      When the server stops
      And I click on "a"
      Then the description says "Description of A from markdown."
      And there are no warnings

  Rule: The list of figures is read again when the left menu is closed and opened

    Scenario: Figures have been added and removed
      Given the folder contains "1-loading, 3-navigation"
      And I open the figure "3-navigation"
      Then the list of figures is "1-loading, 3-navigation"
      Given the folder contains "2-validation, 2-validation-no-markdown, 3-navigation"
      When I toggle the menu
      And I toggle the menu
      Then the list of figures is "2-validation, 2-validation-no-markdown, 3-navigation"
      And the figure "3-navigation" is shown
      When I choose the figure "2-validation"
      Then the title is "A figure with every mistake"

    Scenario: The step in the narrative is kept, also when the keyboard is used
      Given the folder contains "1-loading, 3-navigation"
      And I open the figure "3-navigation"
      When I press "ArrowRight"
      Given the folder contains "1-loading, 2-validation, 3-navigation"
      When I press "-"
      And I press "+"
      Then the list of figures is "1-loading, 2-validation, 3-navigation"
      And the current step is "The story starts in step A."

    Scenario: A figure has been saved in a local folder
      Given I open the demo on GitHub Pages
      When I pick the folder "test"
      Then the source is "file://…/test/"
      And the list of figures does not include "new-figure"
      When I save a new figure "new-figure" in the picked folder "test"
      And I toggle the menu
      And I toggle the menu
      Then the list of figures includes "new-figure"
      When I choose the figure "new-figure"
      Then the figure "new-figure" is shown

    Scenario: The server has stopped
      Given the folder contains "1-loading, 3-navigation"
      And I open the figure "3-navigation"
      When the server stops
      And I toggle the menu
      And I toggle the menu
      Then the list of figures is "1-loading, 3-navigation"
      And there are no warnings

  Rule: For security, the secure local HTML file sends nothing from the computer

    # 1-loading-external-image.svg is here for security reasons. It refers to an image on
    # another server, so just opening it could tell that server who is looking at the figure.
    # The secure template must block that.

    # Uses template/figures.html as it is. The published script is replaced by
    # public/svg-browser.js, so the tests cover the code that is about to be deployed.

    Scenario: Local figures and texts are shown
      Given I open the local template with the figure "1-loading"
      Then the title is "Title from markdown"
      And "a" has the label "Markdown A"
      And there are no warnings

    Scenario: Security - an image in a figure cannot contact another server
      Given I open the local template with the figure "1-loading-external-image"
      Then "a" has the label "Box A"
      And the only internet request is "https://madsh.github.io/svg-browser/svg-browser.js"

    Scenario: Security - a folder opened from a local file is not sent anywhere
      Given I open the local HTML file "figures.html"
      When I pick the folder "test" in a browser without folder access
      And I choose the figure "1-loading-external-image"
      Then "a" has the label "Box A"
      And I can only load a folder
      And the only internet request is "https://madsh.github.io/svg-browser/svg-browser.js"
      And the browser blocks sending data to other servers

  Rule: The published site

    Scenario: The front page shows the example
      Given I open the site at "index.html"
      Then the figure "EIF-blueprint" is shown
      And the title is "Roles in digital public services"
      And "legislator" has the label "Legislator"
      And there are no warnings

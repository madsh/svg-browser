Feature: Validation

  # 2-validation.svg and 2-validation.md contain every mistake the viewer looks for.
  # Each rule is checked on its own. The counts make sure there are no other warnings.

  Rule: The English texts must fit the figure

    Background:
      Given I open the figure "2-validation"

    Scenario Outline: <rule>
      Then there is the warning '<warning>'

      Examples:
        | rule                                            | warning                                      |
        | The narrative has no heading                    | Reserved id used in English: narrative       |
        | Every entry belongs to an element in the figure | Id not found in the SVG: ghost               |
        | Every relation has a box as target              | Target is not a box: a-b → nobody, b-c → none |
        | Every link points to an element in the figure   | Link to unknown id: nowhere                  |
        | Every citation has a source                     | No source for the citation: missing          |
        | Every source is cited                           | Source is never cited: unused                |
        | Every element has a description                 | No description: b-c, c                       |
        | Every name is unique                            | The name "Box" is used more than once: a, b  |

    Scenario: There are no other warnings
      Then there are 8 warnings

  Rule: A translation must fit the figure and the English texts

    Background:
      Given I open the figure "2-validation"
      When I choose the language "da"

    Scenario Outline: <rule>
      Then there is the warning '<warning>'

      Examples:
        | rule                                            | warning                                         |
        | Every entry belongs to an element in the figure | Id not found in the SVG: extra                  |
        | Every entry has an English entry                | No English entry: extra                         |
        | Boxes and relations are the same as in English  | Wrong heading level: a-b                        |
        | Every link points to an element in the figure   | Link to unknown id: ingensteds                  |
        | Every citation has a source                     | No source for the citation: mangler             |
        | Every English text is translated                | No translation: title, narrative, b, ghost      |
        | Every name is unique                            | The name "Kasse" is used more than once: a, b-c |

    Scenario: There are no other warnings, and none about the English texts
      Then there are 7 warnings

  Rule: A figure must have a markdown file

    Background:
      Given I open the figure "2-validation"

    Scenario: The markdown file is missing
      When I choose the figure "2-validation-no-markdown"
      Then there is the warning 'No markdown file: 2-validation-no-markdown.md'
      And there are 1 warnings

  Rule: A figure that follows the rules has no warnings

    Background:
      Given I open the figure "2-validation"

    Scenario: No mistakes
      When I choose the figure "1-loading"
      Then the title is "Title from markdown"
      And there are no warnings

    Scenario: The warnings follow the language
      When I choose the figure "1-loading"
      Then the title is "Title from markdown"
      When I choose the language "da"
      Then the warnings are
        | No translation: b |
      When I choose the language "de"
      Then the warnings are
        | No translation: title, narrative, a-b, b |
      When I choose the language "en"
      Then there are no warnings

  Rule: Warnings are listed in the left menu and open the markdown

    Scenario Outline: The pane is above the source in a <size> window
      Given the window is <height> pixels high
      And I open the figure "2-validation"
      Then the warnings are in the left menu, between the figures and the source

      Examples:
        | size | height |
        | tall | 900    |
        | low  | 320    |

    Scenario: A long list of missing descriptions is counted, with the names below
      Given the file "3-navigation.md" says
        """
        # First step {#a}
        ## Leads to {#a-b target=b}
        # Step B {#b}
        ## Ends in {#b-c target=c}
        # Step C {#c}
        """
      When I open the figure "3-navigation"
      Then the only warning is
        """
        No description: narrative, 3 boxes, 2 relations

        – First step
        – Step B
        – Step C

        – Leads to
        – Ends in
        """

    Scenario: Many warnings do not hide the current figure in the list
      Given the window is 520 pixels high
      And I open the figure "2-validation"
      Then there are 8 warnings
      And the current figure is visible in the list

    Scenario Outline: Clicking a name in a warning opens the markdown at its place: <place>
      Given I open the figure "2-validation"
      When I choose the language "<language>"
      And I click on "<name>" in the warning '<warning>'
      Then a new tab shows the file "2-validation.md"
      And it is scrolled to "<text>" and highlights it
      And the figure "2-validation" is shown

      Examples:
        | place                    | language | warning                                         | name         | text                                   |
        | a heading                | en       | Id not found in the SVG: ghost                  | ghost        | # Ghost {#ghost}                       |
        | a relation               | en       | Target is not a box: a-b → nobody, b-c → none   | a-b → nobody | ## Relation {#a-b target=nobody}       |
        | a reserved id            | en       | Reserved id used in English: narrative          | narrative    | # Narrative {#narrative}               |
        | a link                   | en       | Link to unknown id: nowhere                     | nowhere      | [something missing](#nowhere)          |
        | a citation               | en       | No source for the citation: missing             | missing      | [@missing, page 1]                     |
        | a source                 | en       | Source is never cited: unused                   | unused       | - [@unused]: A source that no text refers to. |
        | a heading without a text | en       | No description: b-c, c                          | b-c          | ## Other relation {#b-c}               |
        | one of two names         | en       | The name "Box" is used more than once: a, b     | b            | # Box {#b}                             |
        | a translated heading     | da       | No English entry: extra                         | extra        | # Kun på dansk {#extra lang=da}        |
        | what is to be translated | da       | No translation: title, narrative, b, ghost      | b            | # Box {#b}                             |

    Scenario: A name without a place in the markdown opens the top of the file
      Given I open the figure "2-validation"
      When I click on "c" in the warning "No description: b-c, c"
      Then a new tab shows the file "2-validation.md"
      And it is not scrolled

    Scenario: The right heading is found, also when others contain the same text
      Given the file "3-navigation.md" says
        """
        # Step A and more {#b}

        Text.

        ## Step A

        Text.

        # Step A

        Text.
        """
      When I open the figure "3-navigation"
      And I click on "step-a" in the warning "Id not found in the SVG: step-a"
      Then the link was to "# Step A" after "Text." and before "Text."

    Scenario: Names in a long warning are links too
      Given the file "3-navigation.md" says
        """
        # First step {#a}
        ## Leads to {#a-b target=b}
        # Step B {#b}
        ## Ends in {#b-c target=c}
        # Step C {#c}
        """
      When I open the figure "3-navigation"
      Then the links in the warnings are "narrative, First step, Step B, Step C, Leads to, Ends in"

    Scenario: Clicking a warning also works for a local folder
      Given I open the demo on GitHub Pages
      When I pick the folder "test"
      And I choose the figure "2-validation"
      And I click on "b-c" in the warning "No description: b-c, c"
      Then a new tab shows the file "2-validation.md"

    Scenario: A warning is not a link when there is no markdown file
      Given I open the figure "2-validation-no-markdown"
      Then the warning "No markdown file: 2-validation-no-markdown.md" is not a link

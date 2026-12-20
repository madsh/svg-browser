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

    Scenario: Clicking a warning opens the markdown file in a new tab
      Given I open the figure "2-validation"
      When I choose the language "da"
      And I click on the warning "No English entry: extra"
      Then a new tab shows the file "2-validation.md"
      And the figure "2-validation" is shown

    Scenario: Clicking a warning also works for a local folder
      Given I open the demo on GitHub Pages
      When I pick the folder "test"
      And I choose the figure "2-validation"
      And I click on the warning "No description: b-c, c"
      Then a new tab shows the file "2-validation.md"

    Scenario: A warning is not a link when there is no markdown file
      Given I open the figure "2-validation-no-markdown"
      Then the warning "No markdown file: 2-validation-no-markdown.md" is not a link

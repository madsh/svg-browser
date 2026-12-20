Feature: Navigation

  # The figure has three boxes in a row, two relations and a narrative in three steps.

  Rule: The keyboard

    # Left and right: steps in the narrative. Up and down: figures in the list.
    # Tab: elements in the figure. Space: back to the whole view.
    # Minus and plus: close and open the menu.

    Background:
      Given I open the figure "3-navigation"

    Scenario: Up and down change the figure
      When I press "ArrowUp"
      Then the figure "2-validation-no-markdown" is shown
      And the title is "2-validation-no-markdown"
      When I press "ArrowDown"
      Then the figure "3-navigation" is shown
      And the title is "Narrative in three steps"

    Scenario: The list stops at the first figure
      When I press "ArrowUp" 10 times
      Then the figure "1-loading" is shown

    Scenario: The list stops at the last figure
      When I press "ArrowDown" 10 times
      Then the figure "4-archi-export" is shown

    Scenario: Tab moves the focus through the elements and shows their descriptions
      When I press "Tab"
      Then the focus is on "a"
      And the description heading is "Step A"
      When I press "Tab"
      Then the focus is on "a-b"
      And the description says "Description of the relation from A to B."
      When I press "Shift+Tab"
      Then the focus is on "a"

    Scenario: Tab cycles from the last element to the first, without the whole view
      When I press "Tab" 5 times
      Then the focus is on "c"
      When I press "Tab"
      Then the focus is on "a"
      When I press "Shift+Tab"
      Then the focus is on "c"

    Scenario: Tab from a step in the narrative removes the shade
      When I press "ArrowRight"
      Then "a" is highlighted
      When I press "Tab"
      Then the focus is on "a"
      And nothing is highlighted

    Scenario: A figure without markdown shows the element's label as heading
      When I choose the figure "2-validation-no-markdown"
      And I press "Tab"
      Then the focus is on "a"
      And the description heading is "Box A"

    Scenario: Tab continues from an element that was clicked
      When I click on "b"
      Then the focus is on "b"
      When I press "Tab"
      Then the focus is on "b-c"

    Scenario: Space returns to the whole view and the narrative
      When I press "Tab" 2 times
      And I press "Space"
      Then the focus is on the whole view

    Scenario: Space also ends a step in the narrative
      When I press "ArrowRight" 2 times
      And I press "Space"
      Then the focus is on the whole view

    Scenario: Minus closes the menu and plus opens it
      When I press "-"
      Then only the menu button is left of the menu
      When I press "-"
      Then only the menu button is left of the menu
      When I press "+"
      Then the menu is open
      When I press "+"
      Then the menu is open

    Scenario: Plus works on keyboards where it needs Shift
      When I press "-"
      And I press "Shift++"
      Then the menu is open

    Scenario: The keys work right after choosing a figure with the mouse
      When I choose the figure "3-navigation"
      And I press "Tab"
      Then the focus is on "a"
      When I press "Space"
      Then the focus is on the whole view

    Scenario: The buttons can be reached with the keyboard
      When I press "Escape"
      Then the menu button has the focus
      When I press "Space"
      Then only the menu button is left of the menu
      When I press "Space"
      Then the menu is open
      When I press "Tab"
      Then the button "1-loading" has the focus
      When I press "Escape"
      And I press "Tab"
      Then the focus is on "a"

  Rule: The narrative is a presentation

    # Each paragraph or list item in the narrative is a step. Links such as [step A](#a)
    # point to elements in the figure. A step shines a light on them and shades the rest.

    Background:
      Given I open the figure "3-navigation"

    Scenario: The whole narrative is shown first, with nothing highlighted
      Then the title is "Narrative in three steps"
      And the narrative has 3 steps
      And the text pane shows only the narrative
      And no step is current
      And nothing is highlighted
      And there are no warnings

    Scenario: The arrow keys step forward and back
      When I press "ArrowRight"
      Then the current step is "The story starts in step A."
      And "a" is highlighted
      When I press "ArrowRight"
      Then the current step is "It moves on to step B."
      And "a-b, b" is highlighted
      When I press "ArrowLeft"
      Then the current step is "The story starts in step A."
      And "a" is highlighted
      When I press "ArrowLeft"
      Then no step is current
      And nothing is highlighted

    Scenario: Highlighting does not change the elements
      When I notice how the elements look
      And I press "ArrowRight"
      Then "a" is highlighted
      And the elements look the same as before

    Scenario: Stepping stops at the last step
      When I press "ArrowRight" 5 times
      Then the current step is "It ends in step C."
      And "c" is highlighted
      When I press "ArrowLeft"
      Then the current step is "It moves on to step B."

    Scenario: A presentation remote works too
      When I press "PageDown"
      Then "a" is highlighted
      When I press "PageUp"
      Then nothing is highlighted

    Scenario: Escape returns to the whole narrative
      When I press "ArrowRight" 2 times
      And I press "Escape"
      Then no step is current
      And nothing is highlighted

    Scenario: Clicking a step goes to it
      When I click on the text "It ends in"
      Then the current step is "It ends in step C."
      And "c" is highlighted

    Scenario: The presenter can look at an element and continue
      When I press "ArrowRight"
      And I click on "c"
      Then the description heading is "Step C"
      And nothing is highlighted
      When I press "ArrowRight"
      Then the current step is "It moves on to step B."
      And "a-b, b" is highlighted

    Scenario: Changing language keeps the step
      When I press "ArrowRight" 2 times
      And I choose the language "da"
      Then the current step is "Den fortsætter til trin B."
      And "a-b, b" is highlighted

    Scenario: Typing in the address field does not change the step
      When I press "ArrowRight"
      And I type in the address field and press "ArrowRight"
      Then the current step is "The story starts in step A."

    Scenario: A link in a description opens the element it points to
      When I click on "b"
      And I click on the text "step A"
      Then the description heading is "Step A"

    Scenario: Clicking outside the elements brings the narrative back
      When I click on "b"
      Then the description heading is "Step B"
      When I click outside the elements
      Then the narrative has 3 steps

    Scenario: A figure without links in its narrative has no steps
      When I choose the figure "1-loading"
      Then the figure "1-loading" is shown
      When I press "ArrowRight"
      Then no step is current
      And nothing is highlighted

  Rule: Pointing at an element shows its description at the mouse

    Background:
      Given I open the figure "3-navigation"

    Scenario: Pointing at an element shows its description next to the mouse
      When I move the mouse over "a"
      Then the description at the mouse is "Description of step A." with the heading "Step A"
      And it is next to the mouse on "a"
      When I move the mouse over "a-b"
      Then the description at the mouse is "Description of the relation from A to B." with the heading "Leads to"
      And it is next to the mouse on "a-b"

    Scenario: It disappears when the mouse leaves the element
      When I move the mouse over "a"
      And I move the mouse away from the elements
      Then there is no description at the mouse

    Scenario: Pointing does not change the text pane
      When I move the mouse over "a"
      Then the narrative has 3 steps

    Scenario: Clicking moves the description to the text pane
      When I move the mouse over "a"
      And I click on "a"
      Then there is no description at the mouse
      And the description says "Description of step A."

    Scenario: The description is in the chosen language
      When I choose the language "da"
      And I move the mouse over "a"
      Then the description at the mouse is "Beskrivelse af trin A." with the heading "Trin A"

    Scenario: It stays inside a small window
      Given the window is 200 pixels high
      When I toggle the text
      And I move the mouse over "c"
      Then the description at the mouse is "Description of step C." with the heading "Step C"
      And it is next to the mouse on "c"

    Scenario: It works with the text pane collapsed
      When I toggle the text
      And I move the mouse over "a"
      Then the description at the mouse is "Description of step A." with the heading "Step A"

    Scenario: It works during the narrative, also on shaded elements
      When I press "ArrowRight"
      And I move the mouse over "c"
      Then the description at the mouse is "Description of step C." with the heading "Step C"
      When I press "ArrowRight"
      Then there is no description at the mouse
      And the current step is "It moves on to step B."

    Scenario: An element without a description shows nothing
      When I choose the figure "2-validation-no-markdown"
      Then the figure "2-validation-no-markdown" is shown
      And the title is "2-validation-no-markdown"
      When I move the mouse over "a"
      Then there is no description at the mouse

  Rule: The left menu can be collapsed

    Scenario: The menu collapses completely and opens again
      Given I open the figure "3-navigation"
      Then the menu is open
      When I toggle the menu
      Then only the menu button is left of the menu
      And the figure "3-navigation" is shown
      When I toggle the menu
      Then the menu is open

    Scenario: On a small screen the menu starts closed, to leave room for the figure
      Given the window is as small as a phone
      And I open the figure "3-navigation"
      Then the figure "3-navigation" is shown
      And only the menu button is left of the menu
      When I toggle the menu
      Then the menu is open

    Scenario: The language button stays in place when the menu collapses
      Given I open the figure "3-navigation"
      Then the language button is in the top right corner
      When I toggle the menu
      Then only the menu button is left of the menu
      And the language button is in the top right corner
      When I choose the language "da"
      Then the title is "Narrativ i tre trin"

    Scenario: The title stays clear of the buttons
      Given I open the figure "3-navigation"
      Then the title is below the buttons at the top
      When I toggle the menu
      And I toggle the text
      Then only the menu button is left of the menu
      And the title is below the buttons at the top

    Scenario: An error opens the menu, so that the warning is seen
      Given the page "https://slow.example/" answers with an error after the menu is closed
      When I open the figure "3-navigation"
      And I open the URL "https://slow.example/"
      And I toggle the menu
      Then only the menu button is left of the menu
      When the page answers
      Then the menu is open
      And there is a warning about "Could not load https://slow.example/"

  Rule: The text pane is on the right and can be collapsed

    Background:
      Given I open the figure "3-navigation"

    Scenario: The text is to the right of the figure
      Then the text is to the right of the figure

    Scenario: A long text scrolls up and down, but never sideways
      Given the window is 130 pixels high
      When I edit "3-navigation.md" from "Description of step A." to "See https://example.com/a_long_address_without_any_spaces_that_is_much_wider_than_the_text_pane_and_has_to_be_broken."
      And I click on "a"
      Then the text scrolls up and down only
      And the text reaches the bottom of the window

    Scenario: The text pane collapses completely and opens again
      When I notice how wide the figure is
      And I toggle the text
      Then only the text button is left of the text
      And the figure is wider than before
      And the language button is in the top right corner
      When I toggle the text
      Then the narrative has 3 steps

    Scenario: The two panes collapse independently
      When I toggle the text
      Then the menu is open
      When I toggle the menu
      And I toggle the text
      Then only the menu button is left of the menu
      And the narrative has 3 steps

    Scenario: The text pane stays collapsed when the figure changes
      When I toggle the text
      And I press "ArrowUp"
      Then the figure "2-validation-no-markdown" is shown
      And only the text button is left of the text

  Rule: The width of the panes can be changed

    Background:
      Given the window is 800 pixels high
      And I open the figure "3-navigation"
      Then the menu pane is 220 pixels wide
      And the text pane is 320 pixels wide

    Scenario: Dragging the edge of the left menu
      When I drag the edge of the menu pane 60 pixels to the right
      Then the menu pane is 280 pixels wide
      And the text pane is 320 pixels wide
      When I drag the edge of the menu pane 100 pixels to the left
      Then the menu pane is 180 pixels wide

    Scenario: Dragging the edge of the text pane
      When I drag the edge of the text pane 60 pixels to the left
      Then the text pane is 380 pixels wide
      And the menu pane is 220 pixels wide
      When I drag the edge of the text pane 100 pixels to the right
      Then the text pane is 280 pixels wide

    # The window is 1000 pixels wide, and a pane takes 40% of it at most.
    Scenario: A pane can't become too small or push the figure away
      When I drag the edge of the menu pane 700 pixels to the right
      Then the menu pane is 400 pixels wide
      When I drag the edge of the menu pane 390 pixels to the left
      Then the menu pane is 140 pixels wide
      When I drag the edge of the text pane 600 pixels to the left
      Then the text pane is 400 pixels wide
      When I drag the edge of the text pane 390 pixels to the right
      Then the text pane is 200 pixels wide

    Scenario: The width is kept when a pane is collapsed and opened
      When I drag the edge of the text pane 60 pixels to the left
      And I toggle the text
      Then only the text button is left of the text
      When I toggle the text
      Then the text pane is 380 pixels wide

    Scenario: The keys still work on the figure after dragging
      When I drag the edge of the menu pane 60 pixels to the right
      And I press "ArrowRight"
      Then the current step is "The story starts in step A."
      And the menu pane is 280 pixels wide

    Scenario: The width can be changed with the keyboard
      When I move the keyboard focus to the edge of the text pane
      And I press "ArrowLeft"
      Then the text pane is 340 pixels wide
      And no step is current

  Rule: The height of the warnings can be changed

    # At first they take 35% of the window at most. The menu is narrow, so that they are long.

    Background:
      Given the window is 600 pixels high
      And I open the figure "2-validation"
      When I drag the edge of the menu pane 80 pixels to the left
      Then the warning pane is 210 pixels high

    Scenario: Dragging the edge of the warnings
      When I drag the edge of the warning pane 60 pixels up
      Then the warning pane is 270 pixels high
      When I drag the edge of the warning pane 100 pixels down
      Then the warning pane is 170 pixels high

    Scenario: The warnings can't become too low or hide the list of figures
      When I drag the edge of the warning pane 180 pixels down
      Then the warning pane is 52 pixels high
      When I drag the edge of the warning pane 500 pixels up
      Then the list of figures is at least 60 pixels high
      And the warnings are in the left menu, between the figures and the source

    Scenario: The height is kept, but is never more than the warnings need
      When I drag the edge of the warning pane 60 pixels up
      And I choose the figure "2-validation-no-markdown"
      Then the figure "2-validation-no-markdown" is shown
      And the warning pane is no higher than its text
      When I drag the edge of the warning pane 5 pixels up
      And I choose the figure "3-navigation"
      Then the edge of the warning pane is hidden
      When I choose the figure "2-validation"
      Then the warning pane is 270 pixels high

    Scenario: The height can be changed with the keyboard
      When I move the keyboard focus to the edge of the warning pane
      And I press "ArrowUp"
      Then the warning pane is 230 pixels high
      And the figure "2-validation" is shown

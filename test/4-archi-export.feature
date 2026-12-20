Feature: Figures exported from Archi

  # 4-archi-export.svg is an unchanged export with "Render text as shapes" turned off. It has
  # no ids, so boxes are known by their names, and relations by the boxes they connect.
  # The markdown is given here, so 4-archi-export.md can be edited freely.

  Background:
    Given the file "4-archi-export.md" says
      """
      ---
      title:
        en: Service provision
        da: Levering af services
      ---

      - A [service consumer](#service-consumer) expresses [demand and feedback](#service-consumer--service-provider) to the [service provider](#service-provider).
      - A [policy maker](#policy-maker) has [authority](#policy-maker--data-provider) over the [data provider](#data-provider).

      # Service Provider

      Description of the service provider.

      ## Service Consumer → Service Provider

      Description of the demand and feedback.

      # Data provider

      Description of the data provider.

      ## Policy maker -> Data provider

      Description of the authority.

      # Maker of policies {#policy-maker}

      Description of the policy maker, with a new name.

      # Tjenesteudbyder {#service-provider lang=da}

      Beskrivelse af tjenesteudbyderen.

      # Offentlig eller privat dataudbyder {#data-provider lang=da}

      Beskrivelse af dataudbyderen.

      ## efterspørgsel {#service-consumer--service-provider lang=da}

      Beskrivelse af efterspørgslen.
      """

  Rule: The export is used as it is

    Scenario: The boxes and relations are found, and the drawing is unchanged
      Given I open the figure "4-archi-export"
      When I delete "4-archi-export.md"
      And I click on "designer"
      Then there is the warning 'No markdown file: 4-archi-export.md'
      And the figure has 23 elements
      And "service-consumer" has the label "Service Consumer"
      And "policy-maker--data-provider" has the label "Authority"
      When I press "Space"
      Then the figure looks exactly like the file "4-archi-export.svg"

    Scenario: Names drawn as shapes give a warning that tells what to do
      Given the names in "4-archi-export.svg" are drawn as shapes
      When I open the figure "4-archi-export"
      Then there is the warning 'No named elements in the SVG. When exporting from Archi, turn off "Render text as shapes"'

    Scenario: Black lines and names can be read in dark mode
      Given the computer uses dark mode
      When I open the figure "4-archi-export"
      Then the figure has a "white" background
      When I choose the figure "1-loading"
      Then the figure "1-loading" is shown
      And the figure has a "transparent" background

  Rule: Headings are matched to boxes and relations by name

    Scenario: A heading with the name of a box describes the box
      Given I open the figure "4-archi-export"
      When I click on "service-provider"
      Then the description heading is "Service Provider"
      And the description says "Description of the service provider."

    Scenario Outline: A heading with two names describes the relation between them
      Given I open the figure "4-archi-export"
      When I click on "<id>"
      Then the description heading is "<label>"
      And the relation is "<relation>"
      And the description says "<description>"

      Examples:
        | id                                 | label               | relation                            | description                             |
        | service-consumer--service-provider | Demand and feedback | Service Consumer → Service Provider | Description of the demand and feedback. |
        | policy-maker--data-provider        | Authority           | Maker of policies → Data provider   | Description of the authority.           |

    Scenario: Several relations between the same boxes are told apart by their labels
      Given I edit "4-archi-export.svg" from "M129 82 L178 42" to "M129 100 L381 100"
      And I edit "4-archi-export.md" from "## Service Consumer → Service Provider" to "## Service Consumer → Service Provider: Needs"
      When I open the figure "4-archi-export"
      And I click on "service-consumer--service-provider--needs"
      Then the description heading is "Needs"
      And the description says "Description of the demand and feedback."

  Rule: Markdown works as in other figures

    Scenario: Names can be changed and translated, and are wrapped to fit the box
      Given I open the figure "4-archi-export"
      Then "policy-maker" has the label "Maker of policies"
      When I choose the language "da"
      Then "service-provider" has the label "Tjenesteudbyder"
      And the labels of "service-provider" stay clear of the icon
      And "data-provider" has the label "Offentlig eller privat dataudbyder"
      And the labels of "data-provider" stay clear of the icon
      When I click on "service-consumer--service-provider"
      Then the description heading is "efterspørgsel"
      And the relation is "Service Consumer → Tjenesteudbyder"
      When I choose the language "en"
      Then "data-provider" has the label "Data provider"

    Scenario: The narrative highlights boxes and relations
      Given I open the figure "4-archi-export"
      When I press "ArrowRight"
      Then "service-consumer, service-consumer--service-provider, service-provider" is highlighted

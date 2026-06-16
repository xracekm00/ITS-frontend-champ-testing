Feature: Team management

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Týmy" page

  @known-bug
  Scenario: Admin cannot add a new team without specifying a name
    When I fill in "Název týmu" with ""
    And I fill in "Poznámka" with ""
    And I click "Přidat tým"
    Then a validation error is displayed indicating that the "Název týmu" field is required

  [@known-bug]
  Scenario: Admin cannot add a team with the name of an already existing team
    Given team with name "A muži" already exists
    When I fill in "Název týmu" with "A muži"
    And I fill in "Poznámka" with ""
    And I click "Přidat tým"
    Then a validation error is displayed indicating a duplicate team name

  Scenario: Admin adds a new team with a unique name and a note shared with another team
    When I fill in "Název týmu" with "Tí lepší"
    And I fill in "Poznámka" with "Kategorie starší přípravky"
    And I click "Přidat tým"
    Then a team with name "Tí lepší" and note "Kategorie starší přípravky" is displayed in the team list

  Scenario: Admin deletes a team from the team list
    Given team "Starší žáci" exists
    When I click "Smazat" in the row with "Starší žáci" in the "Název týmu" column
    Then the team "Starší žáci" is not displayed in the team list

  Scenario: Admin renames a team
    When I click "Upravit" in the row with "Mladší žáci" in the "Název týmu" column
    And I fill in "Název týmu" with "Nejmladší žáci"
    And I click "Potvrdit"
    Then the team "Nejmladší žáci" is displayed instead of "Mladší žáci" in the team list

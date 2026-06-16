Feature: Member management

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Členové" page

# Done
  Scenario: Admin adds a new member with required fields
    Given member "Janko Mrkvicka" does not exist
    When I click "Přidat nového člena"
    And I fill in "Jméno" with "Janko"
    And I fill in "Příjmení" with "Mrkvicka"
    And I click "Přidat člena"
    Then I am on the member detail page for "Janko Mrkvicka"
# Done
  @known-bug
  Scenario: Admin cannot add a member that already exists
    Given member "Janko Mrkvicka" already exists
    When I click "Přidat nového člena"
    And I fill in "Jméno" with "Janko"
    And I fill in "Příjmení" with "Mrkvicka"
    And I click "Přidat člena"
    Then a validation error is displayed indicating a duplicate member
# Done
  @known-bug
  Scenario Outline: Admin cannot add member with invalid format in <field> field
    When I click "Přidat nového člena"
    And I fill in "Jméno" with "Janko"
    And I fill in "Příjmení" with "Mrkvicka"
    And I fill in "<field>" with "<invalid_value>"
    And I click "Přidat člena"
    Then a validation error is displayed for the "<field>" field
    And "Janko Mrkvicka" is not in the members list

    Examples:
      | field              | invalid_value |
      | Rodné číslo        | abc123        |
      | Primární telefon   | abc123        |
      | Sekundární telefon | abc123        |
      | Primární email     | abc123        |
      | Sekundární email   | abc123        |
# Done
  Scenario: Admin changes details about a member
    Given member "Janko Mrkvicka" exists
    When I open the detail of member "Janko Mrkvicka"
    And I fill in "Sekundární telefon" with "+421908908908"
    And I click "Uložit člena"
    Then I see "Změny byly uloženy" by the "Uložit člena" button
# Done
  Scenario: Admin permanently deletes a member
    Given member "Janko Mrkvicka" exists
    When I open the detail of member "Janko Mrkvicka"
    And I click on "Trvale odstranit člena" button
    Then I am on the "Členové" page
    And "Janko Mrkvicka" is not in the members list

  # ZATIAL SKIP, NEVIEM TO SPRAVIT
  Scenario Outline: Admin cannot assign member to team with invalid date input
    Given member "Janko Mrkvicka" exists
    When I open the detail of member "Janko Mrkvicka"
    And I select "A muži" from the "Název týmu" dropdown
    And I fill in the "Od" field with "<od_value>"
    And I fill in the "Do" field with "<do_value>"
    And I click the plus button
    Then the team "A muži" does not appear in the member's team history

    Examples:
      | od_value    | do_value   | reason                 |
      |             |            | missing date           |
      | 01/01/20001 |            | invalid date format    |
      | 01/01/2000  | 01/01/1999 | "Do" earlier than "Od" |

# Done
  Scenario: Admin assigns member to a team
    Given member "Janko Mrkvicka" exists
    When I open the detail of member "Janko Mrkvicka"
    And I select "B muži" from the "Název týmu" dropdown
    And I fill in the "Od" field with "01/01/2023"
    And I click the plus button
    Then the team "B muži" appears in the member's team history
# Done
  Scenario: Admin removes a member from a team
    Given member "Janko Mrkvicka" exists
    And member "Janko Mrkvicka" is assigned to team "B muži"
    When I open the detail of member "Janko Mrkvicka"
    And I click the minus button in the row with "B muži" in the "Název týmu" column
    Then the team "B muži" does not appear in the member's team history
# Done
  @known-bug
  Scenario: Deleted team should not appear in member's team assignments
    Given member "Janko Mrkvicka" is assigned to team "B muži"
    When I navigate to the "Týmy" page
    And I click the "Smazat" button in the row with "B muži" in the "Název týmu" column
    And I navigate back to the "Členové" page
    Then the team "B muži" is not displayed in the "Týmy" column for member "Janko Mrkvicka"

# ********************* Searching and Filtering ********************* #
# Done
  Scenario: Admin filters members by first name
    When I type "Jan" in the first name filter field
    Then only members with first name containing "Jan" are displayed
    And members with first name not containing "Jan" are not displayed
# Done
  Scenario: Admin filters members by last name
    When I type "Novák" in the last name filter field
    Then only members with last name containing "Novák" are displayed
    And members with last name not containing "Novák" are not displayed
# Done
  Scenario: Admin filters members by member status
    When I select "Aktivní" from the "Stav" dropdown filter
    Then only members with status "Aktivní" are displayed
    And members with status "Neaktivní" are not displayed
# Done
  Scenario: Admin filters members by team name substring (case-insensitive)
    When I type "a mu" in the team filter field
    Then only members assigned to a team whose name contains "a mu" are displayed
    And members not containing "a mu" in the team filter field are not displayed
    And the filtering is case-insensitive
# Done
  Scenario: Admin filters members by year of birth with valid input
    When I type "2" in the year of birth filter field
    Then only members with "2" in their year of birth are displayed
    And members not containing "2" in their year of birth are not displayed
# Done
  Scenario: Admin filters members by email
    When I type "ako" in the email filter field
    Then only members with "ako" in their email are displayed
    And members not containing "ako" in their email are not displayed

# I will not test filtering by phone number, because the logic is the same as for email

# ********************* Multiple Filters ********************* #

# Done
  Scenario: Admin combines name and status filters
    When I type "Jan" in the first name filter field
    And I select "Aktivní" from the "Stav" dropdown filter
    Then only members with first name containing "Jan" and status "Aktivní" are displayed
    And members with first name containing "Jan" but status "Neaktivní" are not displayed

# ********************* Correct system behavior ********************* #
# Done
  Scenario: Member assigned to multiple teams appears once in filtered list
    Given member "Janko Mrkvicka" is assigned to teams "A muži" and "Mladší žáci"
    When I type "A" in the team filter field
    Then member "Janko Mrkvicka" is displayed exactly once

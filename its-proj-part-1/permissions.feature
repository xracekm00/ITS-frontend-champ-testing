Feature: Role-based access and permissions

# ********************* ADMIN ********************* #

  Scenario: ADMIN user can access all pages
    Given I am logged in as "admin@example.cz" with password "admin"
    Then I can navigate to the "Můj účet" page
    And I can navigate to the "Členové" page
    And I can navigate to the "Týmy" page
    And I can navigate to the "Uživatelé" page
    And I can navigate to the "Platby" page
    And I can navigate to the "Operace plateb" page
    And I can navigate to the "E-mailový log" page
    And I can navigate to the "Role" page

# ********************* COMMITTEE ********************* #
  @ui-label
  Scenario: COMMITTEE role is displayed as "výbor" after login
    Given I am logged in as a user with role "COMMITTEE"
    Then the role label in the top right corner displays "výbor"

  Scenario: COMMITTEE user can access member, team and payment pages but not admin pages
    Given I am logged in as a user with role "COMMITTEE"
    Then I can navigate to the "Členové" page
    And I can navigate to the "Týmy" page
    And I can navigate to the "Platby" page
    But I cannot navigate to the "Uživatelé" page
    But I cannot navigate to the "Operace plateb" page
    But I cannot navigate to the "E-mailový log" page
    But I cannot navigate to the "Role" page

  Scenario: COMMITTEE user can edit teams
    Given I am logged in as a user with role "COMMITTEE"
    And team with name "Nový testovací tým" exists
    When I navigate to the "Týmy" page
    And I click "Upravit" in the row with "Nový testovací tým" in the "Název týmu" column
    And I fill in "Název týmu" with "Přejmenovaný tým"
    And I click "Uložit"
    Then a team with name "Přejmenovaný tým" is displayed in the team list instead of "Nový testovací tým"

# ********************* TRAINER ********************* #

  Scenario: TRAINER user can access member and team pages but not admin or payment pages
    Given I am logged in as a user with role "TRAINER"
    Then I can navigate to the "Členové" page
    And I can navigate to the "Týmy" page
    And I can navigate to the "Platby" page
    But I cannot navigate to the "Uživatelé" page
    But I cannot navigate to the "Operace plateb" page
    But I cannot navigate to the "E-mailový log" page
    But I cannot navigate to the "Role" page

  Scenario: TRAINER user adds team assignment for a member
      Given I am logged in as a user with role "TRAINER"
      And member "Janko Mrkvicka" exists and in the column "Týmy" does not have team "A muži"
      When I click on "Mrkvicka" in the "Příjmení" column to open member detail
      And I select "A muži" from the "Vyberte tým" dropdown
      And I select today's date in the "Od" field
      And I click the plus button in the row with "A muži" in the "Název týmu" column
      Then "A muži" is displayed in the "Týmy" section for member "Janko Mrkvicka"

  Scenario: TRAINER user cannot edit member details outside the team section
    Given I am logged in as a user with role "TRAINER"
    And member "Janko Mrkvicka" exists
    When I click on "Mrkvicka" in the "Příjmení" column to open member detail
    Then all member detail fields outside the "Týmy" section are read-only

  Scenario: TRAINER user cannot add or edit teams
    Given I am logged in as a user with role "TRAINER"
    When I navigate to the "Týmy" page
    Then the form for adding a new team is not visible
    And the "Upravit" button is not visible in the team list either

# ********************* MEMBER and PLAYER ********************* #

  Scenario Outline: <role> user can only access their own account page
      Given I am logged in as a user with role "<role>"
      Then I can navigate to the "Můj účet" page
      But I cannot navigate to the "Členové" page
      But I cannot navigate to the "Týmy" page
      But I cannot navigate to the "Uživatelé" page
      But I cannot navigate to the "Platby" page
      But I cannot navigate to the "Operace plateb" page
      But I cannot navigate to the "E-mailový log" page
      But I cannot navigate to the "Role" page

      Examples:
        | role   |
        | MEMBER |
        | PLAYER |
  
# ********************* Member with no role assigned ********************* #

  Scenario: User without a role cannot log in
      Given a user exists with email "norole@example.cz" and no assigned role
      When I log in as "norole@example.cz" with password "heslo123"
      Then I am not granted access to the application
      And a login error is displayed indicating that the account does not have an assigned role

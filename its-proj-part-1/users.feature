Feature: User management

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Uživatelé" page

# ********************* Creating users ********************* #
# done
  Scenario: Admin creates a new user with all required fields
    When I fill in "E-mail" with "testuser@example.cz"
    And I fill in "Dočasné heslo" with "heslo123"
    And I select role "PLAYER"
    And I click "Vytvořit uživatele"
    Then user "testuser@example.cz" is displayed in the user list
# done
  @known-bug
  Scenario: Admin cannot create a user without an email
    When I fill in "Dočasné heslo" with "heslo123"
    And I select role "PLAYER"
    And I click "Vytvořit uživatele"
    Then a validation error is displayed for the "E-mail" field
    And no new user is added to the user list
# done
  @known-bug
  Scenario: Admin cannot create a user with an already existing email
    Given user with email "admin@example.cz" already exists
    When I fill in "E-mail" with "admin@example.cz"
    And I fill in "Dočasné heslo" with "heslo123"
    And I select role "PLAYER"
    And I click "Vytvořit uživatele"
    Then a validation error is displayed in the "E-mail" field indicating a duplicate email
# done
  @known-bug
  Scenario: Admin creates a user without selecting a role
    When I fill in "E-mail" with "norole@example.cz"
    And I fill in "Dočasné heslo" with "heslo123"
    And I click "Vytvořit uživatele"
    Then a validation error is displayed indicating a role must be selected
    And user "norole@example.cz" is not added to the user list

# done
 Scenario Outline: Admin creates a user with multiple roles
    When I fill in "E-mail" with "<email>"
    And I fill in "Dočasné heslo" with "heslo123"
    And I select role "<role1>"
    And I select role "<role2>"
    And I click "Vytvořit uživatele"
    Then user "<email>" is displayed with roles "<role1>" and "<role2>" in the "Role" column

    Examples:
      | email                       | role1     | role2   |
      | multirole@example.cz        | ADMIN     | TRAINER |
      | committee_member@example.cz | COMMITTEE | MEMBER  |

# ********************* Filtering users ********************* #
# done
  Scenario: Admin filters users by email
    When I type "janko" in the "E-mail" filter field
    Then only users containing "janko" in their email are displayed
    And users not containing "janko" in their email are not displayed
# done
  Scenario: Admin filters users by attorney count
    When I select ">1" from the "Počet zastupovaných" dropdown filter
    Then only users with more than "1" attorney are displayed
    And users with "0" attorneys are not displayed
    And users with "1" attorney are not displayed
# done
  Scenario: Admin filters users by role
    When I select "PLAYER" from the "Role" dropdown list filter
    Then only users with role "PLAYER" are displayed

# I will not test filtering by account status, because the logic is the same as for user role

# ********************* Deleting users ********************* #
# done
  Scenario: Admin deletes a user
    Given user "testuser@example.cz" exists
    When I click "Smazat" in the row with "testuser@example.cz" in the "E-mail" column
    Then user "testuser@example.cz" is not displayed in the user list
# done
  @known-bug
  Scenario: Deleting own account does not remove it from the list in the current session
    When I click "Smazat" in the row with "admin@example.cz" in the "E-mail" column
    Then user "admin@example.cz" is still displayed in the user list
    And after refreshing the page I am navigated to the login page
    And system doesnt let me log in as "admin@example.cz" anymore

# ********************* Editing users ********************* #
# done
  Scenario: Admin adds a role to a user
    Given user "testuser@example.cz" exists
    And user "testuser@example.cz" has role "PLAYER" and does not have role "TRAINER" in the "Role" column
    When I click "Upravit" in the row with "testuser@example.cz" in the "E-mail" column
    And I additionally select role "TRAINER"
    And I click "Potvrdit změny"
    Then user "testuser@example.cz" is displayed with roles "PLAYER" and "TRAINER" in the "Role" column
# done
  Scenario: Admin removes a role from a user
    Given user "testuser@example.cz" exists
    And user "testuser@example.cz" has roles "PLAYER" and "COMMITTEE" in the "Role" column
    When I click "Upravit" in the row with "testuser@example.cz" in the "E-mail" column
    And I deselect role "COMMITTEE"
    And I click "Potvrdit změny"
    Then user "testuser@example.cz" is displayed with role "PLAYER" in the "Role" column
    But role "COMMITTEE" is not displayed for user "testuser@example.cz" in the "Role" column

# ********************* Linking users to members ********************* #
# done
  Scenario: Admin links a user to a member as "Sám za sebe"
    Given user "janko@example.cz" exists
    And user "janko@example.cz" has no linked members in the "Propojení členové" column
    When I select "Janko Mrkvicka" from the "Dostupní členové" dropdown list
    And I select "Sám za sebe" from the "Zástupce" dropdown list
    And I click "Propojit člena"
    Then "Janko Mrkvicka" is displayed as a linked member marked as "Výchozí"
# done
  Scenario: Admin removes a member link from a user
    Given user "janko@example.cz" has "Janko Mrkvicka" displayed in the "Propojení členové" column
    When I click "Zrušit propojení" for "Janko Mrkvicka"
    Then "Janko Mrkvicka" is no longer displayed in the "Propojení členové"

# done
  Scenario: Admin cannot link the same member to a user twice
    Given user "janko@example.cz" has "Janko Mrkvicka" displayed in the "Propojení členové" column
    When I select "Janko Mrkvicka" from the "Dostupní členové" dropdown list
    And I select "Zástupce" from the "Zástupce" dropdown list
    And I click "Propojit člena" in the row with "janko@example.cz" in the "E-mail" column
    Then a validation error is displayed indicating that the member is already linked
# done
  @known-bug
  Scenario: Admin cannot link a different member as "Sám za sebe" attorney
    Given user "janko@example.cz" exists
    And user "janko@example.cz" has no linked members in the "Propojení členové" column
    When I select "Tomáš Novák" from the "Dostupní členové" dropdown list
    And I select "Sám za sebe" from the "Zástupce" dropdown list
    And I click "Propojit člena" in the row with "janko@example.cz" in the "E-mail" column
    Then a validation error is displayed for the "Propojení členové" section
# Skip
@known-bug @ui-label
  Scenario: Password visibility toggle is disabled after clicking outside the field
    When I fill in "Dočasné heslo" with "heslo123"
    And I click outside the "Dočasné heslo" field
    Then the password visibility toggle icon is not functional for the "Dočasné heslo" field
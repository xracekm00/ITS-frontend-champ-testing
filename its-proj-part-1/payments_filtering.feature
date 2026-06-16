Feature: Payment filtering

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Platby" page

# ********************* Searching and Filtering ********************* #

  Scenario: Admin filters payments by payment status
    When I select "Neuhrazeno" from the "Stav úhrady" dropdown filter
    Then only payments with status "Neuhrazeno" are displayed
    And payments with status "Uhrazeno" are not displayed

  Scenario: Admin filters payments by member name
    When I type "Novák" in the "Člen" filter field
    Then only payments for members containing "Novák" in their name are displayed
    And payments for members not containing "Novák" in their name are not displayed

  Scenario: Admin filters payments by payment name
    When I type "příspěvek" in the "Název platby" filter field
    Then only payments containing "příspěvek" in their name are displayed
    And payments not containing "příspěvek" in their name are not displayed

# ********************* Multiple Filters ********************* #

  Scenario: Admin combines member name and payment status filters
    When I type "Novák" in the "Člen" filter field
    And I select "Neuhrazeno" from the "Stav úhrady" dropdown filter
    Then only payments for "Novák" with status "Neuhrazeno" are displayed
    And payments for "Novák" with status "Uhrazeno" are not displayed
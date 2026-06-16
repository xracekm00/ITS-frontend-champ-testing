Feature: Expected payment creation

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Členové" page

# ********************* Adding expected payments ********************* #

  Scenario: Admin creates an expected payment for a member with all required fields
    Given member "Tomáš Novák" exists
    When I select "Tomáš Novák" in the "Výběr" column
    And I click "Připravit očekávanou platbu"
    And I fill in "Název platby" with "Kofola"
    And I fill in "Částka" with "100"
    And I fill in "Datum" with "01/01/2026"
    And I click "Vytvořit očekávané platby"
    Then the expected payment for "Tomáš Novák" appears on the "Platby" page
    And this payment also appears on the "Operace plateb" page in "Otevřené očekávané platby" section
    And the "Očekávané platby" counter on the "Platby" page is incremented by 1
    And the "Neuhrazené" counter on the "Platby" page is incremented by 1

  Scenario: Admin cannot create an expected payment with invalid date format
    Given member "Tomáš Novák" exists
    When I select "Tomáš Novák" in the "Výběr" column
    And I click "Připravit očekávanou platbu"
    And I fill in "Název platby" with "Cigarety"
    And I fill in "Částka" with "250"
    And I fill in "Datum" with "01/01/20001"
    And I click "Vytvořit očekávané platby"
    Then the expected payment for "Tomáš Novák" does not appear on the "Platby" page
    And this payment also does not appear on the "Operace plateb" page in "Otevřené očekávané platby" section
    And the "Očekávané platby" counter on the "Platby" page is not incremented
    And the "Neuhrazené" counter on the "Platby" page is not incremented

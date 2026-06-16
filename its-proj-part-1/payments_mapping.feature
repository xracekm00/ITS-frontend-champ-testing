Feature: Manual payment matching

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Operace plateb" page

# ********************* Manual payment matching ********************* #

Scenario: Admin matches a transaction to an expected payment with full amount
    Given an unmatched transaction with amount "100" exists in the "Nespárované transakce" section
    And an open expected payment with amount "100" exists in the "Otevřené očekávané platby" section
    When I select the transaction from the "Transakce" dropdown
    And I select the expected payment from the "Očekávaná platba" dropdown
    And I fill in "Přiřazená částka" with "100"
    And I click "Spárovat platbu"
    Then the matched payment appears in the "Spárované platby" section
    And the transaction is no longer listed in the "Nespárované transakce" section
    And the expected payment is no longer listed in the "Otevřené očekávané platby" section
    And the expected payment is no longer listed in the "Očekávaná platba" dropdown
    And the "Uhrazené" counter on the "Platby" page is incremented by 1
    And the "Neuhrazené" counter on the "Platby" page is decremented by 1

  @known-bug
  Scenario: Admin matches a transaction to an expected payment with partial amount
    Given an unmatched transaction with amount "200" exists in the "Nespárované transakce" section
    And an open expected payment with amount "100" exists in the "Otevřené očekávané platby" section
    When I select the transaction from the "Transakce" dropdown
    And I select the expected payment from the "Očekávaná platba" dropdown
    And I fill in "Přiřazená částka" with "30"
    And I click "Spárovat platbu"
    Then the matched payment appears in the "Spárované platby" section
    And the transaction is still listed in the "Nespárované transakce" section
    And the transaction amount is not updated to "170" in the "Nespárované transakce" section
    And the remaining open amount for the expected payment is updated to "70" in the "Otevřené očekávané platby" section
    And the expected payment is marked as "Částečně uhrazeno" on the "Platby" page
    And the "Částečně uhrazené" counter on the "Platby" page is incremented by 1

  Scenario: Admin cannot match a transaction with an amount exceeding the expected payment
    Given an unmatched transaction with amount "200" exists in the "Nespárované transakce" section
    And an open expected payment with amount "100" exists in the "Otevřené očekávané platby" section
    When I select the transaction from the "Transakce" dropdown
    And I select the expected payment from the "Očekávaná platba" dropdown
    And I fill in "Přiřazená částka" with "200"
    And I click "Spárovat platbu"
    Then the payment matching is not created
    And the expected payment amount remains "100" in the "Otevřené očekávané platby" section
    And the expected payment is still marked as "Neuhrazeno" on the "Platby" page
    And the "Uhrazené" counter and "Neuhrazené" counter on the "Platby" page remain unchanged

  Scenario: Admin removes a payment match
    Given a matched payment for "Tomáš Novák" exists in the "Spárované platby" section with amount "30"
    And the remaining open amount for the expected payment is "70" in the "Otevřené očekávané platby" section
    When I select the matched payment in the "Výběr" column
    And I click "Odstranit párování plateb"
    Then the payment is no longer listed in the "Spárované platby" section
    And the remaining open amount for the expected payment is restored to "100" in the "Otevřené očekávané platby" section
    And the expected payment is marked back to default state as "Neuhrazeno" on the "Platby" page
    And the "Uhrazené" counter on the "Platby" page is decremented by 1
    And the "Neuhrazené" counter on the "Platby" page is incremented by 1

# I intended to test filtering on Operace plateb page as well, but it works just like in other
# pages and I already have a lot of scenarios testing filtering, so I will skip it here ro reduce the amount of scenarios.

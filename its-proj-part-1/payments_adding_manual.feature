Feature: Payment operations

  Background:
    Given I am logged in as "admin@example.cz" with password "admin"
    And I navigate to the "Operace plateb" page

# ********************* Adding manual transactions ********************* #

  Scenario Outline: Admin adds a valid manual transaction
    When I fill "<amount>" in the "Částka" field
    And I fill "01/01/2001" in the "Datum" field
    And I choose "<reason>" in the "Důvod" dropdown list
    And I fill "<note>" in the "Poznámka" field
    And I click "Zadat ruční transakci"
    Then new transaction with these parameters appears in the "Nespárované transakce" section

    Examples:
      | amount | reason | note   |
      | 500    | CASH   | Pizza  |
      | 600    | WAIVER | Burger |

  @known-bug
  Scenario: Submitting a transaction with "OTHER" reason crashes the payment operations page
    When I fill "250" in the "Částka" field
    And I fill "01/01/2001" in the "Datum" field
    And I choose "OTHER" in the "Důvod" dropdown list
    And I click "Zadat ruční transakci"
    Then the "Operace plateb" page is no longer functional
    And new transaction with these parameters does not appear in the "Nespárované transakce" section

  @known-bug
  Scenario Outline: Admin cannot add a manual transaction with invalid amount
    When I fill "<amount>" in the "Částka" field 
    And I fill "<date>" in the "Datum" field
    And I click "Zadat ruční transakci"
    Then new transaction with these parameters does not appear in the "Nespárované transakce" nor "Spárované transakce" sections

    Examples:
      | amount | date        |
      | -500   | 01/01/2000  |
      | abc    | 01/01/2000  |
      | 50a    | 01/01/2000  |
      | 1500   | 01/01/20001 |

/**
 * This module implements scenarios from the payments_adding_expected.feature file
 *
 * In total 1 tests
 * Expected results:
 *  - 1 pass
 *  - 0 fail
 */
describe('Expected payment creation', () => {

  before(() => {
    cy.loginAs('admin')
    cy.createMember('Sandra', 'Recmanova', 'sandra@gmail.com')
  })

  after(() => {
    cy.loginAs('admin')
    cy.deleteMember('Sandra', 'Recmanova')
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/members')
    cy.contains('h1', 'Členové')
      .should('be.visible')
  })

  it('Admin creates an expected payment for a member with all required fields', () => {
    cy.createExpectedPayment('sandra@gmail.com', 'Sandra Recmanova', 'Kofola', '50', '2026-01-01')

    // Verify counters has incremented by 1
    let expectedCounter = 0
    let notYetPaidCounter = 0

    cy.contains('.champ-metric__label', 'Očekávané platby')
      .closest('div.champ-panel.champ-metric')
      .find('.champ-metric__value')
      .then(($el) => {
        expect(parseInt($el.text())).to.eq(expectedCounter + 1)
      })

    cy.contains('.champ-metric__label', 'Neuhrazené')
      .closest('div.champ-panel.champ-metric')
      .find('.champ-metric__value')
      .then(($el) => {
        expect(parseInt($el.text())).to.eq(notYetPaidCounter + 1)
      })
  })

  /**
   * Cypress cannot reliably set invalid dates in input[type="date"].
   * Therefore I cannot test correct web app behaviour when after typing
   * creating expected payment with "01/01/20001" date, the page shows
   * "Nezdařeno: <Name>" and doesn't involve this payment amongs the others.
   */

  // it('Admin cannot create an expected payment with invalid date format [@known-bug]', () => {})
})
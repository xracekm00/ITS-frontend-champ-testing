/**
 * This module implements scenarios from the payments_adding_manual.feature file
 *
 * In total 6 tests
 * Expected results:
 *  - 2 pass
 *  - 4 fails
 */
describe('Payment operations', () => {

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/payments/operations')
    cy.contains('h1', 'Operace plateb')
      .should('be.visible')
  })

  // ********************* Adding manual transactions *********************

  const validTransactions = [
    { amount: '500', date: '2001-01-01', reason: 'CASH', note: 'Pizza' },
    { amount: '600', date: '2001-01-01', reason: 'WAIVER', note: 'Burger' },
  ]
  
  validTransactions.forEach(({ amount, date, reason, note }) => {
    it(`Admin adds a valid manual transaction: amount=${amount}, reason=${reason}`, () => {
      cy.createManualTransaction(amount, date, reason, note)

      // Verify
      let transactionFound = 0

      cy.contains('h3', 'Nespárované transakce')
        .closest('section')
        .find('table tbody tr')
        .each(($row) => {
          const text = $row.text()
          if (text.includes(amount) && text.includes(note)) {
            transactionFound = 1
          }
        }).then(() => {
          expect(transactionFound).to.eq(1)
        })
    })
  })

  const invalidTransactions = [
    { amount: '-500', date: '2000-01-01' },
    { amount: 'abc', date: '2000-01-01' },
    { amount: '50a', date: '2000-01-01' },
    { amount: '1500', date: '20001-01-01' },
  ]

  invalidTransactions.forEach(({ amount, date }) => {
    it(`Admin cannot add a manual transaction with invalid amount="${amount}", date="${date}" [@known-bug]`, () => {
      cy.on('uncaught:exception', () => false)

      cy.get('#payments-manual-amount')
        .type(amount)
      cy.get('#payments-manual-date')
        .type(date)
      cy.contains('button', 'Zadat ruční transakci')
        .click()

      // Verify
      cy.contains('Nesprávný formát částky nebo data')
        .should('be.visible')

      cy.contains('h3', 'Nespárované transakce')
        .closest('section')
        .within(() => {
          cy.contains('td', amount)
            .should('not.exist')
        })
    })
  })

  /**
   * I created following scenario in first part of the project. It shows a bug 
   * in DB of the web application. However I have no real means of implementing 
   * this test case since the whole app gets glitched out after adding such payment.
   */

  // it('Submitting a transaction with "OTHER" reason crashes the payment operations page', () => {})
})
/**
 * This module implements scenarios from the payments_mapping.feature file
 *
 * In total 3 tests
 * Expected results:
 *  - 3 pass
 *  - 0 fails
 */
describe('Manual payment matching', () => {

  before(() => {
    cy.loginAs('admin')
    cy.createMember('Peter', 'Fehervary', 'fehervary@gmail.com')
    
    cy.createManualTransaction('100', '2026-04-27', 'CASH', 'Beer')
    cy.createManualTransaction('300', '2026-04-27', 'CASH', 'Kebab')
    cy.createManualTransaction('200', '2026-04-27', 'CASH', 'Waffle')

    cy.createExpectedPayment('fehervary@gmail.com', 'Peter Fehervary', 'Beer', '100', '2026-04-28')
    cy.createExpectedPayment('fehervary@gmail.com', 'Peter Fehervary', 'Kebab', '300', '2026-04-28')
    cy.createExpectedPayment('fehervary@gmail.com', 'Peter Fehervary', 'Waffle', '200', '2026-04-28')
  })

  after(() => {
    cy.loginAs('admin')
    cy.deleteMember('Peter', 'Fehervary')
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/payments/operations')
    cy.contains('h1', 'Operace plateb')
      .should('be.visible')
    cy.wait(500)
  })

  it('Admin matches a transaction to an expected payment with full amount', () => {
    // Select Waffle transaction (200 Kč)
    cy.get('#payments-match-tx')
        .find('option').eq(3)
        .invoke('val')
        .then((val) => {
          cy.get('#payments-match-tx')
            .select(val)
        })

    cy.wait(300)

    // Select corresponding pending payment
    cy.get('#payments-match-payment')
        .find('option').eq(4)
        .invoke('val')
        .then((val) => {
          cy.get('#payments-match-payment')
            .select(val)
        })

    cy.get('#payments-match-amount')
      .clear()
      .type('100')

    cy.contains('button', 'Spárovat platbu')
      .click()
    cy.wait(500)

    // Verify table
    cy.contains('h2', 'Spárované platby')
      .closest('section')
      .find('table tbody tr').then(($rows) => {

        let found = 0
        $rows.each((i, row) => {
          const text = row.innerText
          if (text.includes('Peter Fehervary') && text.includes('100')) {
            found = 1
          }
        })

        expect(found).to.eq(1)
    })

    // Verify counters
    cy.visit('/payments')
    cy.wait(500)

    let paidForCounter = 0
    let notPaidForCounter = 3 + 1 //
    
    cy.contains('.champ-metric__label', 'Uhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(paidForCounter + 1)
    })

    cy.contains('.champ-metric__label', 'Neuhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(notPaidForCounter - 1)
    })
  })

  it('Admin cannot match a transaction with an amount exceeding the expected payment', () => {
    cy.on('uncaught:exception', () => false)
    
    // Select Waffle transaction (200 Kč)
    cy.get('#payments-match-tx')
      .find('option').eq(1)
      .invoke('val')
      .then((val) => {
        cy.get('#payments-match-tx')
          .select(val)
    })
  
    cy.wait(300)
  
    // Select corresponding pending payment
    cy.get('#payments-match-payment')
      .find('option').eq(2)
      .invoke('val')
      .then((val) => {
        cy.get('#payments-match-payment')
          .select(val)
    })

    cy.get('#payments-match-amount')
      .clear()
      .type('1000')
    cy.contains('button', 'Spárovat platbu')
      .click()
    cy.wait(500)
  
    // Verify table
    cy.contains('h2', 'Spárované platby')
      .closest('section')
      .find('table tbody tr').then(($rows) => {

        let found = 0
        $rows.each((i, row) => {
          if (row.innerText.includes('1000')) found = 1
        })

        expect(found).to.eq(0)
      })
  
    // Verify counters
    cy.visit('/payments')
    cy.wait(500)
  
    // Nothing changed since previous test case
    let paidForCounter = 1
    let notPaidForCounter = 2 + 1 //

    cy.contains('.champ-metric__label', 'Uhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(paidForCounter)
    })

    cy.contains('.champ-metric__label', 'Neuhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(notPaidForCounter)
    })
  })

  it('Admin removes a payment match', () => {
    // Beer (100 Kč) is already matched from previous test

    cy.contains('h2', 'Spárované platby')
      .closest('section')
      .find('table tbody tr')
      .contains('td', 'Beer')
      .closest('tr')
      .find('input.form-check-input.champ-grid-checkbox')
      .click()
  
    cy.contains('button', 'Odstranit párování plateb')
      .click()
    cy.wait(500)
  
    // Verify table
    cy.contains('h2', 'Spárované platby')
      .closest('section')
      .find('div.champ-table-wrap.mb-4 table')
      .should('not.contain', 'Beer')

    cy.contains('h3', 'Nespárované transakce')
      .next('div.champ-table-wrap')
      .find('table')
      .should('contain', 'Beer')
    
    // Verify counters
    cy.visit('/payments')
    cy.wait(500)
  
    let paidForCounter = 1
    let notPaidForCounter = 2 + 1 //

    cy.contains('.champ-metric__label', 'Uhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(paidForCounter - 1)
    })

    cy.contains('.champ-metric__label', 'Neuhrazené')
      .closest('.champ-metric')
      .find('.champ-metric__value').then(($el) => {
        expect(parseInt($el.text())).to.eq(notPaidForCounter + 1)
    })
  })

  // TO DO

  // it('Admin matches a transaction to an expected payment with partial amount [@known-bug]', () => {})
})
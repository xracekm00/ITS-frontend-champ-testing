describe('template spec', () => {
  it('passes', () => {
    cy.visit('http://localhost:8000/')
    cy.get('#login-email').type('admin@example.cz')
    cy.get('#login-password').type('admin')
    cy.contains('Přihlásit se').click({timeout: 100})
    cy.contains('Odhlásit se').should('be.visible').click()
  })
})

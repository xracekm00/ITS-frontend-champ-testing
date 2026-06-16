Cypress.Commands.add('login', (email = 'admin@example.cz', password = 'admin') => {
  cy.visit('/')
  cy.get('#login-email')
    .type(email)
  cy.get('#login-password')
    .type(password)
  cy.contains('Přihlásit se')
    .click()
  // Verify
  cy.contains('Odhlásit se')
    .should('be.visible')
})

Cypress.Commands.add('logout', () => {
  cy.contains('button', 'Odhlásit se')
    .should('be.visible')
    .click()
})

Cypress.Commands.add('loginAs', (role) => {
  cy.get('body').then(($body) => {
    if ($body.text().includes('Odhlásit se')) {
      cy.logout()
    }
  })

  cy.fixture('users_permissions').then((users) => {
    cy.login(users[role].email, users[role].password)
  })
})

Cypress.Commands.add('createTeam', (name, note = '') => {
  cy.visit('/teams')
  cy.wait(200)
  cy.get('input[placeholder="Název týmu"]')
    .type(name)
  cy.get('input[placeholder="Poznámka"]')
    .type(note)
  cy.contains('button', 'Přidat tým')
    .click()

  // Verify
  cy.contains('td', name)
    .should('be.visible')
})

Cypress.Commands.add('deleteTeam', (name) => {
  cy.visit('/teams')
  cy.wait(200)
  cy.contains('tr', name)
    .contains('button', 'Smazat')
    .click()

  // Verify
  cy.contains('td', name)
    .should('not.exist')
})

Cypress.Commands.add('createMember', (firstName, lastName, email = null) => {
  cy.visit('/members')
  cy.wait(200)
  cy.contains('a', 'Přidat nového člena')
    .click()

  cy.get('#new-member-first-name')
    .type(firstName)
  cy.get('#new-member-last-name')
    .type(lastName)
  if (email) {
    cy.get('#new-member-primary-email')
      .type(email)
  }

  cy.contains('button', 'Přidat člena')
    .click()

  // Verify
  cy.url()
    .should('include', '/members/')
  cy.contains('button', 'Trvale odstranit člena')
    .should('be.visible')

  cy.visit('/members')
  cy.wait(200)
  let memberExists = 0
  cy.get('table tbody tr').each(($row) => {
    const text = $row.text()
    if (text.includes(firstName) && text.includes(lastName)) {
      memberExists = 1
    }
  }).then(() => {
    expect(memberExists).to.eq(1)
  })
})

Cypress.Commands.add('assignMemberToTeam', (firstName, lastName, teamName, fromDate) => {
  cy.visit('/members')
  cy.wait(200)

  cy.contains('td', firstName)
    .closest('tr')
    .contains('td', lastName)
    .click()

  cy.contains('h2', 'Týmy')
    .closest('section')
    .within(() => {
      cy.get('tbody tr').last().within(() => {
        cy.get('select.form-select').select(teamName)
        cy.get('input.form-control[type="date"]').eq(0).type(fromDate)
        cy.contains('button', '+')
          .click()
      })
    })

  // Verify
  cy.visit('/members')
  cy.wait(200)

  cy.get('table tbody tr').each(($row) => {
    const text = $row.text()
    if (text.includes(firstName) && text.includes(lastName)) {
      expect(text).to.include(teamName)
    }
  })
})

Cypress.Commands.add('deleteMember', (firstName, lastName) => {
  cy.visit('/members')
  cy.wait(200)

  cy.contains('th', 'Jméno')
    .find('input.form-control')
    .clear()
    .type(firstName)
  cy.contains('th', 'Příjmení')
    .find('input.form-control')
    .clear()
    .type(lastName)

  cy.contains('td', lastName)
    .click()

  cy.contains('button', 'Trvale odstranit člena')
    .should('be.visible')
    .click()

  // Verify
  cy.url()
    .should('include', '/members')
  cy.contains('table tbody tr', firstName + ' ' + lastName)
    .should('not.exist')
})

Cypress.Commands.add('ensureColumnVisible', (columnName) => {
  cy.visit('/members')
  cy.wait(500)

  cy.get('table').should('be.visible')

  const showSelector = `button[title="Zobrazit sloupec ${columnName}"]`

  cy.get('body').then(($body) => {
    if ($body.find(showSelector).length) {
      cy.get(showSelector)
        .click()
    }
  })
})

Cypress.Commands.add('createUser', (email, password, role = null) => {
  cy.visit('/users')
  cy.wait(200)

  cy.get('#new-user-email')
    .type(email)
  cy.get('#new-user-password')
    .type(password)
  if (role) {
    cy.contains('label', role)
      .click()
  }
  cy.contains('button', 'Vytvořit uživatele')
    .click()

  // Verify
  cy.contains('td', email)
    .should('exist')
})

Cypress.Commands.add('deleteUser', (email) => {
  cy.visit('/users')
  cy.wait(200)

  cy.contains('tr', email)
    .contains('button', 'Smazat')
    .click()

  // Verify
  cy.contains('td', email)
    .should('not.exist')
})

Cypress.Commands.add('addRoleToUser', (email, role) => {
  cy.visit('/users')
  cy.wait(200)

  cy.contains('td', email)
    .closest('tr')
    .contains('button', 'Upravit')
    .click()

  cy.get(`input.form-control[value="${email}"]`)
    .closest('tr')
    .within(() => {
      cy.contains('label', role)
        .click()
      cy.contains('button', 'Potvrdit změny')
        .click()
    })
  cy.wait(200)
  
  // Verify
  cy.contains('td', email)
    .closest('tr')
    .find('td').eq(1).then(($td) => {
      expect($td.text()).to.include(role)
    })
})

Cypress.Commands.add('createManualTransaction', (amount, date, reason, note = '') => {
  cy.visit('/payments/operations')
  cy.wait(200)

  cy.get('#payments-manual-amount')
    .clear()
    .type(amount)
  cy.get('#payments-manual-date')
    .type(date)
  cy.get('#payments-manual-reason')
    .select(reason)
  if (note) {
    cy.get('#payments-manual-note')
      .clear()
      .type(note)
  }

  cy.contains('button', 'Zadat ruční transakci')
    .click()
  cy.wait(300)
})

Cypress.Commands.add('createExpectedPayment', (memberEmail, memberFullName, title, amount, date) => {
  cy.visit('/members')
  cy.wait(200)

  cy.ensureColumnVisible('E-mail')
  cy.wait(200)

  cy.contains('td', memberEmail)
    .closest('tr')
    .find('input.form-check-input.champ-grid-checkbox')
    .click()

  cy.contains('button', 'Připravit očekávanou platbu')
    .click()

  // Verify
  cy.url()
    .should('include', '/payments/prepare')

  cy.get('#prepare-title')
    .type(title)
  cy.get('#prepare-amount')
    .type(amount)
  cy.get('#prepare-due-date')
    .type(date)

  cy.contains('button', 'Vytvořit očekávané platby')
    .click()

  // Verify
  cy.contains('Úspěšně vytvořeno: 1')
    .should('be.visible')

  cy.visit('/payments')
  cy.wait(200)

  cy.contains('td', memberFullName)
    .closest('tr')
    .within(() => {
      cy.contains(title)
        .should('be.visible')
      cy.contains(amount)
        .should('be.visible')
      cy.contains(date)
        .should('be.visible')
    })
  
})
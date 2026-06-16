/**
 * This module implements scenarios from the permissions.feature file
 * 
 * In total 11 tests
 * Expected results:
 *  - 11 pass
 *  - 0 fails
 */
describe('Role-based access and permissions', () => {

  /**
   * I created user data in fixtures. 
   * Before tests are executed useres have to be instantiated.
   * After tests are terminated they will be removed.
   */
  before(() => {
    cy.fixture('users_permissions').then((users) => {
      cy.loginAs('admin')

      const toCreate = [users.committee, users.trainer, users.member, users.player, users.no_role]

      toCreate.forEach((user) => {
        if(user.role){
          cy.createUser(user.email, user.password, user.role)
        } else{
          cy.createUser(user.email, user.password)
        }
      })

      cy.createMember('Matej', 'Kováč', 'matej.kovac@gmail.com')
    })

    // Create team that will be used in test cases below
    cy.createTeam('Chlapci 9.A', 'Kategorie starší přípravky')
  })

  after(() => {
    cy.fixture('users_permissions').then((users) => {
      cy.loginAs('admin')

      const toDelete = [users.committee, users.trainer, users.member, users.player, users.no_role]

      toDelete.forEach((user) => {
        cy.deleteUser(user.email)
      })

      cy.deleteTeam('Vugabuga')

      cy.deleteMember('Matej', 'Kováč')
    })
  })

  // ********************* ADMIN *********************

  it('ADMIN user can access all pages', () => {
    cy.loginAs('admin')

    // Verify
    cy.contains('a', 'Můj účet')
      .should('exist')
    cy.contains('a', 'Členové')
      .should('exist')
    cy.contains('a', 'Týmy')
      .should('exist')
    cy.contains('a', 'Uživatelé')
      .should('exist')
    cy.contains('a', 'Platby')
      .should('exist')
    cy.contains('a', 'Operace plateb')
      .should('exist')
    cy.contains('a', 'E-mailový log')
      .should('exist')
    cy.contains('a', 'Role')
      .should('exist')
  })

  // ********************* COMMITTEE *********************

  it('COMMITTEE role is displayed as "výbor" after login', () => {
    cy.loginAs('committee')

    // Verify
    cy.contains('výbor')
      .should('be.visible')
  })

  it('COMMITTEE user can access member, team and payment pages but not admin pages', () => {
    cy.loginAs('committee')

    // Verify
    cy.contains('a', 'Členové')
      .should('exist')
    cy.contains('a', 'Týmy')
      .should('exist')
    cy.contains('a', 'Platby')
      .should('exist')
    // Verify
    cy.contains('a', 'Uživatelé')
      .should('not.exist')
    cy.contains('a', 'Operace plateb')
      .should('not.exist')
    cy.contains('a', 'E-mailový log')
      .should('not.exist')
    cy.contains('a', 'Role')
      .should('not.exist')
  })

  it('COMMITTEE user can edit teams', () => {
    cy.loginAs('committee')

    cy.visit('/teams')
  
    cy.contains('td', 'Chlapci 9.A')
      .parents('tr')
      .first()
      .contains('button', 'Upravit')
      .click()
  
    cy.get('input.form-control[value="Chlapci 9.A"]')
      .clear()
      .type('Vugabuga')

    cy.contains('button', 'Potvrdit')
      .click()
    
    // Verify
    cy.contains('td', 'Vugabuga')
      .should('be.visible')
    cy.contains('td', 'Chlapci 9.A')
      .should('not.exist')
  })

  // ********************* TRAINER *********************

  it('TRAINER user can access member and team pages but not admin or payment pages', () => {
    cy.loginAs('trainer')

    // Verify
    cy.contains('a', 'Členové')
      .should('exist')
    cy.contains('a', 'Týmy')
      .should('exist')
    cy.contains('a', 'Platby')
      .should('exist')
    // Verify
    cy.contains('a', 'Uživatelé')
      .should('not.exist')
    cy.contains('a', 'Operace plateb')
      .should('not.exist')
    cy.contains('a', 'E-mailový log')
      .should('not.exist')
    cy.contains('a', 'Role')
      .should('not.exist')
  })

  it('TRAINER user adds team assignment for a member', () => {
    cy.loginAs('trainer')

    cy.ensureColumnVisible('E-mail')
    cy.wait(300)

    cy.contains('td', 'matej.kovac@gmail.com')
      .closest('tr')
      .contains('td', 'Matej')
      .click()
    
    cy.url()
      .should('include', '/members/')
    cy.contains('Detail člena')
      .should('be.visible')

    cy.contains('h2', 'Týmy')
      .closest('section')
      .within(() => {
        cy.get('tbody tr').last().within(() => {
          cy.get('select.form-select')
            .select('Dorost')
          cy.get('input.form-control[type="date"]').eq(0).type('2004-06-20')
          cy.get('input.form-control[type="date"]').eq(1).type('2004-06-20')
          cy.contains('button', '+').click()
        })
      })
  
    // Verify
    cy.contains('td', 'Dorost')
      .should('be.visible')
  })

  it('TRAINER user cannot edit member details outside the team section', () => {
    cy.loginAs('trainer')

    cy.ensureColumnVisible('E-mail')

    cy.contains('td', 'matej.kovac@gmail.com')
      .closest('tr')
      .contains('td', 'Matej')
      .click()
    
    // Verify
    cy.get('input.form-control[value="Matej"]')
      .should('be.disabled')
    
    cy.contains('label', 'Sekundární e-mail')
      .parent()
      .find('input.form-control')
      .should('be.disabled')
  })

  it('TRAINER user cannot add or edit teams', () => {
    cy.loginAs('trainer')
    cy.visit('/teams')

    // Verify
    cy.get('table tbody tr').each(($row) => {
        cy.wrap($row)
          .find('td')
          .last()
          .should('contain.text', 'Jen pro čtení')
      })
  })

  // ********************* MEMBER *********************

  it('MEMBER user can only access their own account page', () => {
    cy.loginAs('member')

    // Verify
    cy.contains('a', 'Můj účet')
      .should('exist')
    // Verify
    cy.contains('a', 'Členové')
      .should('not.exist')
    cy.contains('a', 'Týmy')
      .should('not.exist')
    cy.contains('a', 'Uživatelé')
      .should('not.exist')
    cy.contains('a', 'Platby')
      .should('not.exist')
    cy.contains('a', 'Operace plateb')
      .should('not.exist')
    cy.contains('a', 'E-mailový log')
      .should('not.exist')
    cy.contains('a', 'Role')
      .should('not.exist')
  })

  // ********************* PLAYER *********************

  it('PLAYER user can only access their own account page', () => {
    cy.loginAs('player')

    // Verify
    cy.contains('a', 'Můj účet')
      .should('exist')
    // Verify
    cy.contains('a', 'Členové')
      .should('not.exist')
    cy.contains('a', 'Týmy')
      .should('not.exist')
    cy.contains('a', 'Uživatelé')
      .should('not.exist')
    cy.contains('a', 'Platby')
      .should('not.exist')
    cy.contains('a', 'Operace plateb')
      .should('not.exist')
    cy.contains('a', 'E-mailový log')
      .should('not.exist')
    cy.contains('a', 'Role')
      .should('not.exist')
  })

  // ********************* Member with no role assigned *********************

  it('User without a role cannot log in', () => {
    cy.fixture('users_permissions').then((users) => {
      
      // Log out of whatever account is logged in right now
      cy.get('body').then(($body) => {
        if ($body.text().includes('Odhlásit se')) {
          cy.contains('button', 'Odhlásit se')
            .should('be.visible')
            .click()
        }
      })

      // Try to login as member without a role specified
      cy.visit('/')
      cy.get('#login-email')
        .type(users.no_role.email)
      cy.get('#login-password')
        .type(users.no_role.password)
      cy.contains('Přihlásit se')
        .click()
    })

    // Verify
    cy.url()
      .should('include', '/login')
    cy.contains('Odhlásit se')
      .should('not.exist')
  })
})

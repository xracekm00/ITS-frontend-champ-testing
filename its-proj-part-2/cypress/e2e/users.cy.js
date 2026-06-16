/**
 * This module implements scenarios from the users.feature file
 * 
 * In total 18 tests
 * Expected results:
 *  - 12 pass
 *  - 6 fails
 * 
 * I realise that it's not good idea to reuse data throughout testcases
 * but it takes cypres too long when databse has more data and then my session
 * gets timed out. Because of that I will be reusing data however they are
 * handled in the before, after blocks which makes this matter more safe.
 */
describe('User management - Legit scenarios', () => {

  before(() => {
    cy.loginAs('admin')
    cy.visit('/users')

    cy.fixture('users').then((users) => {
      users.forEach((user) => {
        if(user.isLegitScenario){
          cy.createUser(user.email, user.password, user.role)
        }
      })
    })

    cy.createMember('Martin', 'Racek', 'racek.martin@gmail.com')
    cy.createMember('Janko', 'Mrkvicka', 'janko@example.cz')
  })

  after(() => {
    cy.loginAs('admin')
    cy.visit('/users')

    cy.fixture('users').then((users) => {
      users.forEach((user) => {
        if (user.shouldDelete && user.isLegitScenario){
          cy.deleteUser(user.email)
        }
      })
    })
    
    cy.deleteUser('adam.ivan@gmail.com')
    cy.deleteMember('Martin', 'Racek',)
    cy.deleteMember('Janko', 'Mrkvicka')
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/users')
    cy.contains('h1', 'Uživatelé')
      .should('be.visible')
  })

  it('Admin creates a new user with all required fields', () => {
    cy.createUser('adam.ivan@gmail.com', 'heslo123','PLAYER')
    // Teardwon is handled in the after block
  })
  
  it('Admin deletes a user', () => {
    // Setup is handled in the before block
    cy.deleteUser('martin.mezei@gmail.com')
  })

  // Next series of tests require invalid input data.
  // I could create new fixtures (if I have spare time).
  const multiRoleUsers = [
    { email: 'multirole@example.cz', password: 'multirole123', role1: 'ADMIN', role2: 'TRAINER' },
    { email: 'committee_member@example.cz', password: 'committee_member123', role1: 'COMMITTEE', role2: 'MEMBER' }
  ]

  multiRoleUsers.forEach(({ email, password, role1, role2 }) => {
    it(`Admin creates a user with multiple roles: "${role1}", "${role2}"`, () => {

      cy.get('#new-user-email')
        .type(email)
      cy.get('#new-user-password')
        .type(password)

      cy.contains('label', role1)
        .click()
      cy.contains('label', role2)
        .click()

      cy.contains('button', 'Vytvořit uživatele')
        .click()

      // Verify
      cy.contains('td', email)
        .closest('tr')
        .within (() => {
          cy.contains(role1)
            .should('be.visible')
          cy.contains(role2)
            .should('be.visible')
        })
    })
  })

  // ********************* Filtering users *********************

  const filterBy = [
    { field: 'E-mail', value: 'janko'},
    { field: 'Role', value: 'PLAYER'},
    { field: 'Počet zastupovaných', value: '>1'}
  ]

  const filterSelector = {
    'E-mail': '#users-filter-email',
    'Role': '#users-filter-role',
    'Počet zastupovaných': '#users-filter-represented'
  }

  filterBy.forEach(({ field, value, colIndex }) => {
      it(`Admin filters users by "${field}"`, () => {
        // Setup and teardown is taken care of in before, after blocks
        // Apply filter
        if (field === 'Role' || field === 'Počet zastupovaných'){
          cy.get(filterSelector[field])
            .select(value)
        } else {
          cy.get(filterSelector[field])
            .clear()
            .type(value)
        }
        
        // Verify
        cy.get('table tbody tr').each(($row) => {
        if (field === 'E-mail') {
          const actual = $row.find('td').eq(0).text().trim().toLowerCase()
          expect(actual).to.contain(value.toLowerCase())
        }

        if (field === 'Role') {
          const actual = $row.find('td').eq(1).text().trim().toLowerCase()
          expect(actual).to.contain(value.toLowerCase())
        }

        if (field === 'Počet zastupovaných') {
          const actual = parseInt($row.find('td').eq(4).text().trim())
          expect(actual).to.be.greaterThan(1)
        }
        })
  
        // Reset filter
        if (field === 'Role' || field === 'Počet zastupovaných') {
          cy.get(filterSelector[field])
            .select('Vše')
        } else {
          cy.get(filterSelector[field])
            .clear()
        }
    })
  })

  it('Admin adds a role to a user', () => {
    cy.contains('td', 'testuser@example.cz')
      .closest('tr')
      .contains('button', 'Upravit')
      .click()
  
    cy.get('input.form-control[value="testuser@example.cz"]')
      .closest('tr')
      .within(() => {
        cy.contains('label', 'TRAINER')
          .click()

        cy.contains('button', 'Potvrdit změny')
          .click()
      })
    cy.wait(300) 

    // Verify
    cy.contains('td', 'testuser@example.cz')
      .closest('tr')
      .find('td').eq(1).then(($td) => {
        expect($td.text()).to.include('PLAYER')
        expect($td.text()).to.include('TRAINER')
      })
  })
  
  it('Admin removes a role from a user', () => {
    cy.contains('td', 'testuser@example.cz')
      .closest('tr')
      .contains('button', 'Upravit')
      .click()

    cy.get('input.form-control[value="testuser@example.cz"]')
      .closest('tr')
      .within(() => {
        cy.contains('label', 'TRAINER')
          .click()
        
        cy.contains('button', 'Potvrdit změny')
          .click()
      })
    cy.wait(300)

    // Verify
    cy.contains('td', 'testuser@example.cz')
      .closest('tr')
      .find('td').eq(1).then(($td) => {
        expect($td.text()).to.include('PLAYER')
        expect($td.text()).not.to.include('TRAINER')
      })
  })

  it('Admin links a user to a member as "Sám za sebe"', () => {
    cy.contains('td', 'martin.racek@gmail.com')
      .closest('tr')
      .within(() => {
        cy.get('select[aria-label^="link-member"]')
          .contains('option', 'Martin Racek').then(($option) => {
            cy.get('select[aria-label^="link-member"]')
              .select($option.val())
          })
        cy.get('select[aria-label^="link-role"]')
          .select('MEMBER_SELF')
  
        cy.get('button[aria-label^="link-submit"]')
          .click()
      })
    cy.wait(300)

    // Verify
    cy.contains('td', 'martin.racek@gmail.com')
    .closest('tr')
    .find('td').eq(5)
    .within(() => {
      cy.contains('Martin Racek')
        .should('be.visible')
      cy.contains('Výchozí')
        .should('be.visible')
      cy.contains('Sám za sebe')
        .should('be.visible')
      cy.contains('button', 'Zrušit propojení')
        .should('be.visible')
    })
  })

  it('Admin cannot link the same member to a user twice', () => {
    cy.on('uncaught:exception', () => false)

    cy.contains('td', 'martin.racek@gmail.com')
      .closest('tr')
      .within(() => {
        cy.get('select[aria-label^="link-member"]')
          .contains('option', 'Martin Racek').then(($option) => {
            cy.get('select[aria-label^="link-member"]')
              .select($option.val())
          })
  
        cy.get('select[aria-label^="link-role"]')
          .select('GUARDIAN')
  
        cy.get('button[aria-label^="link-submit"]')
          .click()
      })
    cy.wait(300)

    // Verify
    let count = 0

    cy.contains('td', 'martin.racek@gmail.com')
      .closest('tr')
      .find('td').eq(5)
      .find('span.fw-semibold').each(($span) => {
        if ($span.text().includes('Martin Racek')) {
          count++
        }
      }).then(() => {
      expect(count).to.eq(1)
    })
  })

  it('Admin removes a member link from a user', () => {
    cy.contains('td', 'martin.racek@gmail.com')
      .closest('tr')
      .find('td').eq(5)
      .within(() => {
        cy.contains('Martin Racek')
          .should('be.visible')
        cy.contains('button', 'Zrušit propojení')
          .should('be.visible')
          .click()
    })
    cy.wait(300)

    // Verify
    cy.contains('td', 'martin.racek@gmail.com')
      .closest('tr')
      .find('td').eq(5)
      .should('contain', 'Bez propojených členů')
  })

})

describe('User management - Known bugs', () => {

  before(() => {
    cy.loginAs('admin')
    cy.visit('/users')

    cy.fixture('users').then((users) => {
      users.forEach((user) => {
        if(user.isLegitScenario === false){
          cy.createUser(user.email, user.password, user.role)
        }
      })
    })

    cy.createUser('admin2@example.cz','admin2','ADMIN')

    cy.createMember('Juraj', 'Cechvala', 'juraj.cechvala@gmail.com')
    cy.createMember('Jozef', 'Turoci', 'jojo@gmail.com')
  })
  
  after(() => {
    cy.loginAs('admin')
    cy.visit('/users')

    cy.fixture('users').then((users) => {
      users.forEach((user) => {
        if (user.shouldDelete && user.isLegitScenario === false){
          cy.deleteUser(user.email)
        }
      })
    })
  
    cy.deleteMember('Juraj', 'Cechvala')
    cy.deleteMember('Jozef', 'Turoci')
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/users')
    cy.contains('h1', 'Uživatelé')
      .should('be.visible')
  })

  it('Admin cannot create a user without an email [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)
    
    cy.get('#new-user-password')
      .type('heslo123')
    cy.contains('label', 'PLAYER')
      .click()
    cy.contains('button', 'Vytvořit uživatele')
      .click()
  
    // Verify
    cy.contains('E-mail je povinný')
      .should('be.visible')
  })

  it('Admin cannot create a user with an already existing email [@known-bug]', () => {
    // System behaves correctly in terms of not creating a new user
    // but without specification I assumed that error masseg shold pop up
    cy.on('uncaught:exception', () => false)

    // User "existujuci.uzivatel@example.cz" already exists
    cy.get('#new-user-email')
      .type('existujuci.uzivatel@example.cz')
    cy.get('#new-user-password')
      .type('heslo123')
    cy.contains('label', 'PLAYER')
      .click()
    cy.contains('button', 'Vytvořit uživatele')
      .click()
  
    // Verify
    cy.contains('Uživatel s tímto e-mailem již existuje')
      .should('be.visible')
  })
  
  it('Admin creates a user without selecting a role [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)
    
    cy.get('#new-user-email')
      .type('norole@example.cz')
    cy.get('#new-user-password')
      .type('heslo123')
    cy.contains('button', 'Vytvořit uživatele')
      .click()
  
    // Verify
    cy.contains('Rola je povinná')
      .should('be.visible')
    cy.contains('td', 'norole@example.cz')
      .should('not.exist')
  })

  it('Deleting own account does not remove it from the list in the current session [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)

    cy.loginAs('admin2')
    cy.visit('/users')
    
    cy.contains('td', 'admin2@example.cz')
      .closest('tr')
      .contains('button', 'Smazat')
      .click()

    // Verify
    cy.contains('td', 'admin2@example.cz')
      .should('not.exist')

    cy.reload()

    cy.url()
      .should('include', '/login')

    cy.get('div.alert.alert-danger')
      .should('be.visible')
    cy.contains('Odhlásit se')
      .should('not.exist')
  })

  it('Admin cannot link a different member as "Sám za sebe" attorney [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)

    cy.contains('td', 'juraj.cechvala@gmail.com')
      .closest('tr')
      .within(() => {
        cy.get('select[aria-label^="link-member"]')
          .contains('option', 'Jozef Turoci').then(($option) => {
            cy.get('select[aria-label^="link-member"]')
              .select($option.val())
          })

        cy.get('select[aria-label^="link-role"]')
          .select('MEMBER_SELF')

        cy.get('button[aria-label^="link-submit"]')
          .click()
      })
    cy.wait(300)

    // Verify
    cy.contains('td', 'juraj.cechvala@gmail.com')
      .closest('tr')
      .find('td').eq(5)
      .should('contain', 'Bez propojených členů')
  })

  // TO DO

  // it('Password visibility toggle is disabled after clicking outside the field [@known-bug] [@ui-label]', () => {

  it('Admin cannot delete a user that has/had a linked member due to DB malfunction [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)
    
    cy.contains('td', 'ales.kubis@gmail.com')
      .closest('tr')
      .within(() => {
        cy.get('select[aria-label^="link-member"]')
          .contains('option', 'Jozef Turoci').then(($option) => {
            cy.get('select[aria-label^="link-member"]')
              .select($option.val())
          })
  
        cy.get('select[aria-label^="link-role"]')
          .select('GUARDIAN')
  
        cy.get('button[aria-label^="link-submit"]')
          .click()
      })
    cy.wait(300)

    // Verify
    cy.contains('td', 'ales.kubis@gmail.com')
      .closest('tr')
      .find('td').eq(5)
      .within(() => {
        cy.contains('Jozef Turoci')
          .should('be.visible')
        cy.contains('Výchozí')
          .should('be.visible')
        cy.contains('Sám za sebe')
          .should('be.visible')
        cy.contains('button', 'Zrušit propojení')
          .should('be.visible')
      })

    cy.contains('tr', 'ales.kubis@gmail.com')
      .contains('button', 'Smazat')
      .click()

    // Verify
    cy.contains('td', 'ales.kubis@gmail.com')
      .should('not.exist')      
  })
})

/**
 * This module implements scenarios from the members.feature file
 * 
 * In total 20 tests
 * Expected results:
 *  - 13 pass
 *  - 7 fails
 * 
 * I try to implement each test case like was shown on lessons:
 *    - setup
 *    - exercise
 *    - verify
 *    - teardown
 * It's difficult to differenciate between setup and exercise in some
 * test cases, therefore I higlight with comment just the verification parts.
 * 
 * I had to divide the test fcases into two individual describe blocks
 * because of how slow the cypress run when databse had more data stored.
 * 
 */

describe('Member management - Legit scenarios', () => {

  before(() => {
    cy.loginAs('admin')
    cy.fixture('member_filtering').then((members) => {
      members.forEach((m) => {
        cy.createMember(m.firstName, m.lastName, m.email)
        if (m.team) {
          cy.assignMemberToTeam(m.firstName, m.lastName, m.team, m.teamDate)
        }
      })
    })
  })

  after(() => {
    cy.loginAs('admin')
    cy.fixture('member_filtering').then((members) => {
      members.forEach((m) => {
        cy.deleteMember(m.firstName, m.lastName)
      })
    })
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/members')
    cy.contains('h1', 'Členové')
      .should('be.visible')

    // Make sure optional columns needed by tests are visible.
    cy.ensureColumnVisible('Stav')
    cy.ensureColumnVisible('Týmy')
    cy.ensureColumnVisible('Rok narození')
    cy.ensureColumnVisible('E-mail')
  })

  it('Admin adds a new member with required fields', () => {
    cy.createMember('Janko', 'Mrkvicka', 'janko.mrkvicka@gmail.com')
    cy.deleteMember('Janko', 'Mrkvicka')
  })

  it('Admin changes details about a member', () => {
    cy.createMember('Pavol', 'Barta', 'palo.barta@example.cz')
    
    cy.contains('td', 'palo.barta@example.cz')
      .closest('tr')
      .contains('td', 'Pavol')
      .click()
      
    cy.url()
      .should('include', '/members/')

    cy.contains('label', 'Sekundární telefon')
      .parent()
      .find('input.form-control')
      .clear()
      .type('+421908908908')
  
    cy.contains('button', 'Uložit člena')
      .click()

    // Verify
    cy.contains('Změny byly uloženy')
      .should('be.visible')
    
    cy.deleteMember('Pavol', 'Barta')
  })

  it('Admin permanently deletes a member', () => {
    cy.createMember('Anthony', 'Joshua', 'anthony@gmail.com')
    cy.deleteMember('Anthony', 'Joshua')
  })

  /**
   * Cypress cannot reliably set invalid dates in input[type="date"].
   * API/CYPRESS (not sure) returns error that can't be handled which results
   * in failed tests altough the web app beahvior is correct.
   * Maybe it's possible to overcome this obstacle but I didn't yet figure how.
   */

  // it(`Admin cannot assign member to team with invalid date input test ${index + 1}`, () => {})

  it('Admin assigns member to a team', () => {
    cy.createMember('Julius', 'Cezar', 'julko@seznam.com')
    cy.assignMemberToTeam('Julius', 'Cezar', 'B muži', '2025-05-05')
    cy.deleteMember('Julius', 'Cezar')
  })

  it('Admin removes a member from a team', () => {
    cy.createMember('Andrej', 'Mikus', 'miki@gmail.com')
    cy.assignMemberToTeam('Andrej', 'Mikus', 'B muži', '2025-05-05')

    cy.contains('td', 'miki@gmail.com')
      .closest('tr')
      .contains('td', 'Andrej')
      .click()

    cy.contains('h2', 'Týmy')
      .closest('section')
      .within(() => {
        cy.contains('tr', 'B muži')
          .within(() => {
            cy.contains('button', '-')
              .click()
          })
      })

    cy.visit('/members')

    cy.contains('td', 'miki@gmail.com')
      .closest('tr')
      .contains('button', 'B muži')
      .should('not.exist')

    cy.deleteMember('Andrej', 'Mikus')
  })

  // ********************* Searching and Filtering *********************

  const filterBy = [
    { field: 'Jméno', value: 'Tom', colIndex: 1 },
    { field: 'Příjmení', value: 'áková', colIndex: 2 },
    { field: 'Stav', value: 'Aktivní', colIndex: 3 },
    { field: 'Týmy', value: 'b mu', colIndex: 4 },
    { field: 'Rok narození', value: '198', colIndex: 5 },
    { field: 'E-mail', value: 'example', colIndex: 6 },
  ]

  filterBy.forEach(({ field, value, colIndex }) => {
    it(`Admin filters members by "${field}"`, () => {
      // Apply filter
      if (field === 'Stav') {
        cy.contains('th', 'Stav')
          .find('select.form-select')
          .select(value)
        cy.wait(300)
      } else {
        cy.contains('th', field)
          .find('input.form-control')
          .clear()
          .type(value)
      }

      // Verify
      cy.get('table tbody tr').each(($row) => {
        const actual = $row.find('td').eq(colIndex).text().trim().toLowerCase()
        const expected = value.trim().toLowerCase()

        if (field === 'Stav'){
          expect(actual).to.eq(expected)
        }else{
          expect(actual).to.contain(expected)
        }
      })

      // Reset filter
      if (field === 'Stav') {
        cy.contains('th', 'Stav')
          .find('select.form-select')
          .select('Všechny stavy')
      } else {
        cy.contains('th', field)
          .find('input.form-control')
          .clear()
      }
    })
  })

  it('Admin combines name and status filters', () => {
    // Apply filters
    cy.contains('th', 'Stav')
      .find('select.form-select')
      .select('Aktivní')
    cy.wait(300)

    cy.contains('th', 'Jméno')
      .find('input.form-control')
      .clear()
      .type('Tom')

    // Verify
    cy.get('table tbody tr').each(($row) => {
      expect($row.find('td').eq(3).text().trim().toLowerCase()).to.eq('aktivní')
      expect($row.find('td').eq(1).text().trim().toLowerCase()).to.contain('tom')
    })

    // Reset filter
    cy.contains('th', 'Stav')
      .find('select.form-select')
      .select('Všechny stavy')

    cy.contains('th', 'Jméno')
      .find('input.form-control')
      .clear()
  })
  
  it('Member assigned to multiple teams appears once in filtered list', () => {
    cy.createMember('Martin', 'Burcan')
    cy.assignMemberToTeam('Martin', 'Burcan', 'Starší žáci', '2025-05-05')
    cy.assignMemberToTeam('Martin', 'Burcan', 'Mladší žáci', '2025-05-05')

    cy.contains('th', 'Týmy')
      .find('input.form-control')
      .clear()
      .type('A')

    // Count how many rows contain "Martin Burcan" since he's the only 
    // member with 2 teams assigned where both of them contain subtring 'a'
    let count = 0

    cy.get('table tbody tr').each(($row) => {
      const text = $row.text()
      if (text.includes('Martin') && text.includes('Burcan')) {
        count++
      }
    }).then(() => {
      // Verify
      expect(count).to.eq(1)
    })

    // Reset filter
    cy.contains('th', 'Týmy')
      .find('input.form-control')
      .clear()

    cy.deleteMember('Martin', 'Burcan')
  })
})

describe('Member management - Known bugs', () => {

  before(() => {
    cy.loginAs('admin')
    
    cy.createMember('Janko', 'Mrkvicka')

    cy.createMember('Daemon', 'Targeryan', 'badass@seznam.com')
    cy.assignMemberToTeam('Daemon', 'Targeryan', 'Starší přípravka', '2025-05-05')
    cy.assignMemberToTeam('Daemon', 'Targeryan', 'B muži', '2025-05-05')

  })

 /**
  * TO DO
  * 
  * I didn't manage to fix the problem with this after block,
  * therefore teardown isn't done at all for these tests.
  */

  /*
  after(() => {
    cy.clearCookies()
    cy.login()
    
    cy.deleteMember('Janko', 'Mrkvicka')

    cy.deleteMember('Albert', 'Kamus')
    cy.deleteMember('Bianka', 'Rumanova')
    cy.deleteMember('Cecil', 'Kiwi')
    cy.deleteMember('Dano', 'Dangl')
    cy.deleteMember('Vladimir', 'Hribik')

    cy.deleteMember('Daemon', 'Targeryan')
  })
  */

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/members')
    cy.contains('h1', 'Členové')
      .should('be.visible')
  })

  it('Admin cannot add a member that already exists [@known-bug]', () => {
    cy.contains('a', 'Přidat nového člena')
      .click()

    cy.get('#new-member-first-name')
      .type('Janko')
    cy.get('#new-member-last-name')
      .type('Mrkvicka')
    cy.contains('button', 'Přidat člena')
      .click()

    // Verify
    cy.contains('Člen s tímto jménem a příjmením již existuje')
      .should('be.visible')
    cy.contains('Trvale odstranit člena')
      .should('not.exist')
  })

  const invalidFieldsFormats = [
    { field: 'Rodné číslo', invalidValue: 'abc123' },
    { field: 'Primární telefon', invalidValue: 'abc123' },
    { field: 'Sekundární telefon', invalidValue: 'abc123' },
    { field: 'Primární email', invalidValue: 'abc123' },
    { field: 'Sekundární email', invalidValue: 'abc123' },
  ]

  const fieldSelectorByName = {
    'Rodné číslo': '#new-member-national-id',
    'Primární telefon': '#new-member-primary-phone',
    'Sekundární telefon': '#new-member-secondary-phone',
    'Primární email': '#new-member-primary-email',
    'Sekundární email': '#new-member-secondary-email',
  }

  const uniqueNames = [
    { name: 'Albert', surname: 'Kamus' },
    { name: 'Bianka', surname: 'Rumanova' },
    { name: 'Cecil', surname: 'Kiwi' },
    { name: 'Dano', surname: 'Dangl' },
    { name: 'Vladimir', surname: 'Hribik' },
  ]

  invalidFieldsFormats.forEach(({ field, invalidValue }, index) => {
    it(`Admin cannot add member with invalid format in "${field}" field [@known-bug]`, () => {

      cy.contains('a', 'Přidat nového člena')
        .click()

      cy.get('#new-member-first-name')
        .type(uniqueNames[index].name)
      cy.get('#new-member-last-name')
        .type(uniqueNames[index].surname)
      cy.get(fieldSelectorByName[field])
        .type(invalidValue)

      cy.contains('button', 'Přidat člena')
        .click()

      cy.contains('Nevalidní formát vyplněného pole')
        .should('be.visible')

      // Verify
      cy.visit('/members')
      cy.contains('td', uniqueNames[index].name)
        .closest('tr')
        .within(() => {
          cy.contains('td', uniqueNames[index].surname)
            .should('not.exist')
        })
    })
  })

  it('Deleted team should not appear in members team assignments [@known-bug]', () => {
    // Member Daemon Targeryan with 2 assigned teams already exists

    cy.visit('/teams')
    cy.contains('td', 'Starší přípravka')
      .closest('tr')
      .within(() => {
        cy.contains('button', 'Smazat')
          .click()
      })

    // Verify
    cy.contains('td', 'Starší přípravka')
      .should('not.exist')

    cy.visit('/members')
    cy.ensureColumnVisible('E-mail')

    cy.contains('td', 'badass@seznam.com')
      .closest('tr')
      .within(() => {
        cy.contains('button', 'B muži')
          .should('be.visible')

        cy.contains('button', 'Starší přípravka')
          .should('not.exist')
      })
  })
})

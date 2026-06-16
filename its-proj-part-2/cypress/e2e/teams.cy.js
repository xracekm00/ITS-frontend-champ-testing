/**
 * This module implements scenarios from the teams.feature file
 * 
 * In total 5 tests
 * Expected results:
 *  - 3 pass
 *  - 2 fails
 */
describe('Team management', () => {

  before(() => {
    cy.fixture('teams').then((teams) => {
      cy.loginAs('admin')
      teams.forEach((t) => {
        cy.createTeam(t.name, t.note)
      })
    })
  })

  after(() => {
    cy.fixture('teams').then((teams) => {
      cy.loginAs('admin')
      teams.forEach((t) => {
        if(t.deleteAfter){
          cy.deleteTeam(t.name)
        }
      })
      cy.deleteTeam('Dolny Ohaj')
    })
  })

  beforeEach(() => {
    cy.loginAs('admin')
    cy.visit('/teams')
    cy.contains('h1', 'Týmy')
      .should('be.visible')
  })

  it('Admin cannot add a new team without specifying a name [@known-bug]', () => {
    cy.on('uncaught:exception', () => false)
    
    cy.contains('button', 'Přidat tým')
      .click()

    // Verify
    cy.contains('Název týmu je povinný')
      .should('be.visible')
  })

  it('Admin cannot add a team with the name of an already existing team [@known-bug]', () => {
    // Team with name 'Kolinany' already exists

    cy.on('uncaught:exception', () => false)

    cy.get('input[placeholder="Název týmu"]')
      .type('Kolinany')
    cy.contains('button', 'Přidat tým')
      .click()
  
    // Verify
    cy.contains('Tým s tímto názvem již existuje')
      .should('be.visible')
    
    let teamCount = 0
    cy.get('table tbody tr').each(($row) => {
      const text = $row.text()
      if (text.includes('Kolinany')) {
        teamCount++
      }
    }).then(() => {
      // Verify
      expect(teamCount).to.eq(1)
    })
  })

  it('Admin adds a new team with a unique name and a note shared with another team', () => {
    // Team 'Tí lepší' with the same note already exist
    cy.createTeam('Tí horší', 'Kategorie starší přípravky')
  
    // Clean up
    cy.deleteTeam('Tí horší')
  })

  it('Admin deletes a team from the team list', () => {
    // Team 'Luzianky' already exists
    cy.deleteTeam('Luzianky')
  })

  it('Admin renames a team', () => {
    // Team 'Horny Ohaj' already exists
    cy.contains('tr', 'Horny Ohaj')
      .contains('button', 'Upravit')
      .click()

  cy.get('input.form-control[value="Horny Ohaj"]')
    .clear()
    .type('Dolny Ohaj')

  cy.contains('button', 'Potvrdit')
    .click()

    // Verify
    cy.contains('td', 'Dolny Ohaj')
      .should('be.visible')
    cy.contains('td', 'Horny Ohaj')
      .should('not.exist')
  })
})

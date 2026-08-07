# ITS - Automated Testing of the CHAMP Web Application

Two-part project for the ITS (Testing and Dynamic Analysis) course at the Faculty of Information Technology, Brno University of Technology. The project designs and implements an automated test suite for CHAMP, a web application for managing a sports club (members, teams, users, payments).

## Structure

### Project 1 - Test Design
BDD test scenarios written in Gherkin, covering member management, team management, user management, payments, and role-based access control (ADMIN, COMMITTEE, TRAINER, MEMBER, PLAYER). Includes traceability matrices mapping test scenarios to application artifacts and activities.

See [`project-1-test-design/`](./project-1-test-design) for the full scenario set and coverage matrices.

### Project 2 - Cypress Implementation
Automated implementation of the scenarios from Project 1 using Cypress. Includes a report on deviations from the original scenarios, scenarios that could not be automated (with reasoning), and mapping between each `.feature` scenario and its corresponding Cypress test.

See [`project-2-cypress-implementation/`](./project-2-cypress-implementation) for the test code and full report.

## Tech Stack

- Gherkin / Cucumber (BDD scenario definition)
- Cypress (test automation)
- JavaScript

## Result Summary

Out of 64 implemented Cypress tests, 45 passed and 19 failed. Failures are expected: several tests intentionally target known bugs in the CHAMP application (documented in the Project 2 report), rather than indicating faults in the test suite itself.

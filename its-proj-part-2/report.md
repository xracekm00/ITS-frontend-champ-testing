# ITS Projekt 2 – Report
 
- **Autor:** Martin Raček (xracekm00)
- **Datum:** 2026-04-28
- **Kontext:** Automatizované Cypress testy pre webovú aplikáciu CHAMP (správa členov klubu). Testy vychádzajú z BDD scénárov navrhnutých v 1. projekte.
- **Dôležité:** V odovzdanom zipe sú navyše priložené `package.json` a `package-lock.json`, ktoré vznikli pri inštalácii Cypressu príkazom `npm install`. Pre spustenie testov je preto potrebné pred `npx cypress run`, spustiť aj `npm install`. Súbor `docker-compose.yml` v zipe nie je zahrnutý na základe vašich inštrukcií k môjmu dotazu z prednášky.
---
 
## Popis úprav testov oproti 1. projektu
 
Implementované testy sú sémanticky ekvivalentné s BDD scénármi z 1. projektu. Nasledujúce drobné odchýlky nemenia účel ani výsledok testovania:
 
- **Členovia a platby:** V niektorých testoch boli nahradené fiktívne mená členov (napr. „Tomáš Novák" → „Peter Fehervary") z dôvodu izolácie testovacích dát.
- **Sumy platieb:** V scenári „Admin cannot match a transaction with an amount exceeding the expected payment" bola suma zmenená z 200 Kč na 1000 Kč (stále presahuje limit, logika testu je zachovaná). Podobne v `before()` bloku pre párovanie bola transakcia „Kebab" zmenená z 200 Kč na 300 Kč, aby bola jednoznačne odlišná.
- **Poradie scenárov:** Testy párování sú navrhnuté ako sekvenčné (výsledok predchádzajúceho testu tvorí predpoklad nasledujúceho).
- **Pridaný test mimo BDD scénárov:** V `users.cy.js` bol pridaný test „Admin cannot delete a user that has/had a linked member due to DB malfunction [@known-bug]", ktorý nie je súčasťou `.feature` súborov. Test odhaľuje chybu na strane DB aplikácie – používateľ s prepojeným členom by mal byť zmazateľný, ale aplikácia to neumožňuje.
### Neimplementované scenáre a dôvody
 
| Scenár | Dôvod |
|--------|-------|
| `members.feature` – Admin cannot assign member to team with invalid date (Scenario Outline) | Cypress nedokáže spoľahlivo zadávať neplatné hodnoty do `input[type="date"]`. API/Cypress vracia nekontrolovateľnú výnimku, hoci správanie aplikácie je správne. Snažil som sa tento scenar implementovat roznymi spôsobmi, no neprišiel som ani na jeden, ktorý bz fungoval. |
| `payments_adding_expected.feature` – Admin cannot create an expected payment with invalid date format | Rovnaký dôvod – neplatný formát dátumu v `input[type="date"]` nie je možné cez Cypress simulovať spoľahlivo. |
| `payments_adding_manual.feature` – Submitting a transaction with "OTHER" reason crashes the payment operations page | Po odoslaní takejto transakcie sa aplikácia dostane do chybového stavu, z ktorého Cypress nedokáže spoľahlivo pokračovať. Scenár dokumentuje known-bug. |
| `payments_mapping.feature` – Admin matches a transaction to an expected payment with partial amount [@known-bug] | Neimplementované z časových dôvodov. |
| `payments_filtering.feature` – všetky scenáre | Neimplementované z časových dôvodov. Filtrovanie platieb funguje rovnako ako filtrovanie v iných častiach aplikácie, ktoré sú pokryté napr. v `members.cy.js`. |
| `users.feature` – Password visibility toggle is disabled after clicking outside the field [@known-bug] | Neimplementované z časových dôvodov. |
---
 
## Mapovanie BDD scénárov na zdrojové kódy
 
> Stĺpec **Line (feature)** uvádza riadok scénára.
> Stĺpec **Line (Cypress)** uvádza riadok, na ktorom začína príslušný `it()` blok. Ak nie je dany test case implementovaný, tak tento riadok reprezentuje komentár s vzsvetlením dôvodu.
> Scenáre označené *[N/A]* neboli implementované.
 
| Scenario file | Line | Cypress file | Line |
|---|---|---|---|
| members.feature | 7 | members.cy.js | 58 |
| members.feature | 16 | members.cy.js | 295 |
| members.feature | 25 | members.cy.js | 338 |
| members.feature | 42 | members.cy.js | 63 |
| members.feature | 49 | members.cy.js | 90 |
| members.feature | 56 | *[N/A]* | 102 |
| members.feature | 71 | members.cy.js | 104 |
| members.feature | 79 | members.cy.js | 110 |
| members.feature | 87 | members.cy.js | 367 |
| members.feature | 96 | members.cy.js | 151 |
| members.feature | 101 | members.cy.js | 151 |
| members.feature | 106 | members.cy.js | 151 |
| members.feature | 111 | members.cy.js | 151 |
| members.feature | 117 | members.cy.js | 151 |
| members.feature | 122 | members.cy.js | 151 |
| members.feature | 131 | members.cy.js | 190 |
| members.feature | 139 | members.cy.js | 218 |
| teams.feature | 8 | teams.cy.js | 39 |
| teams.feature | 14 | teams.cy.js | 50 |
| teams.feature | 21 | teams.cy.js | 76 |
| teams.feature | 27 | teams.cy.js | 84 |
| teams.feature | 32 | teams.cy.js | 89 |
| permissions.feature | 5 | permissions.cy.js | 55 |
| permissions.feature | 18 | permissions.cy.js | 79 |
| permissions.feature | 22 | permissions.cy.js | 87 |
| permissions.feature | 32 | permissions.cy.js | 108 |
| permissions.feature | 43 | permissions.cy.js | 135 |
| permissions.feature | 53 | permissions.cy.js | 156 |
| permissions.feature | 62 | permissions.cy.js | 189 |
| permissions.feature | 68 | permissions.cy.js | 209 |
| permissions.feature | 76 | permissions.cy.js | 224 |
| permissions.feature | 76 | permissions.cy.js | 249 |
| permissions.feature | 95 | permissions.cy.js | 274 |
| payments_mapping.feature | 9 | payments_mapping.cy.js | 37 |
| payments_mapping.feature | 24 | *[N/A]* | 214 |
| payments_mapping.feature | 38 | payments_mapping.cy.js | 102 |
| payments_mapping.feature | 50 | payments_mapping.cy.js | 166 |
| payments_adding_expected.feature | 9 | *[N/A]* | 28 |
| payments_adding_expected.feature | 22 | *[N/A]* | 57 |
| payments_adding_manual.feature | 9 | *[N/A]* | 26 |
| payments_adding_manual.feature | 23 | *[N/A]* | 83 |
| payments_adding_manual.feature | 32 | *[N/A]* | 54 |
| payments_filtering.feature | 9 | *[N/A]* | – |
| payments_filtering.feature | 14 | *[N/A]* | – |
| payments_filtering.feature | 19 | *[N/A]* | – |
| payments_filtering.feature | 26 | *[N/A]* | – |
| users.feature | 9 | users.cy.js | 56 |
| users.feature | 17 | users.cy.js | 342 |
| users.feature | 25 | users.cy.js | 357 |
| users.feature | 34 | users.cy.js | 377 |
| users.feature | 41 | users.cy.js | 74 |
| users.feature | 56 | users.cy.js | 116 |
| users.feature | 61 | users.cy.js | 116 |
| users.feature | 67 | users.cy.js | 116 |
| users.feature | 75 | users.cy.js | 61 |
| users.feature | 81 | users.cy.js | 394 |
| users.feature | 89 | users.cy.js | 157 |
| users.feature | 97 | users.cy.js | 183 |
| users.feature | 108 | users.cy.js | 209 |
| users.feature | 116 | users.cy.js | 277 |
| users.feature | 121 | users.cy.js | 242 |
| users.feature | 129 | users.cy.js | 420 |
| users.feature | 138 | *[N/A]* | 449 |
| *[extra test – DB bug]* | – | users.cy.js | 451 |
---
### Zhrnutie
- Každý test-file obsahuje hlavičku, v ktorej je uvedené koľko testov implementuje a očakávané správanie: `pass count`, `fail count`,
- Niektoré testy sú implementované tak, abz zlyhali, keďže testovaná webová aplikácia má zavedené množstvo chýb,
- Nestihol som naimplementovať všetky scenáre, za čo sa ospravedlňujem,
- Očakávaný výsledok `npx cypress run`: 

| Spec | Time | Tests | Passing | Failing | Pending | Skipped |
|------|------|-------|---------|---------|---------|---------|
| members.cy.js | 02:46 | 20 | 13 | 7 | – | – |
| payments_adding_expected.cy.js | 00:12 | 1 | 1 | – | – | – |
| payments_adding_manual.cy.js | 00:25 | 6 | 2 | 4 | – | – |
| payments_filtering.cy.js | 1ms | – | – | – | – | – |
| payments_mapping.cy.js | 00:35 | 3 | 3 | – | – | – |
| permissions.cy.js | 00:30 | 11 | 11 | – | – | – |
| teams.cy.js | 00:23 | 5 | 3 | 2 | – | – |
| users.cy.js | 01:33 | 18 | 12 | 6 | – | – |
| **Celkom** | **06:28** | **64** | **45** | **19** | **–** | **–** |

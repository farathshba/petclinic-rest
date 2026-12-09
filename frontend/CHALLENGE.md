# Module C1 — Frontend Bug & Vulnerability Hunt

You are testing the PetClinic web frontend in an **offline lab**. Use
Selenium (any language), the browser DevTools, and your eyes. No internet
access is available or required.

## Rules

1. The frontend talks to the PetClinic REST API running on
   `http://localhost:9966/petclinic/api`.
2. Serve the frontend with the static server provided on the lab machine
   (do not open `index.html` from disk).
3. Every interactive element carries a `data-testid` attribute — use those
   for locators.
4. Restarting the backend reseeds the database: a restart is a full reset.
5. Hunt for **defects and security vulnerabilities in the frontend**:
   incorrect behavior, missing checks, and anything an attacker could
   abuse through the browser. Evidence beats suspicion: capture a
   screenshot, the DOM state, or a reproducible step list for each finding.
6. Write a short bug report for each finding: title, steps to reproduce,
   expected vs actual, severity (Critical / Major / Minor), and evidence.

## What to look at

- Rendering of data coming from the API (owner names, addresses, pet
  names, visit notes) — what happens with special characters?
- The URL hash (`#...`) — what does the app do with values from the
  address bar?
- The Staff Login area — how is the session decided, stored, and enforced?
- Anything in the page source a tester should not find.
- Input validation: what is enforced where, and can it be bypassed?
- Anything that navigates the browser based on user-controllable input.

## Submitting

Work through `TEST-QUESTIONS.md`. Submit one bug report per finding,
referencing the question number. Bonus points for findings not listed
in the questions.

Good hunting.

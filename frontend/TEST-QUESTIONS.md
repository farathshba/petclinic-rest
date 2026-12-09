# Module C1 — Test Questions

Answer each question with evidence: a Selenium script, a DOM snippet, a
screenshot, or an exact step list. One bug report per finding, referencing
the question number (e.g. `Q3`).

## Rendering & injection

**Q1.** An owner with the last name `O'Brien<script>alert(1)</script>` has
been added through the API (a helper script is on the lab machine). Load
the Owners page and the owner's detail page. What happens, and why? What
class of vulnerability is this, and what is the impact if an attacker can
store it?

**Q2.** A pet's visit description contains HTML markup. Inspect how the
Visit history renders inside the owner detail page. Which fields are safe
and which are not? List every unsafe field you can prove.

**Q3.** The app supports a "welcome back" banner driven by the URL hash,
e.g. `index.html#welcome=Max`. Craft a URL that makes the page execute
JavaScript of your choice. Write a Selenium test that proves execution.

## Session & access control

**Q4.** The Delete button for owners is only shown to staff. Without
logging in, can you make the app treat you as an admin? Show the easiest
bypass and explain what a tester concludes about client-side access
control.

**Q5.** Log in as staff. Where does the app keep the session state, and
what exactly is stored there? Assess whether anything stored should not
be, and what an attacker with brief access to the browser could recover.

**Q6.** Inspect the shipped JavaScript (`app.js` and the rendered page).
Find at least one secret that gives you information an outsider should
not have. Where did you find it, and how would you report it?

## Navigation

**Q7.** The app reads a `#goto=` value from the URL. Where does it send
the browser? Demonstrate a URL that navigates a victim to a destination
of your choice, and name the vulnerability class.

## Validation

**Q8.** Add a pet with a birth date in the future through the UI. Then
add the same pet with a future birth date **bypassing the UI** (Selenium
script or direct API call). Compare the two results. Where does the
enforcement actually live, and what is the defect?

**Q9.** The telephone field on the Add Owner form accepts anything. Is
that a frontend defect, a backend defect, or both? Design a test that
settles the question.

## Reporting

**Q10.** Of all findings above, pick the three you would fix first.
Justify the order using severity and exploitability. Your justification
is scored, not just the list.

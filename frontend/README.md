# PetClinic Frontend (Exercise 03 companion)

A dependency-free static web UI for the PetClinic REST API. No build tools,
no npm install — just serve the folder and point it at the backend.

Built for the Selenium / UI automation exercise (Module C1) and for anyone
who prefers clicking over `curl`.

## Run it

1. Start the backend (from the repo root):

   ```bash
   ./mvnw spring-boot:run
   # API on http://localhost:9966/petclinic/api
   ```

2. Serve this folder with any static server, e.g.:

   ```bash
   cd frontend
   python3 -m http.server 8080
   ```

3. Open <http://localhost:8080>.

> Serve over HTTP, don't open `index.html` directly from disk: `fetch`
> from a `file://` page is blocked by browsers.

## Configuration

The API base URL defaults to `http://localhost:9966/petclinic/api` and can be
changed without editing code:

```js
localStorage.setItem('petclinic.apiBase', 'http://localhost:9966/petclinic/api');
```

## Features

- Owners: list, search by last name, add, edit, delete
- Owner detail: pets with type and birth date, visit history
- Add pet (type picker loaded from `/api/pettypes`), add visit
- Veterinarians list with specialties
- Staff login area for administrative actions
- `data-testid` attributes on every interactive element for stable Selenium
  selectors
- HTTP status of every write shown in messages/toasts — useful for spotting
  API contract bugs

## For the Selenium exercise

Prefer `data-testid` locators over CSS paths: they stay stable when styling
changes. Example (Python):

```python
driver.find_element(By.CSS_SELECTOR, '[data-testid="btn-add-owner"]').click()
```

> ⚠️ If you run this frontend against the `challenge` branch backend, some
> UI actions will misbehave. That is intentional — the challenge branch
> contains seeded defects. Trust the UI's symptoms, but confirm with API
> tests before filing a bug report.

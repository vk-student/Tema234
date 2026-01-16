# Cat Facts Dashboard (Tema 2)

Aplicație web simplă (HTML/CSS/JS) care integrează un API extern și afișează dinamic datele în interfață.
Scopul proiectului este demonstrarea unui flux de lucru profesionist: Git (branch, commit-uri, PR),
integrare API, debugging și colaborare cu AI (Prompt Engineering).

---

## API folosit
- **Cat Facts API**
- Endpoint: `https://catfact.ninja/fact`
- Răspuns: JSON cu câmpurile:
    - `fact` (string) – textul curiozității
    - `length` (number) – lungimea textului

---

## Funcționalități
- Generează un **fapt random** despre pisici la apăsarea butonului.
- Afișează **metadata** despre cerere (URL, status HTTP / eroare, timp răspuns, lungime, ora update).
- Păstrează un **istoric** (ultimele 5 facts).
- Include **monitoring prin logs** în consola browser-ului (F12 → Console).
- Gestionează erorile cu **try/catch** și le afișează clar atât în UI, cât și prin `alert()`.

---

## Cerințe îndeplinite (interfață)
Aplicația afișează datele în DOM folosind cel puțin 4 tipuri de elemente:
1. **Text**: factul afișat în pagină.
2. **Media/visual**: icon SVG + badge de status (IDLE/LOADING/READY/ERROR).
3. **Tabel/Listă**: tabel pentru metadata + listă pentru istoric.
4. **Control**: buton de refresh (“Generează un fapt nou”) + buton pentru copiere.

---

## Cum rulezi proiectul
1. Clonează repository-ul:

   ```bash
   git clone <repo_url>
   cd <repo_folder>
   ```

   Deschide `index.html` în browser.

   Recomandare: pentru funcția de copiere (clipboard), e preferabil să rulezi pagina printr-un server local
   (ex: VS Code Live Server), deoarece unele browsere pot limita clipboard-ul pe `file://`.

   Deschide consola pentru logs: F12 → Console.

---

## Structura proiectului
- `index.html` – structura paginii
- `style.css` – stilizarea interfeței
- `script.js` – logica: fetch API, actualizare DOM, logs, tratare erori
- `README.md` – descriere și instrucțiuni

---

## Git workflow
Dezvoltarea s-a realizat pe branch-ul `Exersare`, cu commit-uri descriptive pe parcursul integrării,
și Pull Request către `main` ca dovadă a procesului.

---

## Link GitHub
- Repository: `<link_repo>`
- Pull Request: `<link_PR>`

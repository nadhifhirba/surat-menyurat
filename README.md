# Surat Menyurat

Formal Indonesian letter templates: pick a template, fill the fields, preview the
result, then export or save it.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`.

## Status

Prototype. Templates and field definitions live in `src/lib/templates.ts`; saved letters
persist in `localStorage`. Export produces a PDF in the browser with jsPDF, so long
letters can paginate awkwardly. The letter wording is a starting point, not legal advice —
have a notary or legal team review anything you send.

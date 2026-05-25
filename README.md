# Generator Faktur PDF (!AI generated!)

Aplikacja Next.js (App Router) do tworzenia faktur, zapisu danych w localStorage, generowania PDF i resetu formularza po wygenerowaniu dokumentu.

## Wymagania

- Node.js 22+
- npm 10+

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Skrypty

```bash
npm run dev        # start dev server
npm run build      # build produkcyjny
npm run start      # uruchomienie buildu
npm run lint       # eslint
npm run test       # unit + integration (vitest)
npm run test:e2e   # testy e2e (playwright)
```

## Architektura

- `app/` – routing i layout
- `components/` – komponenty UI (`InvoiceForm`)
- `lib/` – logika biznesowa, storage hook, PDF
- `types/` – typy domenowe faktury
- `tests/` – testy unit/integration/e2e

## Funkcje

- Formularz faktury z dynamicznymi pozycjami
- Automatyczne wyliczanie netto/VAT/brutto
- Kwota słownie (PL)
- Persistencja w localStorage z wersjonowaniem i debounce
- Odtwarzanie danych po odświeżeniu/przeglądarce
- Generowanie PDF A4 (`Faktura_<numer>.pdf`)
- Reset stanu i localStorage po wygenerowaniu PDF

## Docker

### Dev

```bash
docker compose -f docker-compose.dev.yml up
```

### Prod

```bash
docker compose -f docker-compose.prod.yml up --build
```

Aplikacja dostępna na `http://localhost:3000`.

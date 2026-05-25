# ✅ CHECKLISTA – Generator Faktur PDF (Next.js + TS + Tailwind + Docker)

---

## 📦 1. Projekt i konfiguracja

- [ ] Utworzyć repozytorium projektu
- [ ] Zainicjalizować Next.js (App Router)
- [ ] Skonfigurować TypeScript
- [ ] Skonfigurować Tailwind CSS
- [ ] Skonfigurować ESLint
- [ ] Skonfigurować Prettier
- [ ] Skonfigurować aliasy importów
- [ ] Utworzyć strukturę katalogów projektu

---

## 🧩 2. Model danych (TypeScript)

- [x] Zdefiniować typ `Invoice`
- [x] Zdefiniować typ `InvoiceItem`
- [x] Zdefiniować typ `Party` (sprzedawca/nabywca)
- [x] Zdefiniować typ `InvoiceSummary`
- [x] Zdefiniować typ `PaymentInfo`
- [x] Utworzyć domyślny stan faktury

---

## 🖥️ 3. Formularz faktury (UI)

### Meta faktury

- [x] Numer faktury
- [x] Miejsce wystawienia
- [x] Data wystawienia
- [x] Data sprzedaży

### Sprzedawca

- [x] Nazwa sprzedawcy
- [x] Adres sprzedawcy

### Nabywca

- [x] Nazwa nabywcy
- [x] NIP
- [x] Adres nabywcy

### Pozycje faktury

- [x] Dynamiczna lista pozycji
- [x] Dodawanie pozycji
- [x] Usuwanie pozycji
- [x] Pola: nazwa, jm., ilość, cena netto, stawka VAT
- [x] Automatyczne przeliczanie wartości netto
- [x] Automatyczne przeliczanie VAT
- [x] Automatyczne przeliczanie brutto

### Podsumowanie

- [x] Razem netto
- [x] Razem VAT
- [x] Razem brutto
- [x] Do zapłaty
- [x] Kwota słownie

### Płatność

- [x] Sposób płatności
- [x] Termin płatności

### Uwagi

- [x] Pole uwag

---

## 💾 4. Persistencja danych (localStorage)

- [x] Hook `useInvoiceStorage`
- [x] Automatyczny zapis przy zmianie danych
- [x] Debounce zapisu
- [x] Odtwarzanie danych po restarcie przeglądarki
- [x] Obsługa wersjonowania schematu danych
- [x] Czyszczenie danych po generowaniu PDF

---

## 📄 5. Generowanie PDF

- [x] Wybrać technologię generowania PDF
- [x] Layout zgodny z wzorem faktury
- [x] Tabela pozycji faktury
- [x] Sekcja sprzedawcy i nabywcy
- [x] Sekcja podsumowania
- [x] Obsługa polskich znaków
- [x] Format A4
- [x] Pobieranie pliku PDF
- [x] Nazwa pliku `Faktura_<numer>.pdf`

---

## 🔄 6. Reset danych po PDF

- [x] Czyszczenie localStorage
- [x] Reset stanu React
- [x] Reset formularza UI
- [x] Brak danych po ponownym odświeżeniu strony

---

## 🧮 7. Logika biznesowa

- [x] Obliczanie wartości netto
- [x] Obliczanie VAT
- [x] Obliczanie brutto
- [x] Sumowanie wszystkich pozycji
- [x] Konwersja kwoty na słownie (PL)

---

## 🧪 8. Testy

### Unit tests

- [x] Kalkulacje netto/VAT/brutto
- [x] Hook localStorage
- [x] Konwersja liczby na słowa

### Integration tests

- [x] Zapis danych w localStorage
- [x] Odtworzenie danych po reloadzie
- [x] Reset danych po PDF

### E2E tests

- [x] Wypełnienie formularza
- [x] Generowanie PDF
- [x] Pobranie PDF
- [x] Reset formularza

---

## 🐳 9. Docker

- [x] Dockerfile (multi-stage build)
- [x] docker-compose dla dev
- [x] docker-compose dla prod
- [x] Expose port 3000

---

## 🏗️ 10. Architektura projektu

- [x] `/app` lub `/pages`
- [x] `/components`
- [x] `/lib`
- [x] `/types`
- [x] `/tests`

---

## ⚠️ 11. Edge cases

- [ ] Brak pozycji faktury
- [ ] VAT 0%, 8%, 23%
- [ ] Duża liczba pozycji
- [ ] Przekroczenie limitu localStorage
- [ ] Page break w PDF
- [ ] Mobile responsywność
- [ ] Walidacja danych użytkownika

---

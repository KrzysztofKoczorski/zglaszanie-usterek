# Rejestr usterek – MVP

Prosta aplikacja webowa dla małych i średnich firm. Pracownik zgłasza usterkę, a osoba odpowiedzialna może przypisać ją pracownikowi i zmienić status naprawy. Domyślnie widoczne są wszystkie nierozwiązane zgłoszenia.

## Uruchomienie

Wymagany Node.js 22+ i npm.

```bash
npm install
npm run dev
```

Otwórz http://localhost:3000.

```bash
npm test           # testy logiki i zapisu danych
npm run typecheck  # kontrola typów
npm run build      # kompilacja produkcyjna
npm start          # po kompilacji
```

## Zakres MVP

- Dodawanie zgłoszeń: tytuł, opis, lokalizacja, priorytet.
- Lista zgłoszeń i filtr statusu (w tym wszystkie nierozwiązane).
- Zmiana statusu: Nowe / W realizacji / Zakończone.
- Przypisanie i odpięcie pracownika z przykładowej listy.
- Zapis danych po stronie serwera i walidacja.

## Scenariusz prezentacji

1. Kliknij **Nowe zgłoszenie**, wpisz tytuł (np. Awaria monitora), opis, lokalizację i priorytet; zapisz. Sprawdź, czy operacja trwa poniżej minuty.
2. Na liście wybierz pracownika oraz status W realizacji.
3. Zmień status na Zakończone. Zgłoszenie znika z domyślnej listy nierozwiązanych.
4. Wybierz filtr Zakończone. Odśwież przeglądarkę i ponownie wybierz filtr, aby sprawdzić trwałość danych.

## Technologia i ograniczenia

Next.js App Router, TypeScript, Material UI, Tailwind CSS 4. Jedna strona i jeden Route Handler (`/api/issues`, GET/POST/PATCH). Dane trafiają do `.data/issues.json` (można zmienić ścieżkę zmienną `ISSUES_FILE`). Pierwsze uruchomienie tworzy trzy przykładowe zgłoszenia. Nazwiska pracowników są zdefiniowane w `lib/issues.ts`.

To demonstracyjny MVP bez logowania, podziału uprawnień, zewnętrznej bazy i odrębnych widoków administratora. Dane są wspólne dla użytkowników jednej instancji Node.js; po zmianie w innej przeglądarce należy odświeżyć listę. Zapis wymaga trwałego zapisywalnego dysku; aplikacja nie jest przygotowana do wielu instancji ani hostingu serverless z nietrwałym systemem plików. Nie zawiera powiadomień, załączników, statystyk ani aplikacji mobilnej.

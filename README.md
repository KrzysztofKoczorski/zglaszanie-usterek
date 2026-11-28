# Rejestr usterek – MVP

Prosta aplikacja webowa dla wspólnoty mieszkaniowej. Mieszkańcy zgłaszają usterki i śledzą ich status, a zarządca organizuje naprawy. Oba panele korzystają z tych samych danych.

## Uruchomienie

Node.js 22+ i npm.

```bash
npm install
npm run dev
```

Otwórz http://localhost:3000 (przekierowanie do panelu mieszkańca).

```bash
npm test
npm run typecheck
npm run build
npm start
```

## Widoki

- `/mieszkaniec`: formularz zgłoszenia (tytuł, opis, lokalizacja, priorytet), wspólna lista zgłoszeń, aktualny status, filtr i odświeżanie. Bez edycji statusu i przypisania wykonawcy.
- `/zarzadca`: lista zgłoszeń (domyślnie nierozwiązane), filtrowanie, zmiana statusu i przypisanie lub odpięcie wykonawcy. Bez formularza dodawania zgłoszeń.
- Nawigacja w nagłówku umożliwia przejście między panelami.

## Scenariusz prezentacji

1. W panelu mieszkańca dodaj zgłoszenie, np. „Nie działa winda”, podając opis, lokalizację i priorytet. Sprawdź, czy operacja trwa poniżej minuty. Zgłoszenie ma status Nowe.
2. Przejdź do panelu zarządcy, znajdź to zgłoszenie, przypisz wykonawcę i ustaw status W realizacji.
3. Wróć do panelu mieszkańca i sprawdź status W realizacji.
4. W panelu zarządcy zakończ zgłoszenie. Znika ono z domyślnej listy nierozwiązanych. W panelu mieszkańca wciąż jest widoczne ze statusem Zakończone.

## Technologia i ograniczenia

Next.js App Router, TypeScript, Material UI, Tailwind CSS 4. Wspólny komponent widoku i Route Handler (`/api/issues`, GET/POST/PATCH). Dane trafiają do `.data/issues.json` (opcjonalna zmienna `ISSUES_FILE`). Pierwsze uruchomienie tworzy trzy przykładowe zgłoszenia. Lista wykonawców jest statyczna w `lib/issues.ts`. Wcześniej zapisane dane pozostają bez zmian.

To demonstracyjne MVP bez logowania, kont i autoryzacji. Rozdzielenie widoków nie stanowi zabezpieczenia API ani kontroli uprawnień. Każdy może przejść do panelu zarządcy; mieszkańcy widzą wspólną listę, a nie prywatne zgłoszenia przypisane do konta. Nie należy wpisywać danych osobowych. Zmiany z innej przeglądarki są widoczne po odświeżeniu lub ponownym wejściu do widoku. Zapis wymaga trwałego zapisywalnego dysku i jednej instancji Node.js; nie jest przeznaczony do nietrwałego hostingu serverless. Bez powiadomień, załączników i statystyk.

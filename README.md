# ⚙️ GearTracker - System Wypożyczalni Sprzętu (MVP)

Prototyp aplikacji Full-Stack typu "Rental Management System", zaprojektowany na potrzeby koła naukowego. System umożliwia studentom rezerwację sprzętu, a administratorom (opiekunom) zarządzanie wnioskami, katalogiem urządzeń oraz historią wypożyczeń.

Projekt został zbudowany z naciskiem na poprawne procesy biznesowe (walidacja konfliktów dat, kolejkowanie wniosków, soft-delete) oraz intuicyjny User Experience (UX).

---

## 🛠️ Technologie

* **Frontend:** React.js (Vite)
* **Backend:** Node.js, Express.js
* **Baza danych:** SQLite (`better-sqlite3` - relacyjna, lokalna baza danych)
* **Styling:** Czysty CSS (zaprojektowany z myślą o responsywności i unikaniu "grid blowout")

---

## 🚀 Jak uruchomić aplikację lokalnie?

Projekt składa się z warstwy Frontendowej i Backendowej, które działają w tym samym folderze.
Do uruchomienia wymagane jest środowisko [Node.js](https://nodejs.org/).

### Krok 1: Instalacja zależności

Otwórz terminal w głównym folderze projektu i pobierz wszystkie wymagane biblioteki:

```bash
npm install
```

---

### Krok 2: Uruchomienie Serwera (Backend + Baza danych)

W tym samym terminalu uruchom serwer Node.js.
Przy pierwszym uruchomieniu serwer automatycznie utworzy plik bazy `database.sqlite` i wypełni go przykładowymi danymi (seeding).

```bash
node server.js
```

Powinien pojawić się komunikat:

```
✅ Serwer Backendowy działa na porcie 3001
```

---

### Krok 3: Uruchomienie Aplikacji (Frontend)

Otwórz drugie okno terminala w tym samym folderze i uruchom serwer deweloperski React:

```bash
npm run dev
```

Otwórz w przeglądarce link podany w terminalu
(zazwyczaj: http://localhost:5173)

---

## 🔑 Przykładowe konta testowe (Seeding)

Baza danych generuje się automatycznie z poniższymi kontami:

### 👑 Panel Administratora

* **E-mail:** admin@koło.pl
* **Hasło:** admin

### 🎓 Panel Studenta

* **E-mail:** anna@koło.pl
* **Hasło:** student

Możesz również utworzyć własne konto studenta z poziomu ekranu rejestracji.

---

## 🌟 Główne Funkcjonalności

### 🎓 Moduł Studenta

* **Real-time Validation**
  Kalendarz dynamicznie sprawdza dostępność sprzętu. Użytkownik widzi zajęte terminy (oznaczone na czerwono) już na etapie wybierania dat.

* **Kolejkowanie Wniosków (Waitlisting)**
  System rozróżnia:

  * **Hard Conflict** – sprzęt już zatwierdzony innej osobie
  * **Soft Conflict** – ktoś złożył wniosek, ale czeka na akceptację

  Student może złożyć wniosek w terminie objętym "Soft Conflict", dołączając do kolejki oczekujących.

* **Zarządzanie swoimi wnioskami**
  Podgląd historii własnych rezerwacji z podziałem na statusy.

* **Anulowanie (Soft Delete)**
  Możliwość rezygnacji z wypożyczenia. System zwalnia termin dla innych, zachowuje ślad w bazie danych dla Administratora.

---

### 👑 Moduł Administratora

* **Dashboard decyzyjny**
  Szybki widok na oczekujące wnioski z opcją zatwierdzenia lub odrzucenia (z możliwością podania powodu odrzucenia).

* **Zarządzanie Katalogiem**
  Dodawanie nowego sprzętu oraz zmiana jego statusu:

  * SPRAWNY
  * W_NAPRAWIE
  * ZGUBIONY

  Sprzęt niesprawny jest automatycznie blokowany do wypożyczeń.

* **Zaawansowana Historia (Modal)**
  Przeglądanie pełnej historii wypożyczeń dla każdego sprzętu w wyskakującym okienku.

* **Zarządzanie aktywnym wypożyczeniem (Panel Akcji)**

  * Zwrot sprzętu – tylko dla aktywnych wypożyczeń
  * Przedłużanie terminu – z ponowną walidacją konfliktów

---

## ⚙️ Architektura i Bezpieczeństwo

* **Defense in Depth**
  Walidacja danych odbywa się dwuetapowo:

  * po stronie UI
  * po stronie API

* **Baza SQLite**
  Oddzielenie warstwy danych od interfejsu umożliwia łatwą migrację na bardziej zaawansowane systemy (np. PostgreSQL)
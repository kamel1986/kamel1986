# Atelier bluzki (MVP)

Aplikacja do projektowania i przerabiania bluzek. Wynikiem jest karta A4 (PDF) z wymiarami dla krawcowej.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Nie ma kroku budowania ani zależności.
Odczyt kroju ze zdjęcia, polecenia słowne i wspólna lista projektów działają tylko po opublikowaniu jako artefakt Claude (funkcje `sample`, `db`, `downloads`). Bez nich reszta działa lokalnie.

## Pliki

- `rysunek.js`: model projektu, geometria w centymetrach, rysunek SVG, uchwyty do przeciągania
- `karta.js`: kontrola wykonalności, tabela wymiarów, skład kart A4, PDF
- `app.js`: interfejs, cofanie, zapis, AI
- `app.css`, `index.html`: wygląd i szkielet

Każdy stan projektu (z pamięci, bazy lub od AI) przechodzi przez `Rys.norm()`, która odrzuca nieznane wartości i pilnuje zakresów.

## Czego nie robi

- Nie tworzy wykroju. Konstrukcja, zapasy na szwy i przymiarka są po stronie krawcowej.
- Nie ma obracanego 3D, jest widok przodu i tyłu.
- Obsługuje tylko bluzki.
- Progi w kontroli wykonalności i szacunek zużycia materiału są przybliżone i nie były sprawdzone przez krawcową.

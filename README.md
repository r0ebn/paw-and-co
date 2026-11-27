# Paw & Co. — a pet passport with a working calendar inside

Paw & Co. is a fictional veterinary clinic in Maplewood, and Biscuit is
its most organised patient: a red-and-white Pembroke Welsh corgi whose
paperwork never has a date typed into it twice.

That is the idea this kit is built around. A real clinic record does not
store "rabies due 20 June 2026" — it stores *rabies, given 20 June 2023,
lasts three years*, and the due date is what falls out of that. So this
kit stores only the raw record — Biscuit's birthdate and his vaccine
history — and a small schedule engine works out everything else: his
age, the day each dose stops protecting him, which boosters fall due at
his next visit, and when he needs to come back after it. Change a
birthdate or a given-date and every date in the letter, the passport,
the printed record and the award card moves with it.

The paperwork itself is styled as a **pet passport**: a cover band with
the document number (his microchip), a personal page with his portrait,
visa pages where each vaccination sits as a stamped entry, and an
itinerary of what happens next.

## Meet the patient

![Biscuit, Patient of the Month](docs/patient-of-the-month.svg)

- **Patient:** Biscuit, Pembroke Welsh Corgi, born 14 March 2022
- **Kept by:** Lena Fischer, 9 Birchwood Close, Maplewood
- **Clinic:** Paw & Co. Veterinary Clinic, 48 Willow Lane, Maplewood
- **Next visit:** Tuesday, 16 June 2026 — but see below: even that date's
  *contents* are computed.

## The four pieces of paperwork

### The appointment letter (email, 600px)

![Appointment letter](docs/screenshots/email.png)

A letter, not a dashboard: it confirms the visit, then explains — from
the record, not from a template string — that four of Biscuit's five
vaccinations run out around that week, listing each one's given date
and the day its protection ends. It closes with the next date on his
calendar after the visit, which the engine projects forward.

### The pet passport (page, 960px)

![Pet passport page](docs/screenshots/page.png)

The passport itself: cover band, personal page with the drawn portrait,
the vaccination stamps with their dashed stamp borders, the projected
itinerary, and the keeper's notes. Biscuit is drawn entirely in Svg —
tall ears, cream blaze, coral collar, splayed hind paws and all. There
is not a single image file in this project.

### The printed record (PDF, exactly 1 page, A4)

![Printed health record](docs/screenshots/document.png)

The paper twin for the clinic file: an identity strip, the vaccine
ledger (batch, given, valid for, *valid until* — the calculated
column), the weight log, the forward dates, and the vet's sign-off,
held to one A4 page.

### Patient of the Month (social card, 1080 × 1080)

![Patient of the Month card](docs/screenshots/canvas.png)

The waiting-room award, as a shareable card. Even here the facts are
derived: his age is counted from his birthdate, and the weight trend is
read off the log (13.1 kg down to 12.4 kg — good boy).

## How the schedule engine works

`src/schedule.ts` is the heart of the kit:

- **Calendar arithmetic on ISO dates, in UTC**, so builds never depend
  on the machine's timezone. Adding months clamps the day to the target
  month (a dose given on 31 January renews at the end of February, not
  in March).
- **Age** is years-and-months counted from `pet.birthdate` to the visit
  date.
- **Each dose's due date** is `given + validityMonths` from the vaccine
  history in `src/data.ts`. The repo contains no due-date strings at
  all — grep it and see.
- **Status** is decided against the visit: a dose whose protection ends
  shortly before or within a month after the visit is "falling due —
  done at this visit" (boosters may be given a little early); the rest
  are current, due soon, or overdue, with day counts.
- **The return date** is the earliest run-out left after the visit —
  for doses redone at the visit, their *next* cycle counts. For
  Biscuit that lands on 9 December 2026, when Bordetella (redone in
  June, valid six months) and canine influenza come round together.

## How Hyper Elements was used

- **The engine feeds the elements.** The templates never format a raw
  date themselves; they ask `schedule.ts` for the laid-out schedule
  (`buildSchedule()` returns doses sorted by due date, each with its
  computed status) and render what comes back — a `List` of falling-due
  doses in the letter, `VaccineStamp` components on the passport page,
  a ledger `Table` in the record.
- **Passport components, not generic blocks.** `src/components.tsx`
  holds the passport's own furniture: `PassportPortrait` (the corgi in
  its frame), `IdentityLine`, `VaccineStamp` with its dashed perforated
  border and `DuePill`, `PawPrint`. The letter reuses only the text
  pieces, since email clients cannot draw Svg.
- **One theme, worn differently.** `src/theme.ts` sets deep sage
  `#33523F`, soft sage `#DCE8D8`, coral `#E07856` and cream, with Nunito
  display type over Inter body text. Each root leans on it differently:
  the letter is mostly cream and ink, the passport wears the full sage
  cover, the record is deliberately pale and print-friendly.
- **Drawing instead of photography.** The corgi, the paw prints and
  every other visual are `Svg` shapes coloured from the same palette
  object the theme uses, so recolouring the kit recolours the dog.
- **Checks as a gate, not a garnish.** The build runs `validate()` over
  all four templates and refuses to render on any error; the letter
  additionally goes through `@hyper-elements/email-clients`, which
  writes previews of how Outlook, Gmail and Apple Mail each draw it
  (`out/clients/`). Current state: **0 errors, 0 warnings** everywhere.
  The plugin's info-level notes (Outlook's square corners, clients that
  skip web fonts) are graceful degradations, not defects.

## Run it

```bash
npm install
npm run build        # validate, then render into out/
npm run screenshots  # Chromium captures into docs/screenshots/
npm run typecheck    # tsc --noEmit
```

Requires Node 20+.

| File | What it is |
| --- | --- |
| `out/email.html`, `out/email.txt` | The appointment letter and its plain-text twin |
| `out/passport.html` | The pet passport page |
| `out/record.html`, `out/record.pdf` | The printed record — PDF verified at exactly 1 page, A4 |
| `out/patient-of-the-month.png`, `out/patient-of-the-month.svg` | The award card, 1080 × 1080 |
| `out/clients/*.html` | The letter as Outlook, Gmail and Apple Mail render it |

## Try the engine

Edit `src/data.ts`: move Biscuit's birthdate a year earlier, or change
the rabies dose's `given` date, and rebuild. His age changes on the
passport, the card and in the letter's first paragraph; the ledger's
"valid until" column, the stamps, the falling-due list and the return
date all follow. Nothing else needs touching — that is rather the
point.

## Project structure

```
src/
  data.ts        the raw record: clinic, patient, birthdate, vaccine
                 history (given + validity), weight log, estimate
  schedule.ts    the engine: calendar math, ages, due dates, statuses,
                 the projected itinerary
  theme.ts       defineTheme(): sage / coral / cream, Nunito + Inter
  fonts.ts       local WOFF files for the PDF and image engines
  components.tsx the passport furniture: portrait, stamps, pills,
                 identity lines, the drawn corgi and paw print
  email.tsx      the appointment letter (Email, 600px)
  page.tsx       the pet passport (Page, 960px)
  document.tsx   the printed record (Document, A4 portrait)
  canvas.tsx     Patient of the Month (Canvas, 1080 x 1080)
scripts/
  build.tsx      validate gate + all renders + email-client previews
  screenshot.ts  Chromium captures for the visual check
docs/screenshots/  email.png, page.png, document.png, canvas.png
docs/patient-of-the-month.svg  the award card as SVG (copied by the build)
out/             build outputs (gitignored)
```

## Fonts

Nunito (display) and Inter (body), both under the SIL Open Font
License, from the `@fontsource` npm packages — no font files are
committed, and nothing is fetched at build time. The HTML outputs load
the same families as web fonts; the PDF and the card receive them as
local WOFF bytes via `src/fonts.ts`.

## A note on the data

Every name, business, address, phone number, batch code, microchip
number and price in this kit is fictional sample data, invented for the
template. Paw & Co. is not a real clinic, Biscuit is not a real
patient, and the `.example` domain is reserved for exactly this kind of
thing. The vaccination intervals are realistic, but this is a design
template, not veterinary advice.

## License

MIT — see [LICENSE](LICENSE). Fonts are under the SIL Open Font License.

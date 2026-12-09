# ICE VAULT — Operator Workspace

A static front end built with HTML5, CSS3 and vanilla JavaScript from 14 desktop reference screens (1440px wide).

## Run it
Double-click `index.html`, or serve the folder:

    python3 -m http.server 8000     # then open http://localhost:8000

No install or build step. Start at `#/signin` or `#/register`.

## Structure
    index.html            all 14 screens + inlined Material Design icons
    css/style.css         design tokens, components, 1440px layout
    css/responsive.css    laptop, tablet and mobile reflow
    js/script.js          routing, validation, interactions
    assets/               fonts, icons and images
    screenshots/          1440px renders, comparison/ and responsive/ (375, 768)

## Functionality
- Hash routing between all screens, sidebar and mobile drawer
- Register, sign-in, reset-password, 6-digit code (auto-advance, paste, countdown, resend)
- Facility registration with validation and JPG/PNG preview (drag or browse)
- Capacity, produce, temperature and pricing editors with draft/save/cancel
- Availability calendar: change month, select a date, open or close it
- Bookings search, status tabs, date and produce filters, detail dialog
- Notifications and account menus, toasts, loading and error states

## Frontend-only limitations
- No backend: nothing is transmitted. No accounts, codes, emails, uploads or verification are real.
- Any valid-looking sign-in and any 6 digits are accepted. Routes are not access controlled.
- Saved settings use sessionStorage (this tab only). Passwords are never stored.
- Google and Apple sign-in show a notice only.

## Corrections and assumptions
- **Workspace references were misaligned.** In images 229–239 the page content is drawn at x=0/16 on top of the sidebar and header. It is placed here at x=272, y=112, keeping each screen's internal spacing. This is the biggest deliberate departure from the references.
- **Hidden sidebar items are inferred.** The overlap hides part of the navigation. "Facilities" (label and icon) and "Bookings" (label and icon) are assumptions, as are the active-item states for screens where they are covered.
- **No design supplied** for Reports, Terms, Privacy, menus, dialogs, error states, the Activity tab or mobile/tablet layouts. These are minimal additions; Reports and legal text are placeholders.
- Sidebar "Inventory" opens Occupancy and "Settings" opens Capacity.
- **Assets were cropped from the JPG screenshots** (logo, photos, Google and Apple marks). They are 1x and will look soft on high-density screens. Replace with original exports.
- **Fonts:** Inter for headings and controls; Open Sans (SIL OFL) stands in for what appears to be Noto Sans. Inter is also OFL.
- Icons are Material Design icons (Apache 2.0).

## Content questions to confirm in the design
- Booking ID `BK-2026-1047` appears twice (Tomatoes and Maize).
- Published produce lists "Lettuce", which is not one of the four selectable items.
- Occupied stock is fixed at 75 tons; capacity cannot be saved below it.

## Visual comparison (final run, Chromium at 1440px)
"Mean" is the average per-channel difference (0–255). "Differing" is the share of pixels differing by more than 40 grey levels; it includes font anti-aliasing and JPEG noise.
For workspace screens, only the content block is compared, after moving the reference block to its corrected position. Header and sidebar were checked by eye.

| Route | Reference | Compared | Mean | Differing |
|---|---|---|---|---|
| `#/register` | 1000945226.jpg | Full page | 2.36 | 1.37% |
| `#/signin` | 1000945227.jpg | Full page | 2.01 | 1.10% |
| `#/verify` | 1000945228.jpg | Full page | 1.89 | 0.92% |
| `#/register-facility` | 1000945229.jpg | Content area, repositioned | 4.11 | 3.10% |
| `#/verification` | 1000945230.jpg | Content area, repositioned | 2.08 | 1.66% |
| `#/dashboard` | 1000945231.jpg | Content area, repositioned | 4.22 | 2.91% |
| `#/facility` | 1000945232.jpg | Content area, repositioned | 4.84 | 3.11% |
| `#/capacity` | 1000945233.jpg | Content area, repositioned | 3.30 | 2.43% |
| `#/produce` | 1000945234.jpg | Content area, repositioned | 3.12 | 2.03% |
| `#/temperature` | 1000945235.jpg | Content area, repositioned | 3.50 | 2.90% |
| `#/pricing` | 1000945236.jpg | Content area, repositioned | 3.32 | 2.80% |
| `#/availability` | 1000945237.jpg | Content area, repositioned | 2.24 | 1.62% |
| `#/bookings` | 1000945238.jpg | Content area, repositioned | 3.64 | 2.61% |
| `#/occupancy` | 1000945239.jpg | Content area, repositioned | 4.22 | 2.52% |

### Refinement passes
1. First build: mean difference 2.5–6.0.
2. Fixed vertical rhythm on verification screens, calendar rows, settings navigation, allocation columns and the dashboard photo crop.
3. 1px alignment pass on cards, forms and tabs.
4. Fixed sidebar height on tall pages, tablet bookings table, mobile spacing and produce "Cancel".

Measured regions end within about 2px of the reference. The result is very close, not pixel-identical.

## Testing performed
59 scripted interaction and layout checks passed in Chromium with no console errors, including overflow and image checks on all 14 screens at 375×812, 430×932, 768×1024, 1366×768 and 1440×900. Horizontally scrolling tab strips on small screens are intentional.
Not tested: Firefox, Safari, physical touch devices, screen readers.

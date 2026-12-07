# Hyundai Group Formula 1 Team — DESIGN.md

Design Read: Reading this as: Multi-page fictional motorsport brand platform for design and engineering reviewers, in a contemporary Korean industrial editorial style, dial ENERGY 3 / RHYTHM 3 / MOTION 3.

---

## 1. Visual Identity & Core Palette (R-29)
- **Core Colors (2 primary + 1 light ground + 1 accent):**
  - **Hyundai Blue (`#081F48`):** Primary brand anchor for team surfaces, hero depth, and navigation overlays.
  - **Core Black (`#000000`):** Carbon-chassis dark ground for high-contrast 3D inspection and garage views.
  - **Light Ice White (`#F2F4F8`):** Daylight editorial paper ground for reading-focused sections, brand book, and clean transparent PNG framing.
  - **Deliberate Accent — Racing Red (`#E73B24`):** Used strictly for primary action triggers, active route markers, vector contour lines, and telemetry highlights (never sprayed across every card or border).
- **Supporting Neutrals:**
  - **Metallic Silver/Gray (`#A8B2C1`):** Secondary metadata on dark surfaces (`7.54:1` on `#081F48`, `9.80:1` on `#000000`).
  - **Dark Slate Gray (`#4A5568`):** Secondary prose and structural borders on light surfaces (`6.83:1` on `#F2F4F8`).

### Verified WCAG AA Contrast Rules (R-25)
- `#F2F4F8` on `#081F48`: `14.67:1` (PASS normal & large)
- `#F2F4F8` on `#000000`: `19.07:1` (PASS normal & large)
- `#081F48` on `#F2F4F8`: `14.67:1` (PASS normal & large)
- `#000000` text on `#E73B24` button surface: `5.05:1` (PASS normal & large)
- `#E73B24` text on `#000000`: `5.05:1` (PASS normal & large)
- **Guardrail:** Never place small (`<18px`) `#E73B24` text on `#081F48` (`3.88:1`) or `#F2F4F8` (`3.78:1`). Reserve `#E73B24` on those surfaces for large display headings (`>=18px`), borders/rules (`>=3:1` non-text contrast), or icons paired with compliant text.

---

## 2. Typography & Rationale (R-06)
- **Display (`Barlow Condensed`):** Condensed industrial proportions echo pitlane garage numerals (`#27`, `#28`) and paddock signage, creating immediate vertical authority at display scale.
- **Body (`Plus Jakarta Sans`):** Clean geometric clarity for long-form dispatches, driver dossiers, and technical descriptions without decorative flourishes.
- **Technical Data (`JetBrains Mono` with `tabular-nums`):** Reserved exclusively for lap/round indices, hex tokens, SKU codes, and alignment-critical metrics, never as decorative oversized headlines.

---

## 3. Liveliness Levers & Architecture (Part 3, R-05, R-31)
- **One focal point per screen:** Each route leads with a single decisive centerpiece (Hero car/reveal on `/`, paired #27/#28 split on `/team`, interactive 3D lab on `/garage`, sticky circuit explorer on `/racing`).
- **Identity motif:** Wipe block reveals (`BlockRevealText`), chamfered bottom-right corners (`clip-path`), `1px` architectural hairlines, and notched footer transition.
- **Rhythm variation (`RHYTHM 3`):** Alternating asymmetric split views, pinned horizontal editorial rail, chamfered 3D artifact cards, interactive tabbed partner panel, and sticky-preview calendar rather than uniform repeated card grids.
- **Motion choreography (`MOTION 3`):** Lenis smooth scroll + GSAP ScrollTrigger + Three.js WebGL stages with automatic `prefers-reduced-motion` bypass, visible Skip control on the first-visit car reveal, and 2D cutaway fallbacks if WebGL is unavailable.

---

## 4. Multi-Page Route System (8 Core Routes + Details)
1. `/` (**Home**): First-visit Car Reveal (with Skip & session memory) + Hero + Manifesto + Marquee + Curated Gateways into Team, Garage, Newsroom, Partners, and Collection.
2. `/team` & `/team/:slug` (**The Team**): Split `#27` / `#28` interactive showcase (center 3D helmet) + Racewear & Helmet editorial depth cards + Driver Dossier detail pages.
3. `/garage` (**The Garage**): Chamfered 5-Angle Livery Cards + Interactive Three.js 3D Inspection Lab (Hyundai Blue / Ice White / Carbon Black finishes, Explode slider, Studio/Dusk/Rim lighting, Wireframe, Orbit, and 2D Livery fallback) + Engineering Specs table.
4. `/racing` & `/racing/:slug` (**Racing**): Season Calendar with sticky SVG circuit preview + Weekend Schedule detail pages + Sample Baseline Standings (labeled `CONCEPT SAMPLE DATA`).
5. `/newsroom` & `/newsroom/:slug` (**Newsroom**): Pinned Horizontal Editorial Chronicle (desktop) + filterable Dispatches with empty/reset state + full article reader.
6. `/brand-identity` (**Brand Identity**): Interactive Digital Brand Book (Marks, Click-to-Copy 6-Token Palette, Type Scale, Racing Numbers `#27`/`#28`, Surface Applications).
7. `/partners` (**Partners**): Marquee + 6 Interactive Concept Partner Tabs with auto-progress, pause on hover, and 3D wireframe polyhedra + surface placement guide.
8. `/collection` & `/collection/:slug` (**Collection**): Filterable non-transactional merchandise showcase (7 items) + product detail route with explicit portfolio notice.

---

## 5. Content & Integrity Boundaries (R-02, R-17, R-18, R-23, R-36, R-38)
- Zero em dashes (`—`) anywhere in UI prose or labels.
- Zero fabricated real-world statistics, fake testimonials, fake live telemetry, or fake checkout.
- All partner locks, driver profiles, and season schedules carry explicit fictional portfolio concept labels.
- All imagery sourced strictly from verified user assets in `public/assets/`.

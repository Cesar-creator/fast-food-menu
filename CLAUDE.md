# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # dev server at http://localhost:4200
npm run build      # production build → dist/fast-food-menu/
npm test           # run unit tests with Karma/Jasmine
npm run watch      # dev build in watch mode
```

To run a single spec file:
```bash
npx ng test --include='src/app/components/menu/menu.component.spec.ts'
```

There is no lint script. Only `app.component.spec.ts` exists today, so the single-spec example above is the path convention for new specs, not an existing file.

## Architecture

Angular 19 single-page digital menu (UI text is in Spanish). All components are standalone (no NgModule). `app.routes.ts` is empty: there is no routing, `MenuComponent` is the whole app.

**Data flow:** `MenuService` → `MenuComponent` → child components.

- `MenuService` holds all menu data as hardcoded arrays in `getCategories()`. There is no backend or HTTP layer; to add/change menu items, edit the service directly.
- `MenuComponent` is the root view. It owns `categories`, `activeCategory`, the image zoom modal state, and an `IntersectionObserver` (observes each `<section id=cat.id>`) that updates `activeCategory` as the user scrolls.
- `CategoryNavComponent` receives `categories`/`activeId` and emits `categorySelected`; `MenuComponent` only records the selection; the smooth scroll (`scrollToCategory`, 60px sticky-nav offset) lives in the nav component.
- `HeaderComponent` is presentational only.
- `CopPipe` formats numbers as Colombian Peso (COP) currency — use it whenever displaying a price.

**Models** (`src/app/models/menu.model.ts`): `MenuCategory` (id, name, emoji, items[], `type?: 'cards' | 'list'`) and `MenuItem` (id, name, description, price, image?, available?).

- `type: 'list'` renders a compact, price-less list with a "prices vary" note (used for `bebidas`). Default (`'cards'`) renders cards with price.
- `MenuItem.available` is declared but not used by any template yet.
- Item `id`s are numbers and must be unique, since the templates `track item.id`.

**Coupling to watch when adding a category:** the category `id` is also the DOM element id (used by the observer and scroll navigation) and the key into the `categoryColors` map in `MenuComponent`, which supplies the gradient for items without a photo. A new category needs an entry there or it falls back to a default brown gradient.

**Assets:** Product images live in `public/assets/images/` and are referenced by filename in `MenuItem.image`. Rendering rules in `menu.component.html`:
- `image: 'no-image.png'` (or no image) means no `<img>` is rendered at all. The card shows a gradient block with the category emoji instead (`hasRealImage`).
- Real images are clickable and open a full-screen modal (closes on Escape; the modal sets `body` overflow to hidden).
- `placeholder.svg` is only used by `onImageError` when a referenced file fails to load (e.g. a typo in the filename).

**Seasonal decoration (Christmas):** `SnowComponent` (`<app-snow>` in `app.component.html`) is a fixed canvas overlay (z-index 90, under the sticky nav at 100) that runs outside the Angular zone and is disabled under `prefers-reduced-motion`. The light garland is the `.header::before` block in `header.component.scss`, and the badge text in `header.component.html` also says "Feliz Navidad". To end the season, remove `<app-snow>` plus those two header bits.

**Nav/scroll behavior to keep in mind:** a click on a category chip sets `navScrollLock` in `MenuComponent` so the observer doesn't flip the active chip through intermediate sections during the smooth scroll (released ~150ms after scrolling stops, or on wheel/touch). `CategoryNavComponent` re-centers the active chip horizontally on `activeId` change and computes the scroll offset from the real nav height.

**Other hardcoded content:** the floating WhatsApp order button (`wa.me/...` number) is in `menu.component.html`.

**Deployment:** Vercel (`vercel.json` rewrites all paths to `index.html`). The app is deployed as a static Angular build; `dist/` is gitignored. `qr-villaburger.svg` at the root is a QR code pointing to the deployed site.

# Design Notes — Mobile-to-Desktop Adaptations

## 1. Product Grid: 2-Column → 4-Column Layout

**Mobile:** Products display in a 2-column grid (`grid-cols-2`), which keeps cards large enough for touch targets and readable text on small screens. This closely matches the Figma's mobile layout where products are shown two per row.

**Desktop:** The grid expands to 4 columns (`sm:grid-cols-4 lg:grid-cols-4`) on screens ≥640px. This avoids the "stretched mobile" problem — rather than making 2 cards absurdly wide, we show more products per row, reducing scroll depth and making the catalog scannable. The `max-w-7xl` container prevents cards from stretching on ultrawide monitors.

**Trade-off:** We chose 4 columns over 5–6 because product images and text remain comfortably readable at 4 columns within a 1280px container. More columns would compress card text and make touch targets awkward on tablets.

## 2. Cart Page: Stacked → Side-by-Side (Items + Order Summary)

**Mobile:** On small screens, the cart items stack vertically with the order summary appearing below the item list. This keeps the full-width layout for cart item cards (image, name, quantity controls, line total) without cramming elements.

**Desktop:** We use `grid lg:grid-cols-3 gap-8` where cart items take 2 columns and the order summary sits in a sticky sidebar (`sticky top-24`). This mirrors the convention users expect from e-commerce sites — the summary stays visible while scrolling through items, so the total is always in view when adjusting quantities.

**Trade-off:** The sticky sidebar means the summary panel has a fixed max height implied by the viewport. For very long carts, the items scroll while the summary stays anchored. We chose `lg:` (1024px) as the breakpoint because the sidebar needs at least ~300px to render the price breakdown without wrapping.

## 3. Navigation: Hamburger-Implicit → Full Category Bar

**Mobile:** The top header shows only the logo, a cart link, and a search link. Category navigation is hidden (`hidden md:flex`) to save vertical space. Users browse categories via the "Shop by Category" section on the homepage or the sidebar on the search page.

**Desktop:** Categories appear inline in the header as horizontal navigation links (`hidden md:flex items-center gap-6`). On the search page, categories render as a persistent left sidebar (`lg:w-64`) with filter buttons. This gives desktop users direct one-click access to any category without needing an extra tap or hamburger menu.

**Trade-off:** We didn't implement a hamburger menu for mobile — instead, the category grid on the homepage and the search page sidebar serve as the primary category navigation on mobile. This avoids the discoverability problem of hidden hamburger menus while keeping the mobile header clean. The downside is one extra tap to reach a category from a non-homepage screen, but since the search page has its own category sidebar, this is acceptable.

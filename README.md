# Offprint

An independent art print shop built for the Quickeee engineering assignment by Sahil Khilari. Pick a print and size, compare coupons, and place a simulated order. The catalogue combines twelve SVG designs with four illustrated typography prints served as local WebP files.

[Open the live shop](https://offprint-sahil-khilari.vercel.app/) · [Download the demo](https://raw.githubusercontent.com/Sahil-Khilari/quickeee-engineering-assignment/main/docs/walkthrough.mp4) · [Design decisions](docs/decisions.md) · [All screenshots](docs/screenshots)

![Offprint catalogue](docs/screenshots/desktop-01-catalogue.png)

## Run locally

Use Node.js 22.12+ and npm. The project was tested with Node 26 and npm 11.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. No API keys, environment variables or database are required. On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest business-rule tests |
| `npm run e2e` | Start a test server on port 5181 and run Playwright with installed Google Chrome |
| `npm run build` | Type-check and create the static site in `dist/` |
| `npm run preview` | Serve the production build locally |

The live demo uses a manual Vercel deployment of `dist/`. To publish changes, rebuild and redeploy that folder. Relative asset paths and hash routes also support hosting under a repository subdirectory.

## Verification

The submitted build passed 7 unit tests and 22 Playwright tests. All 22 browser tests also passed against the live site. Set `TEST_LIVE=1` before running `npm run e2e` to repeat the production checks. The browser suite covers the five screens at 360, 390, 430, 768, 1024 and 1440 CSS pixels. Separate checks on the public deployment exercised keyboard activation, a coupon, payment, receipt refresh and return to the catalogue at 390 and 1440 pixels.

## Try the flow

Hover over a print for 2.5 seconds to cycle through its front, room and angled desk views. Tap, swipe or use the left and right arrow keys to choose a view. Reduced motion disables automatic cycling. The two styled settings are generated mockups with the original artwork placed on top.

1. Select A3 on Solar Drift, add it and add Kyoto at A4. Refresh to check persistence.
2. Open the bag. ₹898.50 + ₹799 gives ₹1,697.50 with free delivery.
3. Apply **ART15**. The discount rounds to ₹254.63 and checkout shows **₹1,442.87**.
4. Choose a delivery date and time, select a payment method, place the demo order and refresh the receipt. Continue shopping with an empty bag.

Use fictional values only. No actual transaction, shipment or account is created.

| Method | Try it |
| --- | --- |
| UPI | Choose an app or enter `demo@upi`. Use `fail@upi` to test a decline, then change the ID and retry. |
| Card | Select a masked demo card and enter a fictional three-digit CVV, or pick Visa, Mastercard or RuPay to fill a test number. Use a future expiry, a dummy CVV such as 123 and a fictional name. Only the provided numbers are accepted. |
| Net banking | Select a quick pick or another bank in the list. |
| Cash on delivery | Available below ₹5,000 payable. Nine A4 copies of Solar Drift disable it. |

## How it fits together

- React and TypeScript keep component inputs and shopping actions explicit. Vite produces a static build.
- `src/shop.ts` defines lines, variants, coupon eligibility, pricing and bag updates. Product and offer data are JSON.
- `src/store.tsx` exposes the bag, one derived bill, notices and the most recent mock order through React Context.
- `src/Catalogue.tsx` and `src/Print.tsx` handle discovery and artwork. `src/Bag.tsx` contains bag, coupon and summary views.
- `src/Checkout.tsx` owns transient form state. `src/payment.ts` holds validation helpers. `src/Success.tsx` renders the receipt.
- CSS handles layout and motion. Fonts are bundled via Fontsource (DM Sans and Space Grotesk). Icons come from Lucide.

## Screen gallery

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Catalogue | [1440px](docs/screenshots/desktop-01-catalogue.png) | [390px](docs/screenshots/mobile-01-catalogue.png) |
| Bag | [1440px](docs/screenshots/desktop-02-bag.png) | [390px](docs/screenshots/mobile-02-bag.png) |
| Coupons | [1440px](docs/screenshots/desktop-03-coupons.png) | [390px](docs/screenshots/mobile-03-coupons.png) |
| Checkout | [1440px](docs/screenshots/desktop-04-checkout.png) | [390px](docs/screenshots/mobile-04-checkout.png) |
| Confirmation | [1440px](docs/screenshots/desktop-05-success.png) | [390px](docs/screenshots/mobile-05-success.png) |

AI assistance was used for planning, implementation, original vector artwork, testing and documentation.

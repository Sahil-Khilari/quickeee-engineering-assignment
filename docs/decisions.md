# Design and engineering decisions

## Why posters?

Prints make the variant decision visible. Buying A3 changes the price and can unlock an offer. Seeing the same artwork again in the bag, checkout and receipt helps the shopper confirm what they chose.

The storefront borrows its warm paper colour and vermilion accent from the first print, Solar Drift. A landscape across the top introduces the collection. The shopping screens use quieter surfaces, strong labels and a consistent price breakdown. The primary action stays near the total. The mobile payment bar includes a collapsible breakdown so a shopper can check the arithmetic while filling out the form.

## Keeping the numbers consistent

The bag uses the same ranked offers as the coupon list to advertise the best available saving. The orange ticket sits above the items on mobile so a long bag cannot hide it. Once applied, the green ticket displays the actual saving. During address edits, the mobile pay bar collapses to a total so both form actions stay visible.

A bag line is identified by product ID and print size. Changing to a size already in the bag merges quantities. The reducer also drops an offer if the edited bag no longer qualifies.

The JSON catalogue lists A4 prices in whole rupees. A3 costs 1.5 times as much and A2 costs twice as much. The price helper converts each variant to integer paise. A percentage coupon rounds once to the closest paise, with half rounded up. The same calculation supplies the bag, checkout and receipt amount.

- The sale subtotal before coupons controls delivery and coupon eligibility. A shopper keeps free delivery when applying a discount.
- Delivery costs ₹49 through ₹999 and is free above ₹999. The smallest price increment in this catalogue is ₹0.50, so the progress message targets ₹1,000.
- A single coupon applies. The first recommendation maximises the actual saving after caps. Expiry is the end of the stated day in India.
- Cash on delivery depends on the final payable amount, strictly below ₹5,000.

## State, privacy and testing

The payment dialog animates the first selected print coming out of an Offprint press. It holds a snapshot of the artwork ID and total until navigation completes, so clearing the bag cannot flash an empty summary. Only the receipt shows the confirmation stamp. Reduced motion keeps the artwork still.

Local storage keeps product selections, the coupon code, saved print IDs and the last successful payment method. If a remembered cash-on-delivery choice becomes unavailable, checkout starts on UPI. Prices are recomputed on reload. The two masked card labels are fictional fixtures. The shopper must enter a fresh demo CVV each time.

Address and payment fields live only in the checkout component. Session storage preserves one receipt with an order ID, timestamp, delivery slot, amount, payment label and line items. Full card numbers, CVVs, UPI IDs and addresses are excluded. Delivery dates and times use India Standard Time.

The wishlist stores each artwork once. Moving a bag line saves the print and removes that size and quantity. Undo restores the line and respects prints already saved. Coupon terms are native disclosure controls. If the browser blocks clipboard access, the app selects the code in the entry field for manual copying.

A processing guard rejects repeated submissions. Browser tests exposed a race where clearing the bag triggered an empty-bag redirect before the receipt appeared. The checkout guard now distinguishes an in-progress payment from an empty direct visit. Tests double-click Pay and reload the confirmation.

## Scope and next steps

This is a frontend exercise. Orders, delivery estimates, bank choices, card recognition and stock are simulated. The bag is local to the browser, and simultaneous edits in multiple tabs are not reconciled. The demo coupon calendar ends in 2028. The checkout does not save address edits across visits.

With more time, I would test with screen-reader users and physical phones, add a room-scale preview for comparing print sizes and extend browser coverage to Safari and Firefox. For a real shop, a server would validate prices and availability, and a payment provider would handle sensitive fields.

# BEST SELLER

A polished, responsive digital-product storefront and private admin workspace.

## Current build
- React + Vite single-page application.
- Public storefront, collection browsing, search, category filtering and product preview.
- Product detail page with content size and payment-method selection.
- Buy Now enquiry handoff with generated order reference and WhatsApp message.
- Admin sign-in interface and dashboard navigation.
- Responsive layouts for mobile and desktop.

## Important product rules
- Customers do not create accounts or sign in.
- The website does not ask customers for names, email addresses or phone numbers.
- Product records contain a cover image/video, preview image/video and manually entered content size only.
- Do not upload or store the actual downloadable product files.
- Orders are enquiries until payment is independently verified.
- Only enable payment methods and contact channels the store can actually receive/use.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Next implementation phase
Connect a secure backend for admin authentication, product/category persistence, configurable payment methods and contact channels, promotions, order tracking and website settings. Keep all private credentials server-side. The current admin metrics and sample catalogue are demonstration data, not live store records.

Developer: Suleiman_cr7

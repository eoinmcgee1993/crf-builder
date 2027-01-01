# CRF Builder

CRF Builder contains the customer-facing CRF250L/300L graphics kit and custom racewear storefront, plus the Next.js rebuild.

## What customers use today

The live storefront is still the plain HTML site in `public/`:

- `home.html`: the front page, served at `/`. `designs.html`: the range. `kit.html`: one kit, with its colours, number and name. All three use `shop.css`
- `designs.js`: the eight ready made designs, drawn as vector shapes from five colours. Every choice on `kit.html` is in the address, so a kit can be shared as a link; older `designs.html?d=` links are sent on to it. "Order this kit" hands it to `index.html#studio`
- `bike/photo.js`: four studio photos of the bike that wear any design in the browser, used by `kit.html`, `studio.html` and the kit builder. The photos and the map of each panel are in `bike/photo/`. The pictures in `range-kits/` are made with the same code, so make them again after changing a design
- `help.html`: what the file is, what to ask a printer for, and how to fit a kit
- `site.css`: the links between pages, and the styles of the plain pages. `bike/kit.js`: from a design to what the bike wears and what is cut, shared by `kit.html` and `studio.html`
- `index.html`: graphics kit builder and digital kit checkout
- `studio.html`: decal studio. Mixes up to six pictures into one wrap and shows it on the studio photos; "Order this kit" hands the design to `index.html#studio`. `public/bike/workshop.js` holds the cut piece matrices and the order handoff; its 360 degree turntable and the pictures in `public/bike/workshop/` are no longer shown on any page. When the AI designer is on, `app/api/wrap` designs the wrap from the pictures and the customer's words, and changes it on request; when it is off or fails, the page mixes the pictures in the browser instead. `studio-ai.js` filters the drawing before it can reach an order file
- `apparel.html`: custom racewear order builder
- `approve.html`: customer artwork approval and change requests
- `desk.html`: unlinked operator order desk, protected by an operator key and marked noindex
- `ecu.html`, `mods.html`, `sprockets.html`: supporting product pages

The Next.js app in `app/` is the rebuild, not yet the customer-facing implementation. `next.config.mjs` keeps the existing static routes working during the gradual migration. Do not replace the static storefront wholesale.

## Backend and order security

The canonical Supabase functions and migrations live in the `eoinmcgee1993/Content-creation-` repository under `supabase/`. That repository is the source of truth for the shared Supabase project. Do not duplicate backend migrations in this storefront repository.

The browser uses only the Supabase publishable key:

- Graphics kit orders call `create-kit-order`. The function validates the SVG, creates the download token, saves the order and stores the file.
- Apparel orders call `create-apparel-order`. The function validates the roster and calculates THB pricing server-side.
- `apparel-notify` is internal-only and is called by the server-side order function.
- `apparel-approval` accepts a customer action only when the order ID and UUID approval token match.
- `kit-download` releases an SVG only after payment is confirmed and the download token matches.
- `admin-orders` is operator-only and must keep the operator key server-side.
- `stripe-webhook` accepts only the configured live $39 USD CRF graphics-kit Payment Link, exact amount and currency, and a matching unpaid digital order. For racewear it accepts only the card page `apparel-checkout` opened for that order, at that order's exact total.
- `apparel-checkout` opens a Stripe card page for an approved, unpaid racewear order. The Pay button on `approve.html` stays hidden until `stripe_secret_key` exists in `crf_config`.

The anonymous browser must not have SELECT, UPDATE or DELETE access to order tables. Anonymous INSERT is being removed from the order and artwork tables after this storefront update is live. The ECU lead form is a separate public lead-capture path.

## AI wrap designer

`app/api/wrap` calls Vercel AI Gateway with the deployment's own identity token, so there is no key to store. Every design is billed to the Vercel team.

- Preview deployments have it on. Production has it off until the environment variable `AI_WRAP` is set to `on` and the site is redeployed. `AI_WRAP=off` turns it off anywhere.
- The limit of 12 designs an hour per visitor is kept in memory, so it is not a spending cap. Set a budget for this project in AI Gateway before switching production on.
- `AI_WRAP_MODEL` changes the model.
- Customers' pictures and words are sent to the model provider. The studio page says so; the privacy page must too.

## Customer URLs that must remain stable

Approval links are sent to customers. Keep both `/approve` and `/approve.html` working until every outstanding approval has been completed. Migrate one page at a time and preserve old links.

## Local development and checks

Use Node 22 and pnpm 10.33.0:

```bash
pnpm install --frozen-lockfile
pnpm run check:static
pnpm run lint
pnpm run build
```

The static check parses inline JavaScript in the published HTML pages without executing it. GitHub Actions also builds the Next.js rebuild.

## Release blockers

- Privacy and terms pages are not yet published. Do not scale paid traffic or treat the storefront as legally launch-complete until the business details, privacy disclosures, delivery terms, cancellation/refund policy and applicable Thai/consumer requirements have been completed and reviewed.
- Email notifications depend on a verified sending domain and configured provider credentials. The approval link remains visible on screen even when email delivery is unavailable.
- The apparel form collects one delivery address per order, shown on the order desk. Delivery is priced per garment for Thailand and for everywhere else, in `apparel.html` and again in `create-apparel-order`; change both together.
- The Stripe checkout currently displays the connected Stripe account's merchant identity, which is not yet aligned with the CRF Garage storefront brand. Confirm the trading name before scaling sales.

Every merge to `main` can trigger production deployment. Use preview branches and review the deployment target before merging.

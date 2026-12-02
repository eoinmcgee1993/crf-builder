# CRF Builder Supabase functions

This repository contains the CRF-specific Edge Functions and migrations for the shared Supabase project `ohcclvcjdbftlnyrrzvt`. Other products also use this Supabase project, so only CRF-prefixed database objects and the CRF Edge Functions belong here.

## Order creation

- `create-kit-order`: validates the generated SVG, creates an unpaid kit order, creates the download token server-side and stores the SVG.
- `create-apparel-order`: validates the apparel order, calculates THB pricing server-side, creates approval/download tokens and triggers the internal notification function.
- `apparel-notify`: internal-only notification function. It rejects browser calls and accepts only the service-role API key from the server-side order function.
- `apparel-approval`: customer-facing approval action, protected by the order's UUID approval token.
- `admin-orders`: operator-only order listing, protected by the configured operator key.
- `kit-download`: releases a stored SVG only after payment is confirmed and the order download token matches.

## Deployment sequence

1. Apply the rate-limit migration `20261202101936_crf_order_rate_limits.sql`.
2. Deploy `create-kit-order` and `create-apparel-order` with JWT verification disabled. Both validate input and use the service-role key only inside the Edge Function.
3. Deploy the internal-only `apparel-notify` update.
4. Deploy the storefront pages that call the new order functions.
5. Apply the follow-up migration that revokes anonymous INSERT from `crf_orders`, `crf_order_files` and `crf_apparel_orders`. Do this only after the new storefront is live.

The public browser key is a publishable key. Never put the service-role key in the static site.

# DESIGN.md: Members

Inherits the fleet design system (`/root/hermes/meta/DESIGN.md`). This file records the project's identity and overrides.

## Identity (2026-12-31)

- **Subject:** the plastic card in a customer's wallet, and the list of who still has to pay.
- **Signature:** the member card (`frontend/src/components/CardShell.tsx`, `MemberCard.tsx`). It has the real ID-1 proportions (85.6 by 54 mm), the store's own colour on the face and a white panel for the data. Sign-in, stores, the platform dashboard and every form preview use the same card. Lists use a thumbnail of it (`CardChip`) to show which store a row belongs to.
- **Mark:** the card with its white panel and a square for the QR code (`Mark.tsx`, `public/favicon.svg`).
- **Type:** Inter, self-hosted (`@fontsource-variable/inter`), 400 and 600.
- **Voice:** plain and practical. Copy states what the backend really does: saving any payment marks the whole invoice as paid.

## Layout per screen

| Screen | Job | Layout |
|---|---|---|
| Dashboard (store) | whom to ask for money first | the unpaid total as the heading, then unpaid invoices by due date, then recent members |
| Dashboard (platform) | which stores exist and who runs them | members and stores as the heading, then a rack of store cards |
| Members | find a card at the counter | search by code or name, one row per member, the whole row opens the card |
| Invoices | record a payment | "To collect" by due date, then "Paid and cancelled" |
| Stores | keep the card design right | each store shown as its card, live preview while editing |
| Member card | show or print | the card, and a print button |

"To collect" counts every invoice that is not paid or cancelled, drafts included. The app can only create drafts and the backend never sets `overdue`, so lateness is worked out from the due date (`frontend/src/lib/format.ts`).

## Token overrides

| Token | Value |
|---|---|
| `primary` | `#1F4E5F` |
| `primary-hover` | `#183F4D` |
| `primary-active` | `#12313D` |
| `primary-subtle` | `#E6EFF2` |
| `bg` | `#F4F7F8` |
| `surface-alt` | `#E8EEF0` |
| `border` | `#D5DFE2` |
| `border-strong` | `#7E9299` |
| `text` | `#16262C` |
| `text-muted` | `#4F626A` |
| `text-subtle` | `#5F7179` |

Added tokens: `aspect-card` (85.6 / 54), `duration-enter` (480ms) and the `enter` animation.

Card colours are data. Stores pick them, so `lib/ink.ts` sets black or white ink, whichever reads better. That is at least 4.58:1 on any colour.

## Contrast (computed)

| Pair | Ratio |
|---|---|
| white on primary | 9.08:1 |
| primary on primary-subtle | 7.78:1 |
| primary on bg | 8.43:1 |
| text-muted on bg | 5.93:1 |
| text-muted on surface-alt | 5.45:1 |
| text-subtle on surface (placeholders) | 5.09:1 |
| border-strong on surface (field borders) | 3.25:1 |
| text on danger-subtle | 14.24:1 |

`danger` fails AA as text on white, so errors use dark text with a danger border or an icon.

## Print

The card prints at 85.6 by 54 mm in colour, without navigation or buttons. The invoice list prints without controls.

## Motion

One entrance: the member card on its own page (480ms fade and 8px rise). Reduced motion and print turn it off.

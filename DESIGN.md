# DESIGN.md: WeddingInv (wedding-invitation)

Inherits the fleet design system (`/root/hermes/meta/DESIGN.md`). This file records the project's identity and overrides.

## Identity (2026-12-31)

- **Subject:** a printed invitation, addressed to one guest at a time.
- **Signature:** the letterpress card standing in its envelope (`src/components/brand/Envelope.tsx`). On the home page the card is printed with the names as they are typed. A guest link opens on the same envelope with the guest's name on the card.
- **Supporting pieces:** `.press-card` (plate mark: one hairline inset in the sheet) and `.pressed` (a light lower edge on display type). Used for the card, the reply card, the login and notices. Not for admin panels.
- **Mark:** an envelope whose folds draw a W, card coming out of the top (`src/components/brand/Mark.tsx`, `public/mark.svg`, `mark-64.png`, `mark-180.png`). nginx caches assets for a year, so a changed icon needs a new file name.
- **Type:** Cormorant Garamond for display, Inter for the rest, both self-hosted in `public/fonts` (SIL OFL). No external font request.
- **Voice:** plain and practical on the platform. The lines on the invitation pages belong to the couples: do not reword them.

## Tokens

Values are RGB channels in `src/themes.css`, read by `tailwind.config.ts`. The default Tailwind palette is off, so only tokens compile.

| Token | Platform | Classic Elegance | Gen-Z Minimal | Dark Luxe |
|---|---|---|---|---|
| `bg` | `#F7F3F3` | `#FBF5EA` | `#FFFFFF` | `#120D0B` |
| `surface` | `#FFFFFF` | `#FFFDF8` | `#FFFFFF` | `#1F1814` |
| `text` | `#2B181C` | `#2C1810` | `#161112` | `#F6ECDD` |
| `text-muted` | `#6A5056` | `#6B4E3B` | `#5C5355` | `#C2AE98` |
| `primary` | `#7B2D3B` | `#85592A` | `#7B2D3B` | `#DDB27A` |
| `on-primary` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#1B120C` |

Added to the fleet set: `on-primary` (Dark Luxe needs dark text on gold) and three fluid display sizes, `text-title`, `text-headline`, `text-names`, because names are the content and must wrap instead of overflow. Aspect ratios are set per layout.

## The three templates

Four more templates (Pop-Up Book, Window Box, Songket Weave, Neon House) are static pages with their own colours and type. See `frontend/src/templates/README.md`.

A couple picked one, so they must stay three different choices.

| | Classic Elegance | Gen-Z Minimal | Dark Luxe |
|---|---|---|---|
| Paper | warm cream, gold ink | white, black ink, one wine block | near-black, gold type |
| Type | Cormorant, centred | Inter only, oversized, left | Cormorant, italic headings |
| Opening | the printed card | names beside a photo or date block | wide cinema frame, then a title card |
| Gallery | album prints | square feed, three across | one wide frame, then pairs |

Shared sections read the look from `LookProvider` (`src/components/ui/PageSection.tsx`).

## Contrast (computed)

| Pair | Platform | Classic | Gen-Z | Luxe |
|---|---|---|---|---|
| on-primary on primary | 9.21 | 6.07 | 9.21 | 9.42 |
| text on surface | 16.80 | 16.59 | 18.70 | 14.98 |
| text-muted on surface-alt | 6.01 | 6.34 | 6.67 | 8.58 |
| primary on surface | 9.21 | 5.97 | 9.21 | 8.94 |
| field border on surface | 3.97 | 4.00 | 4.31 | 3.79 |
| lowest text pair | 5.08 | 5.09 | 5.43 | 5.59 |

## Motion

One entrance per section (480ms fade, 8px rise) and a 200ms fade for dialogs. No loops except the loading spinner. Reduced motion removes the movement.

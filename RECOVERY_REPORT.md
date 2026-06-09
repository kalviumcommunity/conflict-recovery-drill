# Conflict Recovery Report

## Findings

1. Commit fea73ef introduced a 10% discount calculation in checkout.js.
2. Commit 3f1514d introduced a 5% tax calculation in checkout.js.
3. Both changes modified the same checkout function and required integration.
4. Merge commit 6f3eb9b integrated the discount logic together with a rounding fix.
5. Merge commit 1c47c61 integrated the tax logic into the stable release.

## Recovery Decision

The final implementation should preserve:

- 10% discount
- 5% tax
- rounding fix

The merged implementation in checkout.js correctly combines all three requirements.

## Result

The checkout workflow now:

1. Calculates subtotal.
2. Applies 10% discount.
3. Applies 5% tax.
4. Rounds the final amount to two decimal places.

This produces a stable and deployable checkout calculation.
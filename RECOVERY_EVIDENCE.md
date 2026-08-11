# Recovery Evidence

## Repository Investigation

The repository was inspected using:

- `git log --oneline --all --graph`
- `git branch -a`
- `git status`
- `git show-ref`
- `git fsck --no-reflogs --unreachable`

The repository currently contains only the `main` branch and the recovery branch
`recovery/main-fix`. The feature branches mentioned in the investigation report,
including `feature/discounts`, `feature/tax-v2`, `integration`, and
`bugfix/rounding`, are not present in the available Git references.

The commits `0565dcf` and `d050dd7` mentioned in the investigation report are also
not available in the local Git object database.

## Existing Integration History

The available history contains:

- `fea73ef` - implement 10% global discount
- `3f1514d` - implement 5% tax calculation
- `6f3eb9b` - integrate global discount logic with rounding fix
- `1c47c61` - integrate tax calculation logic into stable release

## Final Checkout Logic

The current `checkout.js` contains:

1. 10% discount
2. 5% tax
3. Final rounding

## Validation

The validation command was:

`node test.js`

Result:

`Final Total: $9.45`

The test reported:

`SUCCESS: Calculation is correct.`

## Final State

The recovery branch is `recovery/main-fix`.

No force reset or destructive history rewrite was performed because the
repository did not contain the broken commits or feature branches described
in the investigation report.

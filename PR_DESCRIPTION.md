# Recovery of the Main Branch

## What Was Broken

The repository history showed several release risks. Commit `fea73ef` on `feature/discounts` added the 10% discount, while commit `3f1514d` on `feature/tax-v2` added the 5% tax from the same older base commit `677ef5b`. Neither feature branch had synchronized with the later rounding fix `fb7f6b5` and production preparation commit `0fbf8d4`, so integrating either branch independently could discard existing checkout behavior.

The two integrations were recorded as merge commits `6f3eb9b` and `1c47c61`. Both changed the same `checkout.js` function, which made the integration order and the final business-rule combination important release concerns. The final merge did preserve the discount, tax, and rounding behavior, but the original topic branch refs had disappeared, leaving only `main` and making review and rollback harder.

Commit `ba3ac47` was committed directly to shared `main` with the meaningless message `first commit`. It changed the README title to `conflict-recovery-drill-solution-`, which is not application logic, but it demonstrated an uncontrolled direct-main change and made the repository identity misleading. A bad direct commit on shared main should be removed with a history-preserving revert rather than rewritten history.

## Recovery Actions Taken

I confirmed the recovery branch was already checked out as `recovery/main-fix` and kept all subsequent work isolated there. I restored the historical names `feature/discounts`, `feature/tax-v2`, `bugfix/rounding`, and `integration` from their preserved commit tips so the missing branch history could be inspected and referenced again.

I attempted the required merge with `git merge feature/tax-v2`. Git reported `Already up to date` because the tax commit was already incorporated by merge commit `1c47c61`; there was therefore no new conflict file or unresolved marker to edit. The existing merge result already contains the combined logic, so creating a fabricated conflict-resolution commit would misrepresent the repository state.

I used `git revert --no-commit ba3ac47` followed by an explicit commit because `ba3ac47` was already on shared `main` and could have been pulled by other developers. Revert creates a new inverse commit without rewriting shared history, whereas reset would make collaborators' existing references incorrect. The resulting commit is `4612f91`, with the message `revert: undo ba3ac47 - restore the repository README title changed directly on main`.

I did not cherry-pick a feature commit because the discount, tax, and rounding changes were already present in the integrated history. Cherry-picking any of them would duplicate logic or create unnecessary history divergence.

## Conflict Resolution Decisions

The conflicting file was `checkout.js`, and the affected function was `checkout(items)`. The discount side from `feature/discounts` calculated the item subtotal and applied a 10% reduction, while the tax side from `feature/tax-v2` calculated the subtotal and applied 5% tax. The rounding fix from `bugfix/rounding` rounded the final monetary value to two decimal places.

The existing resolution in `1c47c61` combines all three valid decisions in the correct order: it applies the 10% discount, applies 5% tax to the discounted amount, and rounds the final result. For a $10.00 item this produces $9.45, and `node test.js` confirms that behavior. Since that resolution was already committed before this recovery branch was created, no additional conflict markers remained for this branch to remove.

## Repository State After Recovery

The recovery branch now contains the history-preserving revert `4612f91` and leaves the checkout implementation deployable. The validation test passes with the expected $9.45 total, and the working tree is intended to remain clean after this documentation change is committed.

The history remains readable because the bad shared-main change is corrected by a named inverse commit instead of a reset. The restored feature refs represent historical work rather than active unmerged development; they are safe to leave open because their logic is already represented in the integrated commits `6f3eb9b` and `1c47c61`. The pull request should use `main` as its base and `recovery/main-fix` as its compare branch.
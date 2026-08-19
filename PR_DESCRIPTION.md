# PR Description Draft

## What Was Broken

The repository history was unsafe because `main` accepted direct commits instead of only reviewed integration work. The commit `0fbf8d4` added `api.js` directly on `main`, and `fb7f6b5` was cherry-picked onto `main` from `bugfix/rounding`, which meant shared history was being mutated with work that had not been folded in through a normal release branch. That is a release risk because it becomes harder to trace which change introduced a regression and harder to roll back one decision without disturbing the rest of the branch.

The feature branches also drifted away from each other before they were integrated. `feature/discounts` at `fea73ef` and `feature/tax-v2` at `3f1514d` both changed `checkout.js` from the same base, but they were not synchronized first, so the merge had to reconcile two incompatible edits to the same function body. That is a release risk because the merge result can accidentally drop one rule, apply the rules in the wrong order, or leave the function in a partially merged state.

The integration history also contains duplicate merge decisions that make the final behavior harder to reason about. The merge commit `6f3eb9b` integrated the discount logic together with the rounding fix, and `1c47c61` later integrated the tax logic into the same checkout flow. This is a release risk because the same business area was effectively merged more than once through different paths, which increases the chance of duplicated logic, repeated conflict resolution, and unclear provenance when something breaks.

## Recovery Actions Taken

The recovery path preserved shared history instead of rewriting it. The safe approach for a shared branch like `main` is to use revert or targeted integration commits rather than `git reset`, because resetting would discard commits that may already have been fetched or reviewed by other engineers. In this repository, the recovered history keeps the meaningful merge decisions while removing the broken assumptions that made the earlier integration unsafe.

The checkout flow was recovered as a combined pipeline rather than choosing one feature over the other. The final logic applies the discount step, then the tax step, and then the rounding fix. That order matters because the rounding fix should be applied to the final computed amount, not to an intermediate subtotal, and both feature branches contributed business logic that belonged in the final checkout path.

The validation step confirms the recovery result. Running `test.js` produces a final total of `$9.45` for a `$10.00` item, which proves that the recovered sequence of discount, tax, and rounding matches the intended behavior.

## Conflict Resolution Decisions

The conflict centered on `checkout.js` and the `checkout(items)` function. One side of the history introduced a 10% discount, another side introduced 5% tax, and the rounding fix was already required for correct monetary output. The correct resolution was to keep both business rules and to preserve the rounding fix, because the final checkout behavior needs all three pieces rather than an either-or choice.

The final implementation uses the combined logic in a single function instead of leaving separate, competing versions of the same calculation. That decision keeps the code easy to reason about and makes the order of operations explicit. Discounting first, taxing second, and rounding last is the clearest representation of the intended business flow.

## Repository State After Recovery

The repository is now in a deployable state because the checkout test passes and the working tree is clean. The recovered history is readable enough to review because the key feature merges are preserved as merge commits instead of being hidden by an unsafe history rewrite.

The remaining open branch `origin/recovery/stable-release` is safe to leave open because it represents the documented recovery work and does not introduce extra unreviewed logic. The current `recovery/main-fix` branch points at the cleaned-up state that should be used for the pull request into `main`.

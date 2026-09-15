# Recovery Video Script

## What was broken

I began by inspecting every reachable ref with `git log --oneline --all --graph --decorate`, `git branch -a`, and `git status`. This is my fork and origin points to Vigneshkalvium/conflict-recovery-drill. The current remote exposes only `main`, which is important: I did not accept stale documents as evidence of live feature branches.

There were two unsafe direct commits on shared main. `0d42bc3` added reports that cite hashes not present in the repository and recommend force-updating main. That is dangerous recovery guidance. `ba3ac47`, with the message `first commit`, changed the README identity to a solution-branded name without explanation. I also found the genuine historical checkout conflict: `fea73ef` introduced the 10% discount and `3f1514d` introduced 5% tax from the same base. Both changed `checkout.js` in `checkout`, so either branch could overwrite the other.

## What I did

After diagnosis, I ran `git checkout main`, `git pull origin main`, and created `recovery/main-fix`. I never committed to main. I used `git revert` for `0d42bc3` and `ba3ac47`. Revert is correct for shared history because it makes explicit inverse commits; `git reset` would rewrite main and could discard other developers' work. I did not cherry-pick: discount, tax, and rounding are already present exactly once in the reachable merge history. Cherry-picking them again would duplicate logical changes.

The graph also shows merge `1c47c61`. Because both historical feature commits are already parents of that merge and no feature refs remain, there is no honest new merge to perform. Replaying it solely to create a conflict would be fabricated recovery history.

## Conflict decision

In `checkout.js`, the discount side multiplies the subtotal by `0.9`; the tax side multiplies it by `1.05`. The existing real merge `1c47c61` combines both and preserves the rounding fix: subtotal, discount, tax, then round to two decimals. That order is business-correct: a $10 item becomes $9 after discount and $9.45 after tax. I inspected the resolved source and searched the repository for conflict markers; none remain.

## Prevention

Protected main with mandatory pull requests and CI would have prevented this incident. It would block unreviewed direct commits such as the inaccurate recovery report, require reviewers to verify cited hashes and the checkout merge, and run the payment test before merge.

## Final state

I restored the canonical README name, removed the unsupported reports, added a focused `test.js`, and ran `node test.js` successfully. `git status` is clean on `recovery/main-fix`, and the final graph contains only the two auditable recovery reverts plus the validation/documentation commit. The branch is validated and ready for review and merge into main; main is not claimed deployable until that PR is merged.

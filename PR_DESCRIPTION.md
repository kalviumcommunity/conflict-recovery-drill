# What Was Broken

`0d42bc3e16e4ec5692f9b0382f69b69174a675d0` was a direct, single-parent commit on `main` that added recovery reports asserting that commits `0565dcf` and `d050dd7` existed and that `integration`, `feature/discounts`, and `feature/tax-v2` were live branches. The asserted hashes are not reachable objects and `git branch -a` exposes only `main`; the report also recommended force-updating shared `main`. That made the recovery record untrustworthy and promoted unsafe history rewriting. `ba3ac47a36843f7e11813117ea0c7d07914a1a0e`, also a direct commit on `main` with the non-descriptive message `first commit`, changed the canonical README repository name to `conflict-recovery-drill-solution-` with no release rationale. This risks publishing the wrong project identity.

`677ef5bb1a087fda668ee5660b318b7870dda768` on `main` added `setup_mess.sh`, whose original executable workflow deliberately wrote raw conflict-marker text into `checkout.js` and committed it as WIP. That made a runnable project script capable of recreating an unsafe checkout state. The recovery revision changes that scripted resolution to combine discount, tax, and final rounding without raw markers.

The historical feature lines represented by `fea73ef10457ad151b018dd62225918079005c43` (the `feature/discounts` name is recorded in `setup_mess.sh`) and `3f1514d2ea07baca3caa55694364c5de8d2273c5` (`feature/tax-v2`) independently replaced the same checkout calculation block. Their drift created a real integration conflict risk: one applies a 10% discount and the other applies 5% tax. The reachable merge `1c47c61dee9c07419fbfa8c43621e9285ba3631c` resolved that conflict before this exercise began. No current remote feature-branch refs remain, so it would be inaccurate to claim that an unresolved feature branch is available today.

# Recovery Actions Taken

I started from the fork's `main`, pulled `origin/main`, and created `recovery/main-fix`; no commit was made or pushed to `main`. I used `git revert --no-commit` followed by descriptive commits to reverse `0d42bc3` and `ba3ac47`. Revert was the safe tool because both changes are already in shared `main` history: it adds auditable inverse commits instead of using `git reset` to rewrite shared history. I restored a small executable `test.js` independently because it was bundled with the untrustworthy documentation commit but its checkout assertion is valid.

No cherry-pick was used. The valid rounding change `fb7f6b54f01a40622b2c7a6abd2389a4434089be` and both business features are already represented in the reachable merge history, so cherry-picking would recreate duplicate logical work. Likewise, no new feature merge was performed: `1c47c61` already merges both parent lines and all currently available branch refs point only to `main`. Replaying that completed merge would manufacture history rather than recover it.

# Conflict Resolution Decisions

The historical conflict was in `checkout.js`, function `checkout`. The `fea73ef`/`feature/discounts` side changed the checkout message and multiplied the subtotal by `0.9`; the `3f1514d`/`feature/tax-v2` side changed the message and multiplied by `1.05`. The pre-existing merge resolution in `1c47c61` kept both valid calculations, rejected neither business rule, and retained the rounding behavior previously introduced by `fb7f6b5`. The resulting order is subtotal, 10% discount, 5% tax, then `Math.round(total * 100) / 100`. This produces $9.45 for a $10.00 item and avoids rounding before tax. Inspection confirms there are no unresolved Git conflict-marker sequences in the checkout source or elsewhere in the worktree.

# Repository State After Recovery

The active branch is `recovery/main-fix`. It restores the canonical README title, removes the unsupported incident reports and force-push guidance, preserves the already-correct checkout implementation, and adds a focused validation script. `node test.js` was executed successfully and printed the expected $9.45 result. A marker search found no unresolved Git conflict-marker sequences. The only remote branch currently advertised is `origin/main`; the historical feature names survive only as evidence in the versioned setup script and are not branches left open for action.

`recovery/main-fix` has been validated and is ready for review and merge into main. `main` itself is not claimed deployable by this recovery branch until that pull request is reviewed and merged.

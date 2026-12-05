# Repository Investigation Report

## What Was Broken

The initial `git log --oneline --all --graph` showed that the checkout had only the `main` and `origin/main` refs; the feature branches described by the exercise were not available as live branch refs. The commit graph nevertheless preserves their integration points. Commit `6f3eb9b` (`feat: integrate global discount logic with rounding fix`) has `fea73ef` as its second parent, and commit `1c47c61` (`feat: integrate tax calculation logic into stable release`) has `3f1514d` as its second parent. These are distinct feature integrations, not duplicate merge commits. The second feature edited the same `checkout(items)` function as the first, so careless integration could have dropped either the discount or tax calculation.

The first-parent release sequence also contains `0fbf8d4` (`chore: prepare for production`), which adds `api.js` containing only `console.log('Production ready?')`. That is not payment logic and does not break the calculation, but shipping a test-like readiness message in the production entry point is noisy and misleading. Commit `fb7f6b5` contains the rounding fix that is included in the eventual checkout calculation.

The commit subjects `e74e7da` and `ba3ac47` are both simply `first commit`, which makes the history harder to audit. More importantly, the checked-in `INVESTIGATION_REPORT.md` and `RECOVERY_WALKTHROUGH.md` described hashes `0565dcf` and `d050dd7`, branches such as `integration`, and a forced reset to an earlier state; those hashes are absent from this graph and the recommended reset would rewrite shared history. The supplied `setup_mess.sh` describes a simulated workflow and contains conflict-marker text, but that text is a shell heredoc, not a conflict in the current `checkout.js`.

## Recovery Findings

At the start of this recovery, the working tree was clean and `node test.js` passed. The tracked `checkout.js` contained no conflict markers and applied the 10% discount, then 5% tax, then cent rounding; the test verified that a $10.00 item totals $9.45. There was no unresolved feature merge to repeat safely, and no active feature branch refs to merge or cherry-pick.

The recovery branch therefore keeps the existing feature merge history intact and adds a revert of `0fbf8d4` to remove the production-readiness log. This uses a new inverse commit rather than resetting or force-updating shared `main`. No cherry-pick was needed because the discount, tax, and rounding changes are already present in the current main tree.

## Remaining Caveats

This repository snapshot does not contain evidence of active remote feature branches, duplicate merge commits, or an unmerged conflict. The history gives evidence of separate discount and tax feature integrations, and the setup script demonstrates how a conflict could be introduced, but it would be inaccurate to claim that the current checkout still had those defects. Confirm any active work with the team before closing remote branches or declaring a production release.

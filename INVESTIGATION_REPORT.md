# Repository Investigation Report

## 1. Identified Issues

- Commit `1c47c61` integrated tax calculation logic into the stable release.
- Commit `6f3eb9b` integrated global discount logic and a rounding fix into the checkout flow.
- Both features modified `checkout.js`, creating a potential merge conflict during integration.
- The repository history contains multiple integration commits, making it difficult to quickly identify the safest deployable version.

## 2. Workflow Failures

- Multiple developers modified the same checkout calculation function.
- Integration occurred without a dedicated recovery workflow.
- Shared code was updated without frequent synchronization between contributors.
- Release-critical logic (tax, discount, and rounding) was spread across different commits.

## 3. Recovery Actions Taken

1. Created the branch `recovery/main-fix` to isolate recovery work.
2. Reviewed commits `3f1514d`, `fea73ef`, and `6f3eb9b`.
3. Verified that checkout calculations correctly apply:
   - 10% discount
   - 5% tax
   - rounding correction
4. Confirmed the final implementation in `checkout.js`.
5. Prepared the repository for a clean pull request review.

## 4. Final Checkout Logic

```javascript
let total = items.reduce((sum, item) => sum + item.price, 0);
total = total * 0.9;
total = total * 1.05;
return Math.round(total * 100) / 100;
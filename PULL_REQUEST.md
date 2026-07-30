# Pull Request: Recovery and Stabilization of Main Branch (`recovery/main-fix`)

## What Was Broken

During repository diagnosis using `git log --oneline --all --graph`, `git branch -a`, and `git status`, four major workflow failures and technical defects were identified:

1. **Direct Commits on `main` Branch (`ba3ac47`, `0fbf8d4`, `fb7f6b5`, `e74e7da`)**:
   - Commit `ba3ac47` ("first commit") was committed directly to `main` with a redundant modification to `README.md` and a non-descriptive duplicate commit message (identical to initial commit `e74e7da`).
   - Commits `0fbf8d4` ("chore: prepare for production") and `fb7f6b5` ("fix: resolve floating point rounding error") were also committed directly onto `main`.
   - **Release Risk**: Direct commits to `main` bypass code review, static analysis, and automated CI tests. Unvetted commits directly on `main` introduce hidden bugs into production and disrupt team workflows. Non-descriptive messages like "first commit" prevent effective auditing and `git bisect` debugging.

2. **Drifting Feature Branches and Concurrent Function Modifications (`fea73ef` & `3f1514d`)**:
   - `fea73ef` ("feat: implement 10% global discount") on `feature/discounts` and `3f1514d` ("feat: implement 5% tax calculation") on `feature/tax-v2` both branched off `677ef5b` ("feat: initial checkout and inventory system").
   - Both feature branches edited the exact same function signature and lines in `checkout.js` in isolation without syncing with `main` or with each other.
   - **Release Risk**: When feature branches drift without regular rebase/sync against `main`, concurrent changes to identical logic blocks result in merge conflicts and risk overwriting core business logic during integration.

3. **Dirty Multi-Parent Merge Commits (`6f3eb9b` and `1c47c61`)**:
   - Merge commit `6f3eb9b` ("feat: integrate global discount logic with rounding fix") merged `fea73ef` directly into `0fbf8d4`.
   - Merge commit `1c47c61` ("feat: integrate tax calculation logic into stable release") merged `3f1514d` into `6f3eb9b`.
   - **Release Risk**: Ad-hoc, unstructured merges on `main` create messy multi-parent graph histories that hide conflicts, make future cherry-picking/reverting difficult, and risk deploying unverified combined logic.

4. **Missing Production Validation & Broken Code Paths**:
   - Early integration attempts pushed conflicting changes to `main` without running integration test scripts (`test.js`).
   - **Release Risk**: Deploying unverified code to production leads to runtime failures, incorrect business calculations (e.g. total pricing errors), and service downtime.

---

## Recovery Actions Taken

All recovery operations were conducted on the isolated branch `recovery/main-fix`.

### 1. Merge Conflict Resolution (`Task 3`)
- **Branches Involved**: `feature/discounts` (`fea73ef`) and `feature/tax-v2` (`3f1514d`).
- **File in Conflict**: `checkout.js` at `function checkout(items)`.
- **Conflict Summary**: Both feature branches modified the checkout calculation block: `feature/discounts` added 10% global discount (`total * 0.9`), while `feature/tax-v2` added 5% tax calculation (`total * 1.05`).
- **Resolution Strategy**: Both features represent required business logic. All conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) were removed. The function was structured sequentially to apply the 10% discount first, followed by the 5% tax, and finally applying the floating-point rounding fix (`Math.round(total * 100) / 100`).
- **Commit Message**: `merge: resolve discount and tax calculation conflict by integrating both 10% discount and 5% tax logic with rounding fix` (Commit Hash: `89df07f`).
- **Validation**: Verified using `node test.js`, resulting in the expected total calculation of $10.00 -> $9.00 -> $9.45 (Status: `SUCCESS`).

### 2. History Recovery & Bad Commit Handling (`Task 4`)
- **Cherry-Pick (`git cherry-pick 0fbf8d4` and `0d42bc3`)**:
  - `0fbf8d4` ("chore: prepare for production") and `0d42bc3` ("docs: add recovery reports and validation test") contained necessary production files (`api.js`, `test.js`, and documentation).
  - **Tool Justification**: `git cherry-pick` was chosen over merging the broken `main` branch directly because it allowed pulling only the specific, clean commits needed without inheriting noisy multi-parent merge history (`6f3eb9b`, `1c47c61`).
- **Revert (`git revert ba3ac47`)**:
  - Commit `ba3ac47` was a direct commit on shared `main` that made a redundant change to `README.md` and used a duplicate commit message "first commit".
  - **Revert Commit Message**: `revert: undo ba3ac47 - direct commit on main with duplicate message that polluted shared main history` (Commit Hash: `5a765d5`).
  - **Tool Justification**: `git revert` was used instead of `git reset --hard` because `ba3ac47` existed on shared `main` (`origin/main`). Re-writing shared public history with `git reset` would break commit references for other team members. `git revert` cleanly appends an inverse commit while preserving transparent history auditability.

---

## Verification Plan

### Automated Tests
- Executed `node test.js` on `recovery/main-fix`:
  - **Input**: `{ name: 'apple', price: 10.00 }`
  - **Expected**: `$9.45` ($10.00 base - 10% discount = $9.00; $9.00 + 5% tax = $9.45)
  - **Output**: `Starting checkout with discounts and tax... / Final Total: $9.45 / SUCCESS: Calculation is correct.`

### History Verification
- Verified cleaner git tree using `git log --oneline --graph`:
  ```text
  * 5a765d5 revert: undo ba3ac47 - direct commit on main with duplicate message that polluted shared main history
  * 3f94db1 first commit
  * b1edc61 docs: add recovery reports and validation test
  * 395dbb3 chore: prepare for production
  *   89df07f merge: resolve discount and tax calculation conflict by integrating both 10% discount and 5% tax logic with rounding fix
  |\  
  | * 3f1514d feat: implement 5% tax calculation
  * | fea73ef feat: implement 10% global discount
  |/  
  * 677ef5b feat: initial checkout and inventory system
  * e74e7da first commit
  ```

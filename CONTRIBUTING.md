# Development and review

## From issue to merge

1. Define the outcome and acceptance criteria in a GitHub issue. Issues are the
   source of requirements; pull requests propose implementations.
2. Start a short-lived branch from current `main`, such as `chore/7-makefile`.
   Keep each PR focused on a reviewable change. There is no permanent `develop`
   branch.
3. Implement the change and run `make check`. Run `make test-e2e` for application
   changes after installing Chromium as described in the README.
4. Open a PR against `main` with a concise description of the problem, the change,
   validation evidence, risks, and any manual checks the reviewer should perform.
   Link the issue with `Closes #<number>` when the PR completes it.
5. Run an independent agent review against the PR's merge base with `main`,
   covering repository standards and the issue's requirements separately. Record
   findings and their resolution in the PR description. Repeat relevant review
   and checks after substantive changes.
6. The human maintainer reviews the summary and diff, tries the result when useful,
   and decides whether to merge. Agents may prepare and push branches and PRs when
   asked to implement this workflow; merging requires explicit human authorization.
7. Squash merge the PR using a conventional commit title, then delete its branch.
   A linked completed issue closes when the PR merges into `main`.

## Merge requirements

`main` requires a pull request, resolved review conversations, and both validation
jobs: `validate (/)` and `validate (/pauper-league/)`. Branches must be up to date
with `main`. These jobs run formatting, lint, type checks, unit tests, a production
build, and browser tests on Linux for both hosting paths.

Required approving reviews are disabled while there is one human maintainer:
GitHub does not allow authors to approve their own PRs. The human's merge decision
is acceptance; an agent review does not replace that decision or constitute a
GitHub approval. If another human reviewer joins, reconsider requiring approvals.

Force pushes and deletion of `main` are blocked, and the requirements also apply
to administrators. Only squash merging is enabled; merged branches are deleted
automatically. Repository settings enforce these rules, so changes to this document
alone do not change enforcement.

## Deployment

Every push to `main`, including a merged pull request, automatically runs the
**Deploy GitHub Pages** workflow. It runs validation and browser tests before
publishing the static application. Merging therefore authorizes publication of
the change. To redeploy manually, dispatch the workflow from `main` and verify the
intended commit.

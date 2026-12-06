# Issue tracker: GitHub

Issues and specs live in GitHub Issues for AbstractDevs/pauper-league.
Use the gh CLI from this repository.

## Operations

- Verify the target before creating issues:
  `gh repo view --json nameWithOwner`.
- Create: `gh issue create --title "..." --body-file <path>`.
- Read: `gh issue view <number> --json number,title,body,labels,comments`.
- List: `gh issue list --state open --json number,title,labels`.
- Comment: `gh issue comment <number> --body-file <path>`.
- Label: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Close: post the explanation as a comment, then run
  `gh issue close <number>`.

Use files containing actual newlines for multiline bodies.

## Relationships

Use native GitHub sub-issues and issue dependencies when supported.
Otherwise, put `Part of #<parent>` and `Blocked by: #<number>` at the
top of the child issue body, and link children from the parent's task list.
An issue is unblocked when all its blockers are closed.

## Skill conventions

“Publish to the issue tracker” means create a GitHub issue.
“Fetch the relevant ticket” means read the GitHub issue.

PRs as a request surface: no.

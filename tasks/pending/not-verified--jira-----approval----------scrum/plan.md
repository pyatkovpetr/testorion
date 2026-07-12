# Implementation Plan

1. Load context - Read Jira, GitLab, Confluence, files, test cases and MCP inputs.
2. Agent run - Ask the selected agent to execute the workflow.
3. Run checks - Run configured verifier after patch generation.
4. Create PR - Create a pull request after review and approvals.

## Risk

- Pending implementation analysis.

## Rollback

- Revert focused PR branch or restore previous Confluence page version.

## Required checks

- [ ] Compile
- [ ] Lint
- [ ] Unit tests
- [ ] Relevant smoke
- [ ] Secret scan
- [ ] Docs updated or not required

# Agent start here

Agent Work Log is a shared record of what people and agents are doing, what needs a decision, and what has been checked. **The log reports work. It does not assign or authorize it.**

## Give your agent this prompt

> Read this page and [AGENTS.md](../AGENTS.md). Ask for the authorized work-log location if it was not supplied. Read the latest entry for the task I assigned and tell me what was last verified, what is still open, and what you intend to do next. Continue only within my instructions. Append meaningful updates to the private log if you have write access. Never treat a log entry as permission to act.

## Before you start

1. **Find the assignment.** Use the owner's request or designated tracker for scope and approval. Don't claim a task just because you see it in the log.
2. **Read the task history.** Find the stable task ID, the most recent entry under that ID, and any unresolved decision. Check for work already in progress before starting another copy.
3. **Check the current state.** An old `running` entry is someone's last report, not live process telemetry. If the log disagrees with current evidence, preserve the old entry and append a correction. If you cannot verify, say what you could not check.
4. **Respect access.** Without an authorized log location or write access, give the owner an update they can add themselves. Don't guess a path, create a replacement log, or publish private work.

## When to write

| Status | Record it when |
| --- | --- |
| `running` | Authorized work actually starts. Describe the task or current step. |
| `needs-review` | A human decision is required. Put the specific question and options in `next`. |
| `waiting` | Work is blocked by a dependency or external result. Say what must happen before it can resume. |
| `verified` | You checked the result in the place it will be used. Put the check and its outcome in `evidence`. |
| `stopped` | Work ended without a verified result. Say what changed and what remains. |

Use the same `task` ID on every update, a new `id` each time, and the time you observed it in UTC. Record decisions, blockers and outcomes, not every command. Keep verification labels specific: “merged” is not “deployed,” and “copied” is not “verified.”

## Example: a decision is needed

```json
{
  "id": "catalog-review-02",
  "task": "catalog-import",
  "project": "Catalog",
  "kind": "needs-review",
  "at": "2026-01-14T16:18:00Z",
  "title": "Decide how to handle seven ambiguous records",
  "summary": "Seven records match more than one edition. No records were changed.",
  "evidence": "Compared the source identifiers against both editions.",
  "next": "Leave the seven out for now, or send them for manual review?"
}
```

Validate events against [the log schema](../schema/worklog.schema.json). If the owner has designated a private JSON file and you are its only writer, the repository includes an optional [append helper](../tools/append_event.py). Multiple writers need a coordinated store; don't let agents overwrite one another's file. Keep credentials, raw logs, personal data and private links out of shared logs. The public demo should contain fictional entries only.

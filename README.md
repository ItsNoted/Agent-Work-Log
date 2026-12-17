# Agent Work Log
A shared work log for people and AI agents. See what’s running, what needs your input, and what’s been verified, without digging through chat or managing another task board.

**Setting up an agent?** Start with [Agent start here](docs/agent-start.md) and its copyable kickoff prompt.

## Try it

Serve the `docs` directory with Python, then open http://127.0.0.1:8000.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

For a GitHub Pages **demo**, set Pages to deploy from the repository’s default branch and the `/docs` folder. **Assume everything in a published Pages site is public. Keep the fictional sample there.** To use real work data, serve it privately or use **Open local log** in the viewer. A local JSON file is read in your browser and is not uploaded.

## Workflow

1. A person decides what an agent should do. Keep that decision in the source conversation or tracker.
2. The agent adds an event only when work starts, something needs a decision, or there is a meaningful outcome. Events sharing a `task` ID form one timeline. Events are append-only; corrections are new events.
3. The dashboard shows the latest recorded state for each task. “Running” means last reported running, not proof of a live process. “Verified” is a claim with a named check, not independent certification by the viewer.

Example event (the file format is `{"version":1,"events":[…]}`):

```json
{"id":"report-verified","task":"report","project":"Documentation","kind":"verified","at":"2026-01-14T16:30:00Z","title":"Checked the new search guide","summary":"The guide opens and the examples run.","evidence":"Rendered preview and tested both example queries.","next":"Ready for the owner to review."}
```

```sh
python3 tools/append_event.py ./private/worklog.json < event.json
```

Use a private local directory you create yourself; do not put your real log in a public repository. Review `schema/worklog.schema.json` and `AGENTS.md` before connecting a producer. The helper is optional, uses only Python’s standard library, and is intended for a **single writer**. Use a shared store with authorization and concurrency controls before connecting multiple agents to the same log.

## What this does not do

The viewer does not run commands, pause jobs, grant approvals, verify evidence independently, or connect automatically to ChatGPT, Dots, or any other agent platform. It calculates rollups from the data it is given. No accounts, backend, tracking, or third-party browser libraries are required.


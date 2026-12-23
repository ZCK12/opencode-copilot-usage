# opencode-copilot-usage

Shows your GitHub Copilot AI credit usage in the OpenCode Desktop title bar. Click it for the exact numbers and reset date.

## Requirements

- OpenCode Desktop 2.6.7 or later
- [GitHub CLI](https://cli.github.com), logged in (`gh auth login`) to the account with your Copilot licence
- A Copilot plan with an AI credit limit

## Install

```bash
opencode plugin add github:ZCK12/opencode-copilot-usage#main
```

Restart OpenCode Desktop, then enable **Copilot Usage** in **Settings > Extensions > Plugins**. It asks for the `process` permission so it can run `gh`.

## Notes

- Usage refreshes every 5 minutes, or on demand with **Copilot: Refresh usage** in the command palette.
- It relies on an undocumented GitHub endpoint and OpenCode's experimental desktop plugin API, so updates to either may break it.
- Only tested on Linux so far.

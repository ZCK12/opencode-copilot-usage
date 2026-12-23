# opencode-copilot-usage

Shows your GitHub Copilot AI credit usage in the OpenCode Desktop title bar. Click it for the exact numbers and reset date.

![Copilot usage in the title bar, with the details popover open](screenshot.png)

## Requirements

- OpenCode Desktop 2.6.7 or later
- [GitHub CLI](https://cli.github.com), logged in (`gh auth login`) to the account with your Copilot licence
- A Copilot plan with an AI credit limit

## Install

**1. Add the plugin** using any one of these:

- **Ask OpenCode.** Paste this into a session:

  ```text
  Install the OpenCode plugin github:ZCK12/opencode-copilot-usage#main globally by running
  `opencode plugin add github:ZCK12/opencode-copilot-usage#main`. If the opencode CLI isn't
  available, add it to the "plugins" array in my global opencode.json and keep my other settings.
  Then check that `gh` is installed and logged in.
  ```

- **Use the CLI:**

  ```bash
  opencode plugin add github:ZCK12/opencode-copilot-usage#main
  ```

- **Edit the config.** Add this to `~/.config/opencode/opencode.json`:

  ```json
  "plugins": ["github:ZCK12/opencode-copilot-usage#main"]
  ```

**2. Restart OpenCode Desktop.**

**3. Enable it** in **Settings > Extensions > Plugins > Copilot Usage**. It asks for the `process` permission so it can run `gh`.

## Notes

- Usage refreshes every 5 minutes, or on demand with **Copilot: Refresh usage** in the command palette.
- It relies on an undocumented GitHub endpoint and OpenCode's experimental desktop plugin API, so updates to either may break it.
- Only tested on Linux so far.

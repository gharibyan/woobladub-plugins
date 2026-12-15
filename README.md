# WooblaDub plugins

The WooblaDub plugin removes background music from a video while keeping
dialogue and sound effects, isolates voices, removes dialogue, keeps only the
effects, or lowers the music by 12 dB. It connects Claude Code and Codex to
the WooblaDub MCP server at `https://mcp.woobladub.com/mcp` and returns the
processed video with separate dialogue, music and effects stems.

## Install in Claude Code

```bash
claude plugin marketplace add gharibyan/woobladub-plugins
claude plugin install woobladub@woobladub
```

Then run `/mcp`, select `woobladub` and sign in with your WooblaDub account.

The plugin is in [`plugins/woobladub`](plugins/woobladub). Its README lists
what it contains, what it runs and what it sends.

Website: https://woobladub.com · Privacy: https://woobladub.com/privacy/ ·
Support: https://woobladub.com/contact/

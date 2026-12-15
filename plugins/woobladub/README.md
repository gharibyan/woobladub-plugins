# WooblaDub plugin

Remove background music from a video while keeping dialogue and sound
effects, isolate the voices, remove the dialogue, keep only the effects, or
lower the music by 12 dB. You get the processed video and separate dialogue,
music and effects stems. Works in Claude Code and Codex.

## Install in Claude Code

```bash
claude plugin marketplace add gharibyan/woobladub-plugins
claude plugin install woobladub@woobladub
```

Then run `/mcp`, select `woobladub` and sign in with your WooblaDub account.
Processing needs a WooblaDub account with prepaid credit. Create one at
https://woobladub.com.

## Use

Ask for what you want and point at a local video file or a public HTTPS link
to the video file:

- "Remove the background music from ~/Videos/interview.mp4 and keep the sound effects."
- "Isolate the voices in this video: https://example.com/clip.mp4"
- "Remove the dialogue from trailer.mov and keep music and effects."
- "How much WooblaDub credit do I have?"

Every job is quoted first. Nothing starts and no credit is spent until you
agree to the quoted price. Prices are on https://woobladub.com/pricing/.
Sources can be up to 2 GiB and two hours long. Download links last 24 hours;
asking for the job again refreshes them.

## What the plugin contains and sends

- `.mcp.json` connects to the WooblaDub MCP server at
  `https://mcp.woobladub.com/mcp`. Sign-in uses OAuth; the plugin holds no
  credentials. The server's tools are `prepare_video_upload`, `remove_music`,
  `get_music_removal` and `check_balance`.
- `skills/remove-music/SKILL.md` tells the agent which preset matches a request
  and to show the quote before starting a job.
- `skills/remove-music/scripts/upload-video.mjs` is a dependency-free Node.js
  script. With `--inspect` it reads a video file's name, type and size. With
  `--upload` it streams that one file to the private upload URL the server
  returned, which must be on `storage.googleapis.com` or `api.woobladub.com`.
  It reads no other files and sends nothing anywhere else.

Uploaded and processed media is stored in your WooblaDub account and deleted
automatically 30 days after it is written. See the privacy policy at
https://woobladub.com/privacy/ and the terms at https://woobladub.com/terms/.

## Limits

The plugin applies five fixed presets to existing video. It does not remove a
single named speaker, set custom stem levels, dub or translate speech, clone
voices, or generate video.

## Support

https://woobladub.com/contact/

## Licence

MIT. See `LICENSE`. The WooblaDub service itself is governed by its terms.

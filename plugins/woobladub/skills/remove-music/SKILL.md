---
name: remove-music
description: Remove background music, isolate voices, remove dialogue from video, or choose a preset audio mix with WooblaDub. Accept local video paths, supported ChatGPT attachments and public HTTPS video links.
---

Use `remove_music` for all five presets; the tool name also covers voice
isolation, dialogue removal and preset audio remixing:

| User request | `keep` |
| --- | --- |
| Remove background music, preserve voices and effects | `dialogue_and_effects` |
| Isolate voices or keep speech only | `dialogue` |
| Remove dialogue, keep music and effects | `music_and_effects` |
| Lower music while keeping voices and effects | `music_lowered` |
| Keep sound effects only | `effects` |

`music_lowered` lowers music by 12 dB. Default to `dialogue_and_effects`
for music removal. Clarify an unspecified remix request before quoting.
Custom stem gains, remixing a delivered job, individual speaker removal,
voice cloning and dubbing are not exposed by these tools. Explain these
limits without inventing tools or silently substituting a preset.

For an actual ChatGPT attachment with host-provided `download_url` and
`file_id`, pass the file as `video` to `remove_music`. Do not invent those
values or put a local path in `download_url` or `source_url`.

For a video available as a local path, upload its bytes to the user's
WooblaDub account before requesting the quote. A public hosting link is not
needed when the local executor can read the file:

1. Use the supplied path, or resolve the user's selected video. Run the
   bundled `scripts/upload-video.mjs --inspect <absolute-file-path>` with
   Node.js to obtain its filename, MIME type and exact size. The script is
   relative to this skill's directory; in Claude Code its absolute path is
   `${CLAUDE_PLUGIN_ROOT}/skills/remove-music/scripts/upload-video.mjs`.
   Keep paths quoted as arguments.
2. Call `prepare_video_upload` with those fields. It returns
   `structuredContent.upload`, including a temporary private upload URL and
   required headers. This step does not start processing or charge credit.
3. Run `scripts/upload-video.mjs --upload <absolute-file-path>` with Node.js,
   passing the returned upload object as JSON on standard input. It streams
   the file to WooblaDub storage, preserves every upload header and prints
   the completed `upload_id`. Treat the signed URL as a private capability;
   do not echo it into chat or share it with another hosting service.
4. Only after the upload succeeds, call `remove_music` with that `upload_id`,
   the requested `keep` option and no `quote_token`. Omit `source_url` and
   `video`. If the upload failed, report the failure and do not request a
   quote for it. A new upload needs a new quote.

For a public HTTPS link serving the video itself, call `remove_music` with
`source_url`. Do not submit a watch-page URL or a localhost address.

Show the returned quote. Start only after the user agrees to that price,
using the same source, `keep`, `run_id` if supplied, and returned `quote_token`.
Follow the job with `get_music_removal`. Do not claim a completed result until
the server reports delivery. A repeated start uses the same arguments; a new
run needs its own quote with a new `run_id`.

If `prepare_video_upload` is absent, the server needs the upload update;
do not pretend a skill or ZIP alone installed the new server tool. If local
execution is unavailable, ask the user to attach the video in a host that
provides file inputs or supply an accessible HTTPS video link. State the
specific unavailable capability instead of saying all attachments need
public hosting.

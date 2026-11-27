<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- All shown/spoken words live in `src/lib/languages.ts`; fixed spoken prompts are pre-recorded MP3s in `public/audio/<lang>/` — after changing a prompt's text, re-run `bun run scripts/generate-prompts.ts --force` so audio matches text (instant playback on slow networks).
- Voice pipeline: browser MediaRecorder -> server fn transcription; answers and live speech via AI Gateway server fns in `src/lib/voice.functions.ts` (SDK calls only in `voice.server.ts`). Keeps keys server-side and works on browsers without built-in speech recognition.
- One shared audio element (`src/lib/audio-player.ts`) unlocked on first tap, so phone browsers allow later async playback.
- All spoken audio uses `speechPayload` in `src/lib/speech-style.ts`; on a rejected request, callers retry with the next (simpler) instruction because the voice model's safety filter has false positives.
- Health answers carry an `urgency` level (none / see_doctor / emergency) parsed in `src/lib/health-answer.ts`; only `emergency` shows the 112/108 call buttons.
- Multi-turn symptom intake, summary confirmation, and final evidence-based guidance are structured in `src/lib/consultation.ts` and executed via server fns in `src/lib/voice.functions.ts`, enforcing strict medicine safety, medical honesty fallbacks, and immediate emergency interruption.

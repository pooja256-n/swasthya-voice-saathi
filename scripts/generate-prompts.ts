// Pre-records the fixed spoken prompts so they play instantly, even on slow networks.
// Run from the project root: bun run scripts/generate-prompts.ts
import { generateSpeech, RateLimitError, RequestRejectedError } from "@lovable.dev/ai-gateway";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import {
  LANGUAGES,
  LANG_ORDER,
  SPOKEN_PROMPT_KEYS,
  WELCOME_TOUR_KEYS,
  WELCOME_TOUR_PROMPTS,
} from "../src/lib/languages";
import { SPEECH_ATTEMPTS, speechPayload } from "../src/lib/speech-style";

const jobs: { lang: string; key: string; text: string; style: string }[] = WELCOME_TOUR_KEYS.map(
  (key) => ({
    lang: "en",
    key,
    text: WELCOME_TOUR_PROMPTS[key],
    style: LANGUAGES.en.speechLanguage,
  }),
);
for (const lang of LANG_ORDER) {
  for (const key of SPOKEN_PROMPT_KEYS) {
    jobs.push({ lang, key, text: LANGUAGES[lang][key], style: LANGUAGES[lang].speechLanguage });
  }
}

const force = process.argv.includes("--force");
// Optional: --lang=ta,en to only (re)record some languages.
const langArg = process.argv.find((a) => a.startsWith("--lang="));
const onlyLangs = langArg ? new Set(langArg.slice(7).split(",")) : null;

async function run(job: (typeof jobs)[number]) {
  const dir = `public/audio/${job.lang}`;
  const out = `${dir}/${job.key}.mp3`;
  if (onlyLangs && !onlyLangs.has(job.lang)) return;
  if (!force && existsSync(out)) return;
  mkdirSync(dir, { recursive: true });
  let audio;
  let rejected = 0;
  for (;;) {
    try {
      audio = await generateSpeech(speechPayload(job.text, job.style, rejected));
      break;
    } catch (error) {
      // The voice model's safety filter sometimes rejects a wording by mistake; try the next one.
      if (error instanceof RequestRejectedError && ++rejected < SPEECH_ATTEMPTS * 2) continue;
      if (!(error instanceof RateLimitError)) throw error;
      const waitMs = error.retryAfter ?? 30000;
      console.log(`rate limited, waiting ${Math.round(waitMs / 1000)}s`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  const wav = Buffer.from(await (await audio.blob()).arrayBuffer());
  const tmp = `/tmp/prompt-${job.lang}-${job.key}.wav`;
  writeFileSync(tmp, wav);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-b:a", "48k", out]);
  console.log("wrote", out);
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: 2 }, async () => {
    while (queue.length) {
      const job = queue.shift();
      if (job) await run(job);
    }
  }),
);

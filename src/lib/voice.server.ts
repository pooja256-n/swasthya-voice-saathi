import {
  GatewayError,
  generateResponse,
  generateSpeech,
  transcribeAudio,
} from "@lovable.dev/ai-gateway";
import { LANGUAGES, type LangCode } from "./languages";
import { speechPayload } from "./speech-style";

export type ServiceErrorKind = "network" | "busy" | "unknown";

export function toServiceError(error: unknown): ServiceErrorKind {
  if (error instanceof GatewayError) {
    console.error("AI Gateway error", error.code, error.httpStatus, error.ids);
    if (error.code === "rate_limited") return "busy";
    if (error.code === "network_error" || error.code === "timeout") return "network";
    return "unknown";
  }
  console.error(error);
  return "unknown";
}

export async function transcribe(audio: Blob, filename: string, lang: LangCode) {
  const strings = LANGUAGES[lang];
  const file = new File([audio], filename, { type: audio.type });
  const result = await transcribeAudio({
    model: "openai/gpt-transcribe",
    file,
    language: lang,
    prompt: `${strings.accentHint} They are asking a simple health question, for example about headache, fever, cough, stomach pain, sugar, BP, pregnancy or body pain. Write exactly what is said in ${strings.englishName} script; keep English words as spoken.`,
  });
  const text = typeof result === "string" ? result : result.text;
  return text.trim();
}

const SYSTEM_PROMPT = (lang: LangCode) => {
  const s = LANGUAGES[lang];
  return `You are "Swasthya Voice", a kind health information helper for people in rural India: elderly people, farmers and women, many of whom cannot read well. Your reply will be read aloud.

The user selected ${s.englishName}. The question was captured by speech recognition, so it may contain misheard words, regional ${s.englishName} accent spellings, or a mix of ${s.englishName} and English. Understand the full meaning.

Rules:
- Reply ONLY in ${s.englishName}, written in ${s.englishName} script. Common English words people use daily (like BP, sugar, doctor, tablet) are fine.
- Use very simple, everyday village words. No medical jargon.
- Keep it short: 2 or 3 short sentences, under 45 words. Mention only the 2 or 3 most important danger signs, not a long list.
- Write numbers with normal digits (0-9), for example 108, never native-script numerals.
- Give safe home-care tips (rest, water, clean food, hygiene) and say when to see a doctor.
- NEVER diagnose a disease. NEVER name a medicine, tablet brand or dose. Never tell anyone to stop a medicine.
- Danger signs need urgent help: chest pain, trouble breathing, fainting or unconscious, fits, one side of body weak or face drooping, heavy bleeding, bleeding or severe pain in pregnancy, snake or dog bite, poisoning or pesticide swallowed, very high fever with stiff neck, high fever in a baby, severe dehydration, thoughts of self-harm. For these set urgent=true and clearly tell them to go to the nearest hospital or call 108 ambulance immediately.
- If the text is gibberish or you truly cannot tell what they asked, set status="unclear" and leave answer empty.
- If it is not about health or the body, set status="not_health" and politely say in ${s.englishName} that you can only help with health questions.
- Otherwise status="ok".`;
};

export interface HealthAnswer {
  status: "ok" | "unclear" | "not_health";
  answer: string;
  urgent: boolean;
}

export async function answerQuestion(question: string, lang: LangCode): Promise<HealthAnswer> {
  const response = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: SYSTEM_PROMPT(lang),
    input: [{ role: "user", content: `Health question (speech-recognised): ${question}` }],
    reasoning: { effort: "low" },
    text: {
      format: {
        type: "json_schema",
        name: "health_answer",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            status: { type: "string", enum: ["ok", "unclear", "not_health"] },
            answer: { type: "string" },
            urgent: { type: "boolean" },
          },
          required: ["status", "answer", "urgent"],
        },
      },
    },
  });

  let raw = "";
  for (const item of response.output ?? []) {
    if (item.type === "message") {
      for (const part of item.content) {
        if (part.type === "output_text") raw += part.text;
      }
    }
  }
  const parsed = JSON.parse(raw) as Partial<HealthAnswer>;
  const status =
    parsed.status === "unclear" || parsed.status === "not_health" ? parsed.status : "ok";
  return {
    status,
    answer: typeof parsed.answer === "string" ? parsed.answer.trim() : "",
    urgent: parsed.urgent === true,
  };
}

export async function synthesize(text: string, lang: LangCode) {
  const audio = await generateSpeech(speechPayload(text, LANGUAGES[lang].englishName));
  const blob = await audio.blob();
  const base64 = Buffer.from(await blob.arrayBuffer()).toString("base64");
  return { base64, mime: audio.contentType || "audio/wav" };
}

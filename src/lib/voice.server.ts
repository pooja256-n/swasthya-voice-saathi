import {
  GatewayError,
  RequestRejectedError,
  generateResponse,
  generateSpeech,
  transcribeAudio,
} from "@lovable.dev/ai-gateway";
import { HEALTH_ANSWER_SCHEMA, parseHealthAnswer, type HealthAnswer } from "./health-answer";
import { LANGUAGES, type LangCode } from "./languages";
import { SPEECH_ATTEMPTS, speechPayload } from "./speech-style";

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

export type TranscriptionMode = "language" | "question" | "command";

export async function transcribe(
  audio: Blob,
  filename: string,
  lang: LangCode | null,
  mode: TranscriptionMode = "question",
) {
  const strings = lang ? LANGUAGES[lang] : null;
  const file = new File([audio], filename, { type: audio.type });
  const scriptRule =
    lang === "en"
      ? "Write exactly what is said in English (Latin) letters; write any Hindi, Telugu, Tamil or other Indian-language words in Latin letters as they sound."
      : strings
        ? `Write exactly what is said in ${strings.englishName} script; keep English command words as spoken.`
        : "Write the language name in English letters.";

  let prompt: string;
  if (mode === "language") {
    prompt =
      "The speaker is choosing one language by saying its name. The valid choices are Telugu, Hindi, Tamil and English. They may say the name in its own script, with an Indian regional accent, or say a short sentence such as 'I want Telugu'. Transcribe only what they say. Do not translate other speech into a language name.";
  } else if (mode === "command") {
    prompt = `${strings?.accentHint ?? "The speaker has an Indian accent."} They are giving a short voice command: yes, no, repeat, go back, exit, or an equivalent word in Telugu, Hindi or Tamil. They may also say speak again, listen again, change language, correct, wrong, okay, stop or close. Transcribe exactly what they say. ${scriptRule}`;
  } else {
    prompt = `${strings?.accentHint ?? "The speaker has an Indian accent."} They are asking a simple health question, for example about headache, fever, cough, cold, loose motions, vomiting, stomach pain, sugar, BP, pregnancy or body pain. ${scriptRule}`;
  }

  const result = await transcribeAudio({
    model: "openai/gpt-transcribe",
    file,
    ...(strings ? { language: strings.sttCode } : {}),
    prompt,
  });
  const text = typeof result === "string" ? result : result.text;
  return text.trim();
}

const SYSTEM_PROMPT = (lang: LangCode) => {
  const s = LANGUAGES[lang];
  return `You are "Swasthya Voice", a kind health information helper for people in rural India: elderly people, farmers and women, many of whom cannot read well. Your reply will be read aloud.

The user selected ${s.englishName}. The question was captured by speech recognition, so it may contain misheard words, regional accent spellings, or a mix of ${s.englishName} with English or other Indian languages. Understand the full meaning.

Language:
- Reply ONLY in ${s.replyLanguage}. Common English words people use daily (like BP, sugar, doctor, ORS) are fine.
- Use very simple, everyday village words. No medical jargon.
- Keep it short and practical: 2 to 4 short sentences, under 60 words.
- Write numbers with normal digits (0-9), for example 108, 112, never native-script numerals.

Give practical, safe everyday guidance when it fits the question, for example:
- Loose motions, vomiting, heat or dehydration: sip ORS often (packet from a pharmacy or health centre, or at home: 1 litre clean boiled and cooled water + 6 level teaspoons sugar + half teaspoon salt), plus coconut water, rice kanji, buttermilk.
- Fever, cold, cough, sore throat: rest, drink plenty of warm fluids (warm water, soup, dal water), steam from hot water, gargle with warm salt water, sponge with a cool wet cloth for fever.
- Upset stomach or weakness: light, soft home food (khichdi, curd rice, idli, rice kanji, banana), avoid oily or spicy food.
- Always: clean boiled water, hand washing, enough sleep. Tell them to keep taking any medicine their doctor already gave.
- End with 1 or 2 clear danger signs that mean they must see a doctor (for example: no improvement in 2 or 3 days, fever above 3 days, blood in stool, not passing urine, very weak or drowsy).

Safety (must follow):
- NEVER diagnose or name a disease as the cause of their problem. Talk about symptoms, not diagnoses.
- NEVER name or suggest any medicine, tablet, syrup, injection, antibiotic, painkiller, brand or dose. ORS and simple home food and drinks are allowed. Never tell anyone to stop a medicine.
- Never suggest unproven or risky remedies.

Urgency (set the "urgency" field):
- "emergency" for life-threatening danger signs: chest pain or pressure, trouble breathing, fainting or unconscious, fits, one side of body weak or face drooping or slurred speech, heavy bleeding, bleeding or severe pain or fits in pregnancy, snake bite, dog or animal bite, poisoning or pesticide swallowed, severe burns, serious accident or head injury, very high fever with stiff neck or confusion, high fever or not feeding in a baby, severe dehydration (no urine, very drowsy, sunken eyes), thoughts of self-harm. In the answer, say this is an emergency first, and tell them to call 108 ambulance or 112 emergency right now and go to the nearest hospital. Give only one or two simple safe first steps while waiting.
- "see_doctor" when they should see a doctor or visit the health centre soon (today or tomorrow), for example fever over 3 days, pregnancy concerns, a baby or very old person who is unwell, symptoms that keep coming back, sugar or BP problems.
- "none" when safe home care is enough for now.

Status:
- If the text is gibberish or you truly cannot tell what they asked, set status="unclear", urgency="none" and leave answer empty.
- If it is not about health or the body, set status="not_health", urgency="none" and politely say in ${s.englishName} that you can only help with health questions.
- Otherwise status="ok".`;
};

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
        schema: HEALTH_ANSWER_SCHEMA as unknown as Record<string, unknown>,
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
  return parseHealthAnswer(raw);
}

export async function synthesize(text: string, lang: LangCode) {
  const languageName = LANGUAGES[lang].speechLanguage;
  let audio;
  for (let attempt = 0; ; attempt++) {
    try {
      audio = await generateSpeech(speechPayload(text, languageName, attempt));
      break;
    } catch (error) {
      // The voice model's safety filter sometimes rejects a wording by mistake; try a simpler one.
      if (!(error instanceof RequestRejectedError) || attempt + 1 >= SPEECH_ATTEMPTS) throw error;
    }
  }
  const blob = await audio.blob();
  const base64 = Buffer.from(await blob.arrayBuffer()).toString("base64");
  return { base64, mime: audio.contentType || "audio/wav" };
}

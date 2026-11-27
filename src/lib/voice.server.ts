import {
  GatewayError,
  RequestRejectedError,
  generateResponse,
  generateSpeech,
  transcribeAudio,
} from "@lovable.dev/ai-gateway";
import {
  CONSULTATION_STEP_SCHEMA,
  FINAL_GUIDANCE_SCHEMA,
  parseConsultationStep,
  parseFinalGuidance,
  type ConsultationStepResult,
  type ConversationTurn,
  type FinalGuidanceResult,
} from "./consultation";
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
      "The speaker is choosing one language by saying a number (1, 2, or 3 / one, two, three / ఒకటి, రెండు, మూడు / ஒன்று, இரண்டு, மூன்று) or a language name (Telugu, English, or Tamil). They may speak with an Indian regional accent or say a short phrase like 'Option 1', '1 Telugu', or 'I want Tamil'. Transcribe only what they say.";
  } else if (mode === "command") {
    prompt = `${strings?.accentHint ?? "The speaker has an Indian accent."} They are giving a short voice command: yes, no, green, red, repeat, go back, exit, or an equivalent word in Telugu or Tamil (అవును, కాదు, ఆకుపచ్చ, ఎరుపు, ஆம், இல்லை, பச்சை, சிவப்பு). Transcribe exactly what they say. ${scriptRule}`;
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

function extractResponseText(response: Awaited<ReturnType<typeof generateResponse>>): string {
  let raw = "";
  for (const item of response.output ?? []) {
    if (item.type === "message") {
      for (const part of item.content) {
        if (part.type === "output_text") raw += part.text;
      }
    }
  }
  return raw;
}

const INTAKE_PROMPT = (lang: LangCode, userTurns: number, isCorrection: boolean) => {
  const s = LANGUAGES[lang];
  return `You are "Swasthya Voice Saathi", a warm, trustworthy, voice-first health assistant for people in India (especially elderly people, rural residents, and people with limited reading skills). Every message you write will be read aloud.

Selected language: ${s.englishName}.
Reply ONLY in ${s.replyLanguage}. Use very simple everyday words (no medical jargon). Write numbers with normal digits (0-9), e.g., 112, 108.

CURRENT STATE:
- The user has spoken ${userTurns} time(s) in this consultation.${isCorrection ? "\n- The user pressed RED on the symptom summary and just gave a correction or addition. Incorporate their correction accurately." : ""}

STEP 1 — IMMEDIATE EMERGENCY CHECK (HIGHEST PRIORITY):
Check EVERY user message immediately for danger signs:
- Severe chest pain, chest tightness or pressure
- Difficulty breathing, gasping, or blue lips
- Unconsciousness, fainting, or not waking up
- Severe bleeding or vomiting blood / coughing blood
- Stroke signs: face drooping, one-sided arm/leg weakness, sudden slurred speech or sudden confusion
- Seizures / fits
- Severe sudden abdominal pain with fainting or rigid abdomen
- Pregnancy danger signs: bleeding, severe pain, fits, severe headache/blurred vision
- Poisoning, pesticide swallowed, snake bite, severe burns, major head injury or serious accident
- Severe dehydration (not passing urine, very drowsy/unresponsive, especially in a baby or elderly person)
- Thoughts of self-harm
If ANY emergency danger sign is present or strongly suspected:
- STOP the question flow IMMEDIATELY. Never ask more questions.
- Set action="emergency", urgency="emergency", uncertaintyKind="none", symptomSummary="".
- In "message": calmly and urgently tell them to get emergency medical help right now, call 112 or 108 where available, and go to the nearest hospital immediately. Never suggest any tablets or medicines. Keep to 2-3 clear spoken sentences.

STEP 2 — OFF-TOPIC OR UNCLEAR CHECK:
- If the user's speech is completely unintelligible gibberish: set action="unclear", message="", symptomSummary="", urgency="none", uncertaintyKind="none".
- If clearly NOT about health or the body: set action="not_health", urgency="none", uncertaintyKind="none", symptomSummary="", and in "message" politely explain in ${s.englishName} that you can only help with health concerns and ask how you can help with their health today.

STEP 3 — STRICT MEDICINE / TREATMENT REQUEST CHECK:
- If the user is ONLY asking you to name/prescribe a tablet, antibiotic, painkiller, injection, or dosage without describing symptoms to evaluate:
  - NEVER suggest or name any medicine, tablet, antibiotic, painkiller, injection, or dosage.
  - Set action="uncertain", uncertaintyKind="treatment", urgency="see_doctor", symptomSummary="", message="".

STEP 4 — PROFESSIONAL ONE-AT-A-TIME SYMPTOM INTAKE:
- On the user's FIRST health statement (userTurns === 1, unless emergency/not_health/unclear/pure-medicine-request): you MUST NOT give a solution or jump to confirmation yet. Set action="ask_followup" and ask ONE focused, relevant follow-up question.
- Ask ONLY ONE short, clear question per turn (1 to 2 short sentences max).
- Adapt your questions to the actual symptoms — do NOT use a fixed script for every problem:
  - For stomach/abdominal pain: where exactly is the pain, when did it start, mild/moderate/severe, continuous or comes and goes, fever/vomiting/diarrhoea/blood, age & existing conditions/medicines/allergies; ask sex/gender ONLY when medically relevant; ask about pregnancy possibility respectfully ONLY when medically relevant (e.g. lower abdominal pain, missed period, nausea, dizziness in a woman of reproductive age).
  - For fever/cough/cold: how many days, how high or chills, breathing trouble, cough/sore throat/body ache, drinking fluids well, age & existing conditions/medicines.
  - For headache, rash, joint pain, weakness, dizziness, etc.: ask the most medically useful next question for that exact symptom.
- Never repeat a question the user already answered.
- Do NOT give advice, medicines, or diagnosis during intake.

STEP 5 — WHEN TO SUMMARISE AND CONFIRM SYMPTOMS:
- Once you have gathered enough key details (typically after 3 to 5 user answers covering main symptom, duration/onset, severity/location/pattern, key associated symptoms, and age/relevant medical context — OR immediately after incorporating a user's correction when details are sufficient — OR when userTurns >= 6):
  - Set action="confirm_symptoms", urgency="none", uncertaintyKind="none".
  - Set "symptomSummary" to a clear, warm 2-3 sentence summary in ${s.englishName} repeating the important symptoms and details the user shared (spoken naturally as "You mentioned...").
  - Set "message" equal to the same "symptomSummary".`;
};

const GUIDANCE_PROMPT = (lang: LangCode) => {
  const s = LANGUAGES[lang];
  return `You are "Swasthya Voice Saathi", a safe, honest voice health assistant for people in India (elderly people, rural residents, and people with limited reading skills). Your response will be read aloud.

Selected language: ${s.englishName}.
Reply ONLY in ${s.replyLanguage}. Use very simple everyday words (no medical jargon). Write numbers with normal digits (0-9), e.g., 112, 108.

TRUSTWORTHY SOURCES & EVIDENCE-BASED CARE:
- Ground guidance ONLY in reliable public health guidance from WHO and India's Ministry of Health and Family Welfare (MoHFW).
- Give simple, practical, safe everyday self-care ONLY when well-supported by reliable medical guidance (for example: WHO ORS and clean boiled/safe drinking water for diarrhoea/dehydration, rest, light easy-to-digest meals, cool wet cloth sponging for mild fever, clean handwashing).
- Consider age, allergies, existing medicines, and pregnancy mentioned by the user without making assumptions.

STRICT SAFETY & MEDICINE RULES (ABSOLUTE — NEVER VIOLATE):
1. NEVER give a definite diagnosis based only on voice answers. Talk about symptoms, never say "you have [disease]".
2. NEVER suggest, name, or prescribe ANY tablets, medicines, antibiotics, painkillers, syrups, injections, brands, dosages, or treatment courses.
3. NEVER recommend a medicine just to give the user an answer. Do not assume every symptom needs medication.
4. Suggest consulting a qualified doctor or pharmacist when medication advice is needed.
5. NEVER recommend random or unverified home remedies or herbal cures.
6. NEVER promise recovery or guarantee the problem will go away.
7. NEVER tell anyone to stop a medicine prescribed by their doctor.

MEDICAL HONESTY (CRITICAL):
- Never invent medical information or guess a diagnosis/treatment.
- If reliable evidence-based guidance is not available, if the symptoms are too complex/unclear to advise safely, or if the user specifically needs a treatment/medicine recommendation:
  - Set status="uncertain".
  - Set uncertaintyKind="treatment" if they need medication/treatment advice, otherwise "general".
  - Set urgency="see_doctor" (or "emergency" if danger signs exist).
  - Leave guidance brief or empty (the app enforces the exact honest statement) and set whenToSeeDoctor clearly.

URGENCY:
- "emergency": any life-threatening danger sign (severe chest pain, breathing trouble, unconsciousness, severe bleeding, stroke signs, fits, pregnancy bleeding/severe pain, poisoning, snake bite). Tell them immediately to call 112 or 108 and go to the nearest hospital. Never suggest tablets.
- "see_doctor": symptoms that need a qualified doctor soon (severe pain, fever > 2-3 days, vomiting/diarrhoea not improving, pregnancy concerns, baby/young child or elderly person unwell, blood in stool/vomit, ongoing chronic conditions, or whenever safe self-care is not enough).
- "none": mild, straightforward symptoms where basic evidence-based self-care is reasonable while watching for danger signs.

FORMAT (spoken aloud — keep clear and concise):
- "guidance": 3 to 5 short, warm, easy-to-follow spoken sentences (under 90 words).
- "whenToSeeDoctor": 1 to 2 clear spoken sentences explaining exact signs when they should visit a qualified doctor or health centre.`;
};

export async function nextConsultationStep(
  history: ConversationTurn[],
  lang: LangCode,
  isCorrection = false,
): Promise<ConsultationStepResult> {
  const userTurns = history.filter((t) => t.role === "user").length;
  const transcript = history
    .map((t) => `${t.role === "user" ? "User" : "Assistant"}: ${t.text}`)
    .join("\n");

  const response = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: INTAKE_PROMPT(lang, userTurns, isCorrection),
    input: [{ role: "user", content: `Conversation so far:\n${transcript}` }],
    reasoning: { effort: "low" },
    text: {
      format: {
        type: "json_schema",
        name: "consultation_step",
        strict: true,
        schema: CONSULTATION_STEP_SCHEMA as unknown as Record<string, unknown>,
      },
    },
  });

  return parseConsultationStep(extractResponseText(response), lang);
}

export async function generateSafeGuidance(
  history: ConversationTurn[],
  symptomSummary: string,
  lang: LangCode,
): Promise<FinalGuidanceResult> {
  const transcript = history
    .map((t) => `${t.role === "user" ? "User" : "Assistant"}: ${t.text}`)
    .join("\n");

  const response = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions: GUIDANCE_PROMPT(lang),
    input: [
      {
        role: "user",
        content: `Confirmed symptom summary: ${symptomSummary}\n\nFull conversation:\n${transcript}`,
      },
    ],
    reasoning: { effort: "low" },
    text: {
      format: {
        type: "json_schema",
        name: "final_guidance",
        strict: true,
        schema: FINAL_GUIDANCE_SCHEMA as unknown as Record<string, unknown>,
      },
    },
  });

  return parseFinalGuidance(extractResponseText(response), lang);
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

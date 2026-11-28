import { commandForSpeech } from "./voice-commands";
import { LANGUAGES, type LangCode } from "./languages";
import type { ConsultationStepResult, ConversationTurn } from "./consultation";

export const SYMPTOM_KEYS = ["fever", "cough", "headache", "stomachPain"] as const;
export type SymptomKey = typeof SYMPTOM_KEYS[number];

export function symptomForSpeech(text: string): SymptomKey | null {
  const lower = text.toLowerCase();
  return SYMPTOM_KEYS.find((key) => Object.values(LANGUAGES).some((t) => lower.includes(t[key].toLowerCase()))
    || (key === "stomachPain" && /stomach ache|stomachache|abdominal pain/.test(lower))) ?? null;
}

// Only explicit danger phrases, with negated statements excluded. This is not a diagnostic engine.
export function hasExplicitEmergency(text: string): boolean {
  const clauses = text.toLowerCase().split(/[.!?;,]|\bbut\b|\band\b/u);
  return clauses.some((clause) => {
    if (/\b(no|not|without|denies|don't|do not)\b|లేదు|కాదు|இல்லை|नहीं/u.test(clause)) return false;
    return /severe chest pain|can(?:not|'t) breathe|difficulty breathing|trouble breathing|unconscious|severe bleeding|face droop|arm weakness|slurred speech|తీవ్రమైన ఛాతీ నొప్పి|శ్వాస తీసుకోవడంలో ఇబ్బంది|స్పృహ కోల్పో|கடுமையான நெஞ்சுவலி|மூச்சுத் திணறல்|மயக்கம்|तेज़ सीने का दर्द|साँस की परेशानी|बेहोशी/u.test(clause);
  });
}

/** Bounded safety screening; unknown questions always get an honest doctor referral. */
export function freeConsultationStep(history: ConversationTurn[], lang: LangCode, correction = false): ConsultationStepResult {
  const t = LANGUAGES[lang];
  const last = history.at(-1)?.text ?? "";
  const prompt = history.at(-2)?.text ?? "";
  const base = { symptomSummary: "", urgency: "none" as const, uncertaintyKind: "none" as const };
  const emergency = { ...base, action: "emergency" as const, message: t.emergencyAdvice, urgency: "emergency" as const };
  if (hasExplicitEmergency(last)) return emergency;
  const command = commandForSpeech(last);
  if (!correction && (prompt === t.dangerQuestion || prompt === t.severeQuestion)) {
    if (command !== "yes" && command !== "no") return { ...base, action: "unclear", message: t.unclear };
    if (prompt === t.dangerQuestion) {
      if (command === "yes") return emergency;
      return { ...base, action: "ask_followup", message: t.severeQuestion };
    }
    const symptom = history.find((turn) => turn.role === "user" && symptomForSpeech(turn.text))?.text ?? "";
    return { ...base, action: "confirm_symptoms", message: t.symptomConfirmAsk,
      symptomSummary: `${symptom}. ${command === "yes" ? t.severeSummary : t.noDangerSummary}`,
      urgency: command === "yes" ? "see_doctor" : "none" };
  }
  if (symptomForSpeech(last)) return { ...base, action: "ask_followup", message: t.dangerQuestion };
  return { ...base, action: "uncertain", message: t.uncertainGeneral, urgency: "see_doctor", uncertaintyKind: "general" };
}
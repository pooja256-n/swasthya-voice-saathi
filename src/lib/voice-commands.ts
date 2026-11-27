import type { LangCode, PrimaryLangCode } from "./languages";

export type VoiceCommand = "yes" | "no" | "repeat" | "back" | "exit" | "unknown";
export type VoiceStep = "welcome" | "ask" | "confirm" | "answer" | "goodbye";
export type VoiceNavigation = "stay" | "welcome" | "ask" | "confirm" | "answer" | "goodbye" | "submit";

const LANGUAGE_CHOICES: Record<PrimaryLangCode, string[]> = {
  // Option 1: Telugu
  te: [
    "తెలుగు", "telugu", "telagu", "telegu", "தெலுங்கு", "तेलुगु",
    "option 1", "option one", "number 1", "number one", "first", "one", "1",
    "ఒకటి", "ఒక్కటి", "ஒன்று", "ஒன்னு", "एक",
  ],
  // Option 2: English
  en: [
    "english", "inglish", "इंग्लिश", "ఇంగ్లీష్", "ఇంగ్లిష్", "இங்கிலீஷ்", "இங்கிலிஷ்",
    "option 2", "option two", "number 2", "number two", "second", "two", "2",
    "రెండు", "இரண்டு", "ரெண்டு", "दो",
  ],
  // Option 3: Tamil
  ta: [
    "தமிழ்", "தமிழ", "tamil", "tamizh", "తమిళ్", "తమిళం", "तमिल",
    "option 3", "option three", "number 3", "number three", "third", "three", "3",
    "మూడు", "மூன்று", "மூணு", "तीन",
  ],
};

const COMMAND_WORDS: Record<Exclude<VoiceCommand, "unknown">, string[]> = {
  // Check negation before affirmation: several phrases naturally contain both sounds.
  no: [
    "no", "nope", "wrong", "not correct", "speak again", "say again", "red",
    "नहीं", "नही", "ना", "गलत", "लाल", "फिर से बोल", "फिर से बोलिए",
    "కాదు", "లేదు", "వద్దు", "తప్పు", "ఎరుపు", "మళ్ళీ చెప్ప", "మళ్లీ చెప్ప",
    "இல்லை", "இல்ல", "வேண்டாம்", "தவறு", "சிவப்பு", "மீண்டும் பேச",
  ],
  yes: [
    "yes", "yeah", "correct", "right", "ok", "okay", "sure", "green",
    "हाँ", "हां", "हा", "जी", "सही", "ठीक है", "हरा",
    "అవును", "అవునా", "సరే", "సరియే", "కరెక్ట్", "ఆకుపచ్చ",
    "ஆம்", "ஆமா", "ஆமாம்", "சரி", "சரியா", "பச்சை",
  ],
  repeat: [
    "repeat", "again", "hear again", "listen again", "play again",
    "दोहराओ", "दोहराइए", "फिर से सुनाओ", "फिर से सुनाइए", "फिर से सुन",
    "రిపీట్", "మళ్ళీ వినిపించు", "మళ్లీ వినిపించు", "మళ్ళీ వినాలి", "మళ్లీ వినాలి",
    "மீண்டும் சொல்", "மீண்டும் சொல்லுங்கள்", "மீண்டும் கேட்க", "ரிபீட்",
  ],
  back: [
    "go back", "back", "previous", "change language",
    "वापस", "पीछे", "पिछला", "भाषा बदल",
    "గో బ్యాక్", "వెనక్కి", "వెనుకకు", "భాష మార్చ",
    "பின்னால்", "பின்னே", "திரும்ப", "மொழியை மாற்ற",
  ],
  exit: [
    "exit", "quit", "close", "stop", "finish",
    "बंद", "बाहर", "समाप्त", "ముగించు", "బయటకు",
    "வெளியேறு", "முடி", "நிறுத்து",
  ],
};

function normalize(value: string): string {
  return ` ${value.toLocaleLowerCase().replace(/[\p{P}\p{S}]+/gu, " ").replace(/\s+/g, " ").trim()} `;
}

function containsPhrase(normalized: string, phrase: string): boolean {
  return normalized.includes(normalize(phrase));
}

export function languageForSpeech(text: string): PrimaryLangCode | null {
  const normalized = normalize(text);
  for (const lang of ["te", "en", "ta"] as const) {
    if (LANGUAGE_CHOICES[lang].some((phrase) => containsPhrase(normalized, phrase))) return lang;
  }
  return null;
}

/** Also check if speech names Hindi explicitly when preserving legacy callers. */
export function legacyLanguageForSpeech(text: string): LangCode | null {
  return languageForSpeech(text);
}

export function commandForSpeech(text: string): VoiceCommand {
  const normalized = normalize(text);
  for (const command of ["back", "repeat", "exit", "no", "yes"] as const) {
    if (COMMAND_WORDS[command].some((phrase) => containsPhrase(normalized, phrase))) return command;
  }
  return "unknown";
}

export function navigationForCommand(step: VoiceStep, command: VoiceCommand): VoiceNavigation {
  if (command === "exit") return "goodbye";
  if (command === "repeat" || command === "unknown") return "stay";
  if (command === "back") {
    if (step === "ask") return "welcome";
    if (step === "confirm") return "ask";
    if (step === "answer") return "confirm";
    if (step === "goodbye") return "answer";
    return "welcome";
  }
  if (step === "confirm") {
    if (command === "yes") return "submit";
    if (command === "no") return "ask";
  }
  if (step === "answer") {
    if (command === "yes") return "ask";
    if (command === "no") return "goodbye";
  }
  return "stay";
}

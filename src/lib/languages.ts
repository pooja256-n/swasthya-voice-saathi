// All words the app shows or speaks, per language. Spoken prompts listed in
// SPOKEN_PROMPT_KEYS are pre-recorded into /public/audio by scripts/generate-prompts.ts.

export type LangCode = "te" | "hi" | "ta";

export const WELCOME_EN = "Welcome to Swasthya Voice. Please select your language.";

export interface LanguageStrings {
  name: string;
  englishName: string;
  bcp47: string;
  accentHint: string;
  selected: string;
  askPrompt: string;
  askTitle: string;
  listening: string;
  tapToStop: string;
  processing: string;
  understood: string;
  isCorrect: string;
  yes: string;
  speakAgain: string;
  thinking: string;
  askAnother: string;
  exit: string;
  anotherPrompt: string;
  goodbye: string;
  noise: string;
  unclear: string;
  noSpeech: string;
  micError: string;
  netError: string;
  urgent: string;
  call108: string;
  playAgain: string;
  changeLanguage: string;
  disclaimer: string;
  youAsked: string;
  answerLabel: string;
  startAgain: string;
  tryAgain: string;
  speaking: string;
  stop: string;
}

export const SPOKEN_PROMPT_KEYS = [
  "selected",
  "askPrompt",
  "understood",
  "isCorrect",
  "thinking",
  "anotherPrompt",
  "goodbye",
  "noise",
  "unclear",
  "noSpeech",
  "micError",
  "netError",
] as const satisfies readonly (keyof LanguageStrings)[];

export type SpokenPromptKey = (typeof SPOKEN_PROMPT_KEYS)[number];

export const LANGUAGES: Record<LangCode, LanguageStrings> = {
  te: {
    name: "తెలుగు",
    englishName: "Telugu",
    bcp47: "te-IN",
    accentHint:
      "The speaker talks Telugu with a Telangana or Andhra (Coastal / Rayalaseema) accent and may mix in English words.",
    selected: "మీరు తెలుగు ఎంచుకున్నారు.",
    askPrompt: "మైక్ బటన్ నొక్కి, మీ ఆరోగ్య ప్రశ్న అడగండి.",
    askTitle: "మైక్ నొక్కి మీ ఆరోగ్య ప్రశ్న చెప్పండి",
    listening: "వింటున్నాను...",
    tapToStop: "ఆపడానికి నొక్కండి",
    processing: "అర్థం చేసుకుంటున్నాను...",
    understood: "నేను అర్థం చేసుకున్నది ఇది.",
    isCorrect: "ఇది సరైనదేనా?",
    yes: "అవును",
    speakAgain: "మళ్ళీ చెప్పండి",
    thinking: "దయచేసి కొంచెం ఆగండి. సమాధానం వెతుకుతున్నాను.",
    askAnother: "ఇంకో ప్రశ్న అడగండి",
    exit: "ముగించండి",
    anotherPrompt: "ఇంకో ప్రశ్న అడగాలనుకుంటున్నారా?",
    goodbye: "ధన్యవాదాలు. మీ ఆరోగ్యం జాగ్రత్తగా చూసుకోండి.",
    noise:
      "క్షమించండి, మీ మాట స్పష్టంగా వినిపించడం లేదు. దయచేసి నిశ్శబ్దంగా ఉన్న చోటుకి వెళ్ళి మళ్ళీ ప్రయత్నించండి.",
    unclear: "క్షమించండి, నాకు సరిగ్గా అర్థం కాలేదు. దయచేసి నెమ్మదిగా మళ్ళీ చెప్పండి.",
    noSpeech: "నాకు ఏమీ వినిపించలేదు. దయచేసి మైక్ నొక్కి మళ్ళీ మాట్లాడండి.",
    micError: "మైక్ పని చేయడం లేదు. దయచేసి మైక్ అనుమతి ఇచ్చి మళ్ళీ ప్రయత్నించండి.",
    netError:
      "ఇంటర్నెట్ సమస్య ఉంది. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ ప్రయత్నించండి.",
    urgent: "వెంటనే డాక్టర్‌ను కలవండి",
    call108: "108 కి కాల్ చేయండి",
    playAgain: "మళ్ళీ వినండి",
    changeLanguage: "భాష మార్చండి",
    disclaimer: "ఇది సాధారణ సమాచారం మాత్రమే. డాక్టర్ సలహాకు బదులు కాదు.",
    youAsked: "మీ ప్రశ్న",
    answerLabel: "సమాధానం",
    startAgain: "మళ్ళీ మొదలుపెట్టండి",
    tryAgain: "మళ్ళీ ప్రయత్నించండి",
    speaking: "మాట్లాడుతున్నాను...",
    stop: "ఆపండి",
  },
  hi: {
    name: "हिन्दी",
    englishName: "Hindi",
    bcp47: "hi-IN",
    accentHint:
      "The speaker talks Hindi with a regional Indian accent (for example Bihari, Rajasthani, Haryanvi, Bundeli, Awadhi, Marathi-influenced) and may mix in English words.",
    selected: "आपने हिन्दी चुनी है।",
    askPrompt: "माइक बटन दबाइए और अपना सेहत का सवाल बोलिए।",
    askTitle: "माइक दबाकर अपना सेहत का सवाल बोलिए",
    listening: "सुन रही हूँ...",
    tapToStop: "रोकने के लिए दबाइए",
    processing: "समझ रही हूँ...",
    understood: "मैंने यह समझा।",
    isCorrect: "क्या यह सही है?",
    yes: "हाँ",
    speakAgain: "फिर से बोलिए",
    thinking: "कृपया थोड़ा रुकिए। मैं जवाब ढूंढ रही हूँ।",
    askAnother: "एक और सवाल पूछिए",
    exit: "बंद करें",
    anotherPrompt: "क्या आप एक और सवाल पूछना चाहते हैं?",
    goodbye: "धन्यवाद। अपनी सेहत का ध्यान रखिए।",
    noise:
      "माफ़ कीजिए, मुझे आपकी आवाज़ साफ़ सुनाई नहीं दे रही। कृपया किसी शांत जगह पर जाकर फिर से कोशिश कीजिए।",
    unclear: "माफ़ कीजिए, मुझे ठीक से समझ नहीं आया। कृपया धीरे-धीरे फिर से बोलिए।",
    noSpeech: "मुझे कुछ भी सुनाई नहीं दिया। कृपया माइक दबाइए और फिर से बोलिए।",
    micError: "माइक काम नहीं कर रहा। कृपया माइक की अनुमति दीजिए और फिर से कोशिश कीजिए।",
    netError: "इंटरनेट में समस्या है। कृपया अपना इंटरनेट कनेक्शन देखिए और फिर से कोशिश कीजिए।",
    urgent: "तुरंत डॉक्टर के पास जाइए",
    call108: "108 पर कॉल करें",
    playAgain: "फिर से सुनिए",
    changeLanguage: "भाषा बदलें",
    disclaimer: "यह सिर्फ़ सामान्य जानकारी है। यह डॉक्टर की सलाह की जगह नहीं है।",
    youAsked: "आपका सवाल",
    answerLabel: "जवाब",
    startAgain: "फिर से शुरू करें",
    tryAgain: "फिर से कोशिश करें",
    speaking: "बोल रही हूँ...",
    stop: "रोकें",
  },
  ta: {
    name: "தமிழ்",
    englishName: "Tamil",
    bcp47: "ta-IN",
    accentHint:
      "The speaker talks Tamil with a regional accent (for example Chennai, Kongu / Coimbatore, Madurai, Tirunelveli) and may mix in English words.",
    selected: "நீங்கள் தமிழைத் தேர்ந்தெடுத்துள்ளீர்கள்.",
    askPrompt: "மைக் பொத்தானை அழுத்தி, உங்கள் உடல்நலக் கேள்வியைக் கேளுங்கள்.",
    askTitle: "மைக்கை அழுத்தி உங்கள் உடல்நலக் கேள்வியைச் சொல்லுங்கள்",
    listening: "கேட்கிறேன்...",
    tapToStop: "நிறுத்த அழுத்தவும்",
    processing: "புரிந்துகொள்கிறேன்...",
    understood: "நான் புரிந்துகொண்டது இதுதான்.",
    isCorrect: "இது சரியா?",
    yes: "ஆம்",
    speakAgain: "மீண்டும் சொல்லுங்கள்",
    thinking: "கொஞ்சம் காத்திருங்கள். பதிலைத் தேடுகிறேன்.",
    askAnother: "இன்னொரு கேள்வி கேளுங்கள்",
    exit: "முடிக்கவும்",
    anotherPrompt: "இன்னொரு கேள்வி கேட்க விரும்புகிறீர்களா?",
    goodbye: "நன்றி. உங்கள் உடல்நலத்தைக் கவனித்துக் கொள்ளுங்கள்.",
    noise:
      "மன்னிக்கவும், உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. அமைதியான இடத்திற்குச் சென்று மீண்டும் முயற்சிக்கவும்.",
    unclear: "மன்னிக்கவும், எனக்குச் சரியாகப் புரியவில்லை. மெதுவாக மீண்டும் சொல்லுங்கள்.",
    noSpeech: "எனக்கு எதுவும் கேட்கவில்லை. மைக்கை அழுத்தி மீண்டும் பேசுங்கள்.",
    micError: "மைக் வேலை செய்யவில்லை. மைக் அனுமதியைக் கொடுத்து மீண்டும் முயற்சிக்கவும்.",
    netError:
      "இணைய இணைப்பில் பிரச்சனை உள்ளது. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    urgent: "உடனே மருத்துவரைப் பாருங்கள்",
    call108: "108-ஐ அழைக்கவும்",
    playAgain: "மீண்டும் கேளுங்கள்",
    changeLanguage: "மொழியை மாற்றவும்",
    disclaimer: "இது பொதுவான தகவல் மட்டுமே. மருத்துவரின் ஆலோசனைக்கு மாற்று அல்ல.",
    youAsked: "உங்கள் கேள்வி",
    answerLabel: "பதில்",
    startAgain: "மீண்டும் தொடங்கவும்",
    tryAgain: "மீண்டும் முயற்சிக்கவும்",
    speaking: "பேசுகிறேன்...",
    stop: "நிறுத்து",
  },
};

export const LANG_ORDER: LangCode[] = ["te", "hi", "ta"];

export function isLangCode(value: unknown): value is LangCode {
  return value === "te" || value === "hi" || value === "ta";
}

export function promptAudioUrl(lang: LangCode | "en", key: string): string {
  return `/audio/${lang}/${key}.mp3`;
}

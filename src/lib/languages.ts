// All words the app shows or speaks, per language. Spoken prompts listed in
// SPOKEN_PROMPT_KEYS are pre-recorded into /public/audio by scripts/generate-prompts.ts.

export type LangCode = "te" | "hi" | "ta" | "en";

export const WELCOME_EN = "Welcome to Swasthya Voice. Please select your language.";

export interface LanguageStrings {
  name: string;
  englishName: string;
  /** How the voice should sound when speaking this language. */
  speechLanguage: string;
  /** Language and script the health answer must be written in. */
  replyLanguage: string;
  /** Language code for speech recognition. */
  sttCode: string;
  bcp47: string;
  accentHint: string;
  selected: string;
  languagePrompt: string;
  askPrompt: string;
  askTitle: string;
  listening: string;
  tapToStop: string;
  processing: string;
  understood: string;
  isCorrect: string;
  confirmCommands: string;
  voiceControl: string;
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
  seeDoctor: string;
  call108: string;
  call112: string;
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
  "languagePrompt",
  "askPrompt",
  "understood",
  "isCorrect",
  "confirmCommands",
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
    speechLanguage: "Telugu",
    replyLanguage: "Telugu, written in Telugu script",
    sttCode: "te",
    bcp47: "te-IN",
    accentHint:
      "The speaker talks Telugu with a Telangana or Andhra (Coastal / Rayalaseema) accent and may mix in English words.",
    selected: "మీరు తెలుగు ఎంచుకున్నారు.",
    languagePrompt: "మీ భాష పేరు చెప్పండి: తెలుగు, హిందీ, తమిళ్, లేదా ఇంగ్లీష్.",
    askPrompt: "నేను వింటున్నాను. మీ ఆరోగ్య ప్రశ్న చెప్పండి. మళ్ళీ వినడానికి రిపీట్ అనండి. భాష మార్చడానికి గో బ్యాక్ అనండి.",
    askTitle: "మైక్ నొక్కి మీ ఆరోగ్య ప్రశ్న చెప్పండి",
    listening: "వింటున్నాను...",
    tapToStop: "ఆపడానికి నొక్కండి",
    processing: "అర్థం చేసుకుంటున్నాను...",
    understood: "నేను అర్థం చేసుకున్నది ఇది.",
    isCorrect: "ఇది సరైనదేనా?",
    confirmCommands: "సరైనదైతే యెస్ అనండి. మళ్ళీ చెప్పాలంటే నో అనండి. ప్రశ్న మళ్ళీ వినాలంటే రిపీట్ అనండి. వెనక్కి వెళ్ళాలంటే గో బ్యాక్ అనండి.",
    voiceControl: "యెస్, నో, రిపీట్ లేదా గో బ్యాక్ అనండి. లేదా మైక్ నొక్కండి.",
    yes: "అవును",
    speakAgain: "మళ్ళీ చెప్పండి",
    thinking: "దయచేసి కొంచెం ఆగండి. సమాధానం వెతుకుతున్నాను.",
    askAnother: "ఇంకో ప్రశ్న అడగండి",
    exit: "ముగించండి",
    anotherPrompt: "ఇంకో ప్రశ్న అడగాలంటే యెస్ అనండి. ముగించాలంటే నో అనండి. సమాధానం మళ్ళీ వినాలంటే రిపీట్ అనండి. వెనక్కి వెళ్ళాలంటే గో బ్యాక్ అనండి.",
    goodbye: "ధన్యవాదాలు. మీ ఆరోగ్యం జాగ్రత్తగా చూసుకోండి.",
    noise:
      "క్షమించండి, మీ మాట స్పష్టంగా వినిపించడం లేదు. దయచేసి నిశ్శబ్దంగా ఉన్న చోటుకి వెళ్ళి మళ్ళీ ప్రయత్నించండి.",
    unclear: "క్షమించండి, నాకు సరిగ్గా అర్థం కాలేదు. దయచేసి నెమ్మదిగా మళ్ళీ చెప్పండి.",
    noSpeech: "నాకు ఏమీ వినిపించలేదు. దయచేసి మైక్ నొక్కి మళ్ళీ మాట్లాడండి.",
    micError: "మైక్ పని చేయడం లేదు. దయచేసి మైక్ అనుమతి ఇచ్చి మళ్ళీ ప్రయత్నించండి.",
    netError:
      "ఇంటర్నెట్ సమస్య ఉంది. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ ప్రయత్నించండి.",
    urgent: "వెంటనే డాక్టర్‌ను కలవండి",
    seeDoctor: "ఈరోజే డాక్టర్‌ను కలవండి",
    call108: "108 అంబులెన్స్‌కు కాల్ చేయండి",
    call112: "112 అత్యవసర నంబర్‌కు కాల్ చేయండి",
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
    speechLanguage: "Hindi",
    replyLanguage: "Hindi, written in Devanagari script",
    sttCode: "hi",
    bcp47: "hi-IN",
    accentHint:
      "The speaker talks Hindi with a regional Indian accent (for example Bihari, Rajasthani, Haryanvi, Bundeli, Awadhi, Marathi-influenced) and may mix in English words.",
    selected: "आपने हिन्दी चुनी है।",
    languagePrompt: "अपनी भाषा का नाम बोलिए: तेलुगु, हिन्दी, तमिल, या इंग्लिश।",
    askPrompt: "मैं सुन रही हूँ। अपना सेहत का सवाल बोलिए। फिर से सुनने के लिए रिपीट बोलिए। भाषा बदलने के लिए गो बैक बोलिए।",
    askTitle: "माइक दबाकर अपना सेहत का सवाल बोलिए",
    listening: "सुन रही हूँ...",
    tapToStop: "रोकने के लिए दबाइए",
    processing: "समझ रही हूँ...",
    understood: "मैंने यह समझा।",
    isCorrect: "क्या यह सही है?",
    confirmCommands: "सही हो तो यस बोलिए। फिर से बोलने के लिए नो बोलिए। सवाल फिर से सुनने के लिए रिपीट बोलिए। वापस जाने के लिए गो बैक बोलिए।",
    voiceControl: "यस, नो, रिपीट या गो बैक बोलिए। या माइक दबाइए।",
    yes: "हाँ",
    speakAgain: "फिर से बोलिए",
    thinking: "कृपया थोड़ा रुकिए। मैं जवाब ढूंढ रही हूँ।",
    askAnother: "एक और सवाल पूछिए",
    exit: "बंद करें",
    anotherPrompt: "एक और सवाल पूछने के लिए यस बोलिए। बंद करने के लिए नो बोलिए। जवाब फिर से सुनने के लिए रिपीट बोलिए। वापस जाने के लिए गो बैक बोलिए।",
    goodbye: "धन्यवाद। अपनी सेहत का ध्यान रखिए।",
    noise:
      "माफ़ कीजिए, मुझे आपकी आवाज़ साफ़ सुनाई नहीं दे रही। कृपया किसी शांत जगह पर जाकर फिर से कोशिश कीजिए।",
    unclear: "माफ़ कीजिए, मुझे ठीक से समझ नहीं आया। कृपया धीरे-धीरे फिर से बोलिए।",
    noSpeech: "मुझे कुछ भी सुनाई नहीं दिया। कृपया माइक दबाइए और फिर से बोलिए।",
    micError: "माइक काम नहीं कर रहा। कृपया माइक की अनुमति दीजिए और फिर से कोशिश कीजिए।",
    netError: "इंटरनेट में समस्या है। कृपया अपना इंटरनेट कनेक्शन देखिए और फिर से कोशिश कीजिए।",
    urgent: "तुरंत डॉक्टर के पास जाइए",
    seeDoctor: "आज ही डॉक्टर को दिखाइए",
    call108: "108 एम्बुलेंस को कॉल करें",
    call112: "112 आपातकालीन नंबर पर कॉल करें",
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
    speechLanguage: "Tamil",
    replyLanguage: "Tamil, written in Tamil script",
    sttCode: "ta",
    bcp47: "ta-IN",
    accentHint:
      "The speaker talks Tamil with a regional accent (for example Chennai, Kongu / Coimbatore, Madurai, Tirunelveli) and may mix in English words.",
    selected: "நீங்கள் தமிழைத் தேர்ந்தெடுத்துள்ளீர்கள்.",
    languagePrompt: "உங்கள் மொழியின் பெயரைச் சொல்லுங்கள்: தெலுங்கு, ஹிந்தி, தமிழ், அல்லது இங்கிலீஷ்.",
    askPrompt: "நான் கேட்கிறேன். உங்கள் உடல்நலக் கேள்வியைச் சொல்லுங்கள். மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். மொழியை மாற்ற கோ பேக் என்று சொல்லுங்கள்.",
    askTitle: "மைக்கை அழுத்தி உங்கள் உடல்நலக் கேள்வியைச் சொல்லுங்கள்",
    listening: "கேட்கிறேன்...",
    tapToStop: "நிறுத்த அழுத்தவும்",
    processing: "புரிந்துகொள்கிறேன்...",
    understood: "நான் புரிந்துகொண்டது இதுதான்.",
    isCorrect: "இது சரியா?",
    confirmCommands: "சரியாக இருந்தால் யெஸ் என்று சொல்லுங்கள். மீண்டும் பேச நோ என்று சொல்லுங்கள். கேள்வியை மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். பின்னால் செல்ல கோ பேக் என்று சொல்லுங்கள்.",
    voiceControl: "யெஸ், நோ, ரிபீட் அல்லது கோ பேக் என்று சொல்லுங்கள். அல்லது மைக்கை அழுத்துங்கள்.",
    yes: "ஆம்",
    speakAgain: "மீண்டும் சொல்லுங்கள்",
    thinking: "கொஞ்சம் காத்திருங்கள். பதிலைத் தேடுகிறேன்.",
    askAnother: "இன்னொரு கேள்வி கேளுங்கள்",
    exit: "முடிக்கவும்",
    anotherPrompt: "இன்னொரு கேள்வி கேட்க யெஸ் என்று சொல்லுங்கள். முடிக்க நோ என்று சொல்லுங்கள். பதிலை மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். பின்னால் செல்ல கோ பேக் என்று சொல்லுங்கள்.",
    goodbye: "நன்றி. உங்கள் உடல்நலத்தைக் கவனித்துக் கொள்ளுங்கள்.",
    noise:
      "மன்னிக்கவும், உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. அமைதியான இடத்திற்குச் சென்று மீண்டும் முயற்சிக்கவும்.",
    unclear: "மன்னிக்கவும், எனக்குச் சரியாகப் புரியவில்லை. மெதுவாக மீண்டும் சொல்லுங்கள்.",
    noSpeech: "எனக்கு எதுவும் கேட்கவில்லை. மைக்கை அழுத்தி மீண்டும் பேசுங்கள்.",
    micError: "மைக் வேலை செய்யவில்லை. மைக் அனுமதியைக் கொடுத்து மீண்டும் முயற்சிக்கவும்.",
    netError:
      "இணைய இணைப்பில் பிரச்சனை உள்ளது. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    urgent: "உடனே மருத்துவரைப் பாருங்கள்",
    seeDoctor: "இன்றே மருத்துவரைப் பாருங்கள்",
    call108: "108 ஆம்புலன்ஸை அழைக்கவும்",
    call112: "112 அவசர எண்ணை அழைக்கவும்",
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
  en: {
    name: "English",
    englishName: "English",
    speechLanguage: "Indian English",
    replyLanguage: "simple Indian English, written in English (Latin) letters",
    sttCode: "en",
    bcp47: "en-IN",
    accentHint:
      "The speaker talks Indian English with a regional Indian accent and may freely mix in Hindi, Telugu, Tamil or other Indian-language words (for example Hinglish like 'mujhe fever hai since two days').",
    selected: "You have chosen English.",
    languagePrompt: "Say your language: Telugu, Hindi, Tamil, or English.",
    askPrompt: "I am listening. Say your health question. Say repeat to hear this again, or go back to change your language.",
    askTitle: "Tap the mic and say your health question",
    listening: "Listening...",
    tapToStop: "Tap to stop",
    processing: "Understanding...",
    understood: "This is what I understood.",
    isCorrect: "Is this correct?",
    confirmCommands: "Say yes if it is correct, or no to speak again. Say repeat to hear your question, or go back.",
    voiceControl: "Say yes, no, repeat, or go back. You can also tap the microphone.",
    yes: "Yes",
    speakAgain: "Speak again",
    thinking: "Please wait a moment. I am finding the answer.",
    askAnother: "Ask another question",
    exit: "Exit",
    anotherPrompt: "Say yes to ask another question, or no to exit. Say repeat to hear the answer again, or go back.",
    goodbye: "Thank you. Please take care of your health.",
    noise:
      "Sorry, I cannot hear you clearly. Please move to a quieter place and try again.",
    unclear: "Sorry, I did not understand properly. Please say it again slowly.",
    noSpeech: "I could not hear anything. Please tap the microphone and speak again.",
    micError: "The microphone is not working. Please allow microphone permission and try again.",
    netError: "There is an internet problem. Please check your internet connection and try again.",
    urgent: "Get medical help right now",
    seeDoctor: "See a doctor today",
    call108: "Call 108 Ambulance",
    call112: "Call 112 Emergency",
    playAgain: "Listen again",
    changeLanguage: "Change language",
    disclaimer: "This is general information only. It does not replace a doctor's advice.",
    youAsked: "Your question",
    answerLabel: "Answer",
    startAgain: "Start again",
    tryAgain: "Try again",
    speaking: "Speaking...",
    stop: "Stop",
  },
};

/** Life-threatening emergency numbers in India: 112 (all emergencies) and 108 (ambulance). */
export const EMERGENCY_NUMBERS = ["112", "108"] as const;

export const LANG_ORDER: LangCode[] = ["te", "hi", "ta", "en"];

export function isLangCode(value: unknown): value is LangCode {
  return value === "te" || value === "hi" || value === "ta" || value === "en";
}

export function promptAudioUrl(lang: LangCode, key: string): string {
  return `/audio/${lang}/${key}.mp3`;
}

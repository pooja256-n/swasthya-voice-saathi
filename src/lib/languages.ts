// All words the app shows or speaks, per language. Spoken prompts listed in
// SPOKEN_PROMPT_KEYS are pre-recorded into /public/audio by scripts/generate-prompts.ts.

export type LangCode = "te" | "hi" | "ta" | "en";

export const APP_NAME = "Swasthya Voice Saathi";

/** Fixed English opening tour spoken before listening for language choice. */
export const WELCOME_TOUR_PROMPTS = {
  welcomeIntro: "Welcome to Swasthya Voice Saathi. Listen carefully to the language options.",
  option1: "Option 1, Telugu.",
  option2: "Option 2, English.",
  option3: "Option 3, Tamil.",
  whichLanguage:
    "Which language would you like? Say 1 for Telugu, 2 for English or 3 for Tamil. You can also say the language name.",
} as const;

export type WelcomeTourKey = keyof typeof WELCOME_TOUR_PROMPTS;
export const WELCOME_TOUR_KEYS = Object.keys(WELCOME_TOUR_PROMPTS) as WelcomeTourKey[];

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
  selectedAsk: string;
  greenRedExplain: string;
  selectedConfirmed: string;
  tryAgainLang: string;
  languagePrompt: string;
  howCanIHelp: string;
  symptomSummaryIntro: string;
  symptomConfirmAsk: string;
  symptomGreenRedExplain: string;
  correctPrompt: string;
  uncertainGeneral: string;
  uncertainTreatment: string;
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
  no: string;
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
  repeat: string;
  changeLanguage: string;
  disclaimer: string;
  youAsked: string;
  yourSymptoms: string;
  whenToSeeDoctor: string;
  answerLabel: string;
  startAgain: string;
  tryAgain: string;
  speaking: string;
  stop: string;
  tapToStartVoice: string;
  listeningAutoHint: string;
  fever: string;
  cough: string;
  headache: string;
  stomachPain: string;
  voiceUnavailable: string;
  retryVoice: string;
  dangerQuestion: string;
  severeQuestion: string;
  emergencyAdvice: string;
  severeSummary: string;
  noDangerSummary: string;
}

export const SPOKEN_PROMPT_KEYS = [
  "selectedAsk",
  "greenRedExplain",
  "selectedConfirmed",
  "tryAgainLang",
  "howCanIHelp",
  "symptomSummaryIntro",
  "symptomConfirmAsk",
  "symptomGreenRedExplain",
  "correctPrompt",
  "uncertainGeneral",
  "uncertainTreatment",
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
    selectedAsk: "మీరు తెలుగు ఎంచుకున్నారు. ఇది సరైనదేనా?",
    greenRedExplain:
      "ఆకుపచ్చ అంటే అవును. ఎరుపు అంటే కాదు. నేను సరిగ్గా అర్థం చేసుకుంటే ఆకుపచ్చ బటన్ నొక్కండి. తప్పు అయితే ఎరుపు బటన్ నొక్కండి.",
    selectedConfirmed: "మంచిది. మనం తెలుగులో కొనసాగుదాం.",
    tryAgainLang: "పర్వాలేదు. మళ్ళీ ప్రయత్నిద్దాం.",
    languagePrompt: "మీ భాష చెప్పండి: తెలుగుకు 1, ఇంగ్లీష్‌కు 2, తమిళ్‌కు 3 అనండి.",
    howCanIHelp: "నమస్కారం! ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
    symptomSummaryIntro: "మీ లక్షణాల గురించి నేను అర్థం చేసుకున్నది మళ్ళీ చెబుతాను.",
    symptomConfirmAsk: "ఇది సరైనదేనా?",
    symptomGreenRedExplain:
      "ఆకుపచ్చ అంటే అవును. ఎరుపు అంటే కాదు. ఇది సరైనదైతే ఆకుపచ్చ నొక్కండి. ఏదైనా మార్చాలంటే ఎరుపు నొక్కండి.",
    correctPrompt: "పర్వాలేదు. నేను ఏమి సరిదిద్దాలో లేదా ఇంకేమి చెప్పాలో చెప్పండి.",
    uncertainGeneral:
      "క్షమించండి. దీనికి సురక్షితంగా సమాధానం ఇవ్వడానికి నా వద్ద తగిన నమ్మకమైన సమాచారం లేదు. దయచేసి అర్హత ఉన్న డాక్టర్‌ను సంప్రదించండి.",
    uncertainTreatment:
      "సురక్షితమైన చికిత్సను సూచించడానికి నా వద్ద తగిన నమ్మకమైన సమాచారం లేదు. దయచేసి అర్హత ఉన్న డాక్టర్‌ను సంప్రదించండి.",
    askPrompt: "నేను వింటున్నాను. మీ ఆరోగ్య ప్రశ్న చెప్పండి. మళ్ళీ వినడానికి రిపీట్ అనండి. భాష మార్చడానికి గో బ్యాక్ అనండి.",
    askTitle: "ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
    listening: "వింటున్నాను...",
    tapToStop: "మాట్లాడండి, ఆ తర్వాత ఆటోమేటిక్‌గా ఆగుతుంది",
    processing: "అర్థం చేసుకుంటున్నాను...",
    understood: "నేను అర్థం చేసుకున్నది ఇది.",
    isCorrect: "ఇది సరైనదేనా?",
    confirmCommands: "సరైనదైతే యెస్ అనండి. మళ్ళీ చెప్పాలంటే నో అనండి. ప్రశ్న మళ్ళీ వినాలంటే రిపీట్ అనండి. వెనక్కి వెళ్ళాలంటే గో బ్యాక్ అనండి.",
    voiceControl: "యెస్, నో, రిపీట్ లేదా గో బ్యాక్ అనండి. లేదా మైక్ నొక్కండి.",
    yes: "అవును",
    no: "కాదు",
    speakAgain: "మళ్ళీ చెప్పండి",
    thinking: "దయచేసి కొంచెం ఆగండి.",
    askAnother: "ఇంకో ప్రశ్న అడగండి",
    exit: "ముగించండి",
    anotherPrompt: "ఇంకో ఆరోగ్య ప్రశ్న అడగాలంటే అవును అనండి. మళ్ళీ వినాలంటే రిపీట్ అనండి. ముగించాలంటే కాదు అనండి.",
    goodbye: "ధన్యవాదాలు. మీ ఆరోగ్యం జాగ్రత్తగా చూసుకోండి.",
    noise:
      "క్షమించండి, మీ మాట స్పష్టంగా వినిపించడం లేదు. దయచేసి నిశ్శబ్దంగా ఉన్న చోటుకి వెళ్ళి మళ్ళీ ప్రయత్నించండి.",
    unclear: "క్షమించండి, నాకు సరిగ్గా అర్థం కాలేదు. దయచేసి నెమ్మదిగా మళ్ళీ చెప్పండి.",
    noSpeech: "నాకు ఏమీ వినిపించలేదు. దయచేసి స్పష్టంగా మళ్ళీ మాట్లాడండి.",
    micError: "మైక్ పని చేయడం లేదు. దయచేసి మైక్ అనుమతి ఇచ్చి మళ్ళీ ప్రయత్నించండి.",
    netError:
      "ఇంటర్నెట్ సమస్య ఉంది. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ ప్రయత్నించండి.",
    urgent: "వెంటనే డాక్టర్‌ను కలవండి",
    seeDoctor: "ఈరోజే డాక్టర్‌ను కలవండి",
    call108: "108 అంబులెన్స్‌కు కాల్ చేయండి",
    call112: "112 అత్యవసర నంబర్‌కు కాల్ చేయండి",
    playAgain: "మళ్ళీ వినండి",
    repeat: "మళ్ళీ వినండి",
    changeLanguage: "భాష మార్చండి",
    disclaimer: "ఇది సాధారణ సమాచారం మాత్రమే. డాక్టర్ సలహాకు బదులు కాదు.",
    youAsked: "మీ ప్రశ్న",
    yourSymptoms: "మీ లక్షణాలు",
    whenToSeeDoctor: "డాక్టర్‌ను ఎప్పుడు కలవాలి",
    answerLabel: "సమాధానం",
    startAgain: "మళ్ళీ మొదలుపెట్టండి",
    tryAgain: "మళ్ళీ ప్రయత్నించండి",
    speaking: "మాట్లాడుతున్నాను...",
    stop: "ఆపండి",
    tapToStartVoice: "వాయిస్ మొదలుపెట్టడానికి నొక్కండి",
    listeningAutoHint: "మీరు మాట్లాడిన తర్వాత మైక్ దానంతట అదే ఆగుతుంది.",
    fever: "జ్వరం",
    cough: "దగ్గు",
    headache: "తలనొప్పి",
    stomachPain: "కడుపు నొప్పి",
    voiceUnavailable: "మీ మాట వినడం సాధ్యం కాలేదు. కింద ఉన్న బటన్లు నొక్కి కొనసాగించండి.",
    retryVoice: "మళ్ళీ ఒకసారి వినడానికి ప్రయత్నిస్తాను.",
    dangerQuestion: "తీవ్రమైన ఛాతీ నొప్పి, శ్వాస తీసుకోవడంలో ఇబ్బంది, స్పృహ కోల్పోవడం, ఆగని రక్తస్రావం, లేదా అకస్మాత్తుగా ముఖం వాలిపోవడం, చేయి బలహీనత, మాట తడబడటం ఉన్నాయా?",
    severeQuestion: "మీ లక్షణం తీవ్రంగా ఉందా లేదా ఎక్కువవుతోందా?",
    emergencyAdvice: "వెంటనే అత్యవసర వైద్య సహాయం పొందండి. భారతదేశంలో 112 లేదా అందుబాటులో ఉంటే 108కి కాల్ చేయండి.",
    severeSummary: "లక్షణం తీవ్రంగా ఉంది లేదా ఎక్కువవుతోంది.",
    noDangerSummary: "చెప్పిన అత్యవసర లక్షణాలు లేవు; లక్షణం తీవ్రమవడం లేదు.",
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
    selectedAsk: "आपने हिन्दी चुनी है। क्या यह सही है?",
    greenRedExplain:
      "हरा मतलब हाँ। लाल मतलब नहीं। अगर मैंने सही समझा है तो हरा बटन दबाइए। अगर गलती हुई है तो लाल बटन दबाइए।",
    selectedConfirmed: "बढ़िया। हम हिन्दी में आगे बढ़ेंगे।",
    tryAgainLang: "कोई बात नहीं। फिर से कोशिश करते हैं।",
    languagePrompt: "अपनी भाषा बोलिए: तेलुगु, इंग्लिश या तमिल।",
    howCanIHelp: "नमस्ते! आज मैं आपकी क्या मदद कर सकती हूँ?",
    symptomSummaryIntro: "आपके लक्षणों के बारे में मैंने जो समझा, वह दोहराती हूँ।",
    symptomConfirmAsk: "क्या यह सही है?",
    symptomGreenRedExplain:
      "हरा मतलब हाँ। लाल मतलब नहीं। अगर यह सही है तो हरा दबाइए। कुछ बदलना है तो लाल दबाइए।",
    correctPrompt: "कोई बात नहीं। कृपया बताइए मैं क्या सुधारूँ या जोड़ूँ।",
    uncertainGeneral:
      "माफ़ कीजिए। इसका सुरक्षित जवाब देने के लिए मेरे पास पर्याप्त भरोसेमंद जानकारी नहीं है। कृपया किसी योग्य डॉक्टर से मिलिए।",
    uncertainTreatment:
      "मेरे पास सुरक्षित इलाज की सलाह देने के लिए पर्याप्त भरोसेमंद जानकारी नहीं है। कृपया किसी योग्य डॉक्टर से मिलिए।",
    askPrompt: "मैं सुन रही हूँ। अपना सेहत का सवाल बोलिए। फिर से सुनने के लिए रिपीट बोलिए। भाषा बदलने के लिए गो बैक बोलिए।",
    askTitle: "आज मैं आपकी क्या मदद कर सकती हूँ?",
    listening: "सुन रही हूँ...",
    tapToStop: "बोलिए, उसके बाद माइक अपने आप रुक जाएगा",
    processing: "समझ रही हूँ...",
    understood: "मैंने यह समझा।",
    isCorrect: "क्या यह सही है?",
    confirmCommands: "सही हो तो यस बोलिए। फिर से बोलने के लिए नो बोलिए। सवाल फिर से सुनने के लिए रिपीट बोलिए। वापस जाने के लिए गो बैक बोलिए।",
    voiceControl: "यस, नो, रिपीट या गो बैक बोलिए। या माइक दबाइए।",
    yes: "हाँ",
    no: "नहीं",
    speakAgain: "फिर से बोलिए",
    thinking: "कृपया थोड़ा रुकिए।",
    askAnother: "एक और सवाल पूछिए",
    exit: "बंद करें",
    anotherPrompt: "एक और सवाल पूछने के लिए यस बोलिए। बंद करने के लिए नो बोलिए। जवाब फिर से सुनने के लिए रिपीट बोलिए। वापस जाने के लिए गो बैक बोलिए।",
    goodbye: "धन्यवाद। अपनी सेहत का ध्यान रखिए।",
    noise:
      "माफ़ कीजिए, मुझे आपकी आवाज़ साफ़ सुनाई नहीं दे रही। कृपया किसी शांत जगह पर जाकर फिर से कोशिश कीजिए।",
    unclear: "माफ़ कीजिए, मुझे ठीक से समझ नहीं आया। कृपया धीरे-धीरे फिर से बोलिए।",
    noSpeech: "मुझे कुछ भी सुनाई नहीं दिया। कृपया साफ़ आवाज़ में फिर से बोलिए।",
    micError: "माइक काम नहीं कर रहा। कृपया माइक की अनुमति दीजिए और फिर से कोशिश कीजिए।",
    netError: "इंटरनेट में समस्या है। कृपया अपना इंटरनेट कनेक्शन देखिए और फिर से कोशिश कीजिए।",
    urgent: "तुरंत डॉक्टर के पास जाइए",
    seeDoctor: "आज ही डॉक्टर को दिखाइए",
    call108: "108 एम्बुलेंस को कॉल करें",
    call112: "112 आपातकालीन नंबर पर कॉल करें",
    playAgain: "फिर से सुनिए",
    repeat: "फिर से सुनिए",
    changeLanguage: "भाषा बदलें",
    disclaimer: "यह सिर्फ़ सामान्य जानकारी है। यह डॉक्टर की सलाह की जगह नहीं है।",
    youAsked: "आपका सवाल",
    yourSymptoms: "आपके लक्षण",
    whenToSeeDoctor: "डॉक्टर के पास कब जाएँ",
    answerLabel: "जवाब",
    startAgain: "फिर से शुरू करें",
    tryAgain: "फिर से कोशिश करें",
    speaking: "बोल रही हूँ...",
    stop: "रोकें",
    tapToStartVoice: "आवाज़ शुरू करने के लिए दबाइए",
    listeningAutoHint: "आपके बोलने के बाद माइक अपने आप बंद हो जाएगा।",
    fever: "बुखार",
    cough: "खाँसी",
    headache: "सिरदर्द",
    stomachPain: "पेट दर्द",
    voiceUnavailable: "आपकी आवाज़ नहीं समझ पाई। नीचे के बटन दबाकर आगे बढ़िए।",
    retryVoice: "मैं एक बार फिर सुनने की कोशिश करूँगी।",
    dangerQuestion: "क्या तेज़ सीने का दर्द, साँस की परेशानी, बेहोशी, न रुकने वाला खून, या अचानक चेहरा टेढ़ा होना, हाथ की कमजोरी या बोलने में परेशानी है?",
    severeQuestion: "क्या आपका लक्षण बहुत तेज़ है या बढ़ रहा है?",
    emergencyAdvice: "तुरंत आपातकालीन चिकित्सा सहायता लीजिए। भारत में 112 या जहाँ उपलब्ध हो 108 पर कॉल कीजिए।",
    severeSummary: "लक्षण तेज़ है या बढ़ रहा है।",
    noDangerSummary: "बताए गए आपातकालीन संकेत नहीं हैं; लक्षण तेज़ नहीं हो रहा।",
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
    selectedAsk: "நீங்கள் தமிழைத் தேர்ந்தெடுத்துள்ளீர்கள். இது சரியா?",
    greenRedExplain:
      "பச்சை என்றால் ஆம். சிவப்பு என்றால் இல்லை. நான் சரியாகப் புரிந்துகொண்டிருந்தால் பச்சை பொத்தானை அழுத்துங்கள். தவறு என்றால் சிவப்பு பொத்தானை அழுத்துங்கள்.",
    selectedConfirmed: "நல்லது. நாம் தமிழில் தொடர்வோம்.",
    tryAgainLang: "பரவாயில்லை. மீண்டும் முயற்சிப்போம்.",
    languagePrompt: "உங்கள் மொழியைச் சொல்லுங்கள்: தெலுங்குக்கு 1, இங்கிலீஷுக்கு 2, தமிழுக்கு 3 சொல்லுங்கள்.",
    howCanIHelp: "வணக்கம்! இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
    symptomSummaryIntro: "உங்கள் அறிகுறிகளைப் பற்றி நான் புரிந்துகொண்டதை மீண்டும் சொல்கிறேன்.",
    symptomConfirmAsk: "இந்தச் சுருக்கம் சரியா?",
    symptomGreenRedExplain:
      "பச்சை என்றால் ஆம். சிவப்பு என்றால் இல்லை. இது சரியாக இருந்தால் பச்சையை அழுத்துங்கள். ஏதாவது மாற்ற வேண்டுமானால் சிவப்பை அழுத்துங்கள்.",
    correctPrompt: "பரவாயில்லை. நான் எதைத் திருத்த வேண்டும் அல்லது சேர்க்க வேண்டும் என்று சொல்லுங்கள்.",
    uncertainGeneral:
      "மன்னிக்கவும். இதற்குப் பாதுகாப்பாகப் பதிலளிக்க என்னிடம் போதிய நம்பகமான தகவல் இல்லை. தயவுசெய்து தகுதியான மருத்துவரை அணுகவும்.",
    uncertainTreatment:
      "பாதுகாப்பான சிகிச்சையைப் பரிந்துரைக்க என்னிடம் போதிய நம்பகமான தகவல் இல்லை. தயவுசெய்து தகுதியான மருத்துவரை அணுகவும்.",
    askPrompt: "நான் கேட்கிறேன். உங்கள் உடல்நலக் கேள்வியைச் சொல்லுங்கள். மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். மொழியை மாற்ற கோ பேக் என்று சொல்லுங்கள்.",
    askTitle: "இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
    listening: "கேட்கிறேன்...",
    tapToStop: "பேசுங்கள், பிறகு தானாகவே நிற்கும்",
    processing: "புரிந்துகொள்கிறேன்...",
    understood: "நான் புரிந்துகொண்டது இதுதான்.",
    isCorrect: "இது சரியா?",
    confirmCommands: "சரியாக இருந்தால் யெஸ் என்று சொல்லுங்கள். மீண்டும் பேச நோ என்று சொல்லுங்கள். கேள்வியை மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். பின்னால் செல்ல கோ பேக் என்று சொல்லுங்கள்.",
    voiceControl: "யெஸ், நோ, ரிபீட் அல்லது கோ பேக் என்று சொல்லுங்கள். அல்லது மைக்கை அழுத்துங்கள்.",
    yes: "ஆம்",
    no: "இல்லை",
    speakAgain: "மீண்டும் சொல்லுங்கள்",
    thinking: "தயவுசெய்து சிறிது காத்திருங்கள்.",
    askAnother: "இன்னொரு கேள்வி கேளுங்கள்",
    exit: "முடிக்கவும்",
    anotherPrompt: "இன்னொரு உடல்நலக் கேள்வி கேட்க ஆம் என்று சொல்லுங்கள். மீண்டும் கேட்க ரிபீட் என்று சொல்லுங்கள். முடிக்க இல்லை என்று சொல்லுங்கள்.",
    goodbye: "நன்றி. உங்கள் உடல்நலத்தைக் கவனித்துக் கொள்ளுங்கள்.",
    noise:
      "மன்னிக்கவும், உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. அமைதியான இடத்திற்குச் சென்று மீண்டும் முயற்சிக்கவும்.",
    unclear: "மன்னிக்கவும், எனக்குச் சரியாகப் புரியவில்லை. மெதுவாக மீண்டும் சொல்லுங்கள்.",
    noSpeech: "எனக்கு எதுவும் கேட்கவில்லை. தயவுசெய்து தெளிவாக மீண்டும் பேசுங்கள்.",
    micError: "மைக் வேலை செய்யவில்லை. மைக் அனுமதியைக் கொடுத்து மீண்டும் முயற்சிக்கவும்.",
    netError:
      "இணைய இணைப்பில் பிரச்சனை உள்ளது. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    urgent: "உடனே மருத்துவரைப் பாருங்கள்",
    seeDoctor: "இன்றே மருத்துவரைப் பாருங்கள்",
    call108: "108 ஆம்புலன்ஸை அழைக்கவும்",
    call112: "112 அவசர எண்ணை அழைக்கவும்",
    playAgain: "மீண்டும் கேளுங்கள்",
    repeat: "மீண்டும் கேளுங்கள்",
    changeLanguage: "மொழியை மாற்றவும்",
    disclaimer: "இது பொதுவான தகவல் மட்டுமே. மருத்துவரின் ஆலோசனைக்கு மாற்று அல்ல.",
    youAsked: "உங்கள் கேள்வி",
    yourSymptoms: "உங்கள் அறிகுறிகள்",
    whenToSeeDoctor: "மருத்துவரை எப்போது பார்க்க வேண்டும்",
    answerLabel: "பதில்",
    startAgain: "மீண்டும் தொடங்கவும்",
    tryAgain: "மீண்டும் முயற்சிக்கவும்",
    speaking: "பேசுகிறேன்...",
    stop: "நிறுத்து",
    tapToStartVoice: "குரல் வழிகாட்டியைத் தொடங்க அழுத்தவும்",
    listeningAutoHint: "நீங்கள் பேசிய பிறகு மைக் தானாகவே நிற்கும்.",
    fever: "காய்ச்சல்",
    cough: "இருமல்",
    headache: "தலைவலி",
    stomachPain: "வயிற்றுவலி",
    voiceUnavailable: "உங்கள் குரலைப் புரிந்துகொள்ள முடியவில்லை. கீழே உள்ள பொத்தான்களை அழுத்தி தொடருங்கள்.",
    retryVoice: "இன்னும் ஒரு முறை கேட்க முயற்சிக்கிறேன்.",
    dangerQuestion: "கடுமையான நெஞ்சுவலி, மூச்சுத் திணறல், மயக்கம், நிற்காத இரத்தப்போக்கு, அல்லது திடீரென முகம் கோணுதல், கை பலவீனம், பேச்சு தடுமாற்றம் உள்ளதா?",
    severeQuestion: "உங்கள் அறிகுறி கடுமையாக உள்ளதா அல்லது அதிகரிக்கிறதா?",
    emergencyAdvice: "உடனே அவசர மருத்துவ உதவியைப் பெறுங்கள். இந்தியாவில் 112 அல்லது கிடைக்கும் இடங்களில் 108 ஐ அழையுங்கள்.",
    severeSummary: "அறிகுறி கடுமையாக உள்ளது அல்லது அதிகரிக்கிறது.",
    noDangerSummary: "கூறிய அவசர அறிகுறிகள் இல்லை; அறிகுறி கடுமையாகவில்லை.",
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
    selectedAsk: "You selected English. Is this correct?",
    greenRedExplain:
      "Green means YES. Red means NO. If I understood you correctly, press GREEN. If I made a mistake, press RED.",
    selectedConfirmed: "Great! We will continue in English.",
    tryAgainLang: "No problem. Let's try again.",
    languagePrompt: "Say 1 for Telugu, 2 for English, or 3 for Tamil.",
    howCanIHelp: "Hello! How can I help you today?",
    symptomSummaryIntro: "Let me repeat what I understood about your symptoms.",
    symptomConfirmAsk: "Is this summary correct?",
    symptomGreenRedExplain:
      "Green means YES. Red means NO. If this is correct, press GREEN. If you want to correct something, press RED.",
    correctPrompt: "No problem. Please tell me what I should correct or add.",
    uncertainGeneral:
      "I'm sorry. I don't have enough reliable information to answer this safely. Please consult a qualified doctor.",
    uncertainTreatment:
      "I don't have enough reliable information to recommend a treatment. Please consult a qualified doctor.",
    askPrompt: "I am listening. Say your health question. Say repeat to hear this again, or go back to change your language.",
    askTitle: "How can I help you today?",
    listening: "Listening...",
    tapToStop: "Speak now — listening stops automatically",
    processing: "Understanding...",
    understood: "This is what I understood.",
    isCorrect: "Is this correct?",
    confirmCommands: "Say yes if it is correct, or no to speak again. Say repeat to hear your question, or go back.",
    voiceControl: "Say yes, no, repeat, or go back. You can also tap the microphone.",
    yes: "Yes",
    no: "No",
    speakAgain: "Speak again",
    thinking: "Please wait a moment.",
    askAnother: "Ask another question",
    exit: "Exit",
    anotherPrompt: "Say yes to ask another health question, repeat to hear this again, or no to exit.",
    goodbye: "Thank you. Please take care of your health.",
    noise:
      "Sorry, I cannot hear you clearly. Please move to a quieter place and try again.",
    unclear: "Sorry, I did not understand properly. Please say it again slowly.",
    noSpeech: "I could not hear anything. Please speak clearly and try again.",
    micError: "The microphone is not working. Please allow microphone permission and try again.",
    netError: "There is an internet problem. Please check your internet connection and try again.",
    urgent: "Get medical help right now",
    seeDoctor: "See a doctor today",
    call108: "Call 108 Ambulance",
    call112: "Call 112 Emergency",
    playAgain: "Listen again",
    repeat: "Repeat",
    changeLanguage: "Change language",
    disclaimer: "This is general information only. It does not replace a doctor's advice.",
    youAsked: "Your question",
    yourSymptoms: "Your symptoms",
    whenToSeeDoctor: "When to see a doctor",
    answerLabel: "Answer",
    startAgain: "Start again",
    tryAgain: "Try again",
    speaking: "Speaking...",
    stop: "Stop",
    tapToStartVoice: "Tap to start voice guide",
    listeningAutoHint: "Listening stops automatically after you finish speaking.",
    fever: "Fever",
    cough: "Cough",
    headache: "Headache",
    stomachPain: "Stomach pain",
    voiceUnavailable: "I could not understand your speech. Tap the buttons below to continue.",
    retryVoice: "I will try listening once more.",
    dangerQuestion: "Do you have severe chest pain, trouble breathing, unconsciousness, bleeding that will not stop, or sudden face drooping, arm weakness or trouble speaking?",
    severeQuestion: "Is your symptom severe or getting worse?",
    emergencyAdvice: "Get emergency medical help immediately. In India, call 112 or 108 where available.",
    severeSummary: "The symptom is severe or getting worse.",
    noDangerSummary: "No listed emergency signs; the symptom is not severe or getting worse.",
  },
};

/** Life-threatening emergency numbers in India: 112 (all emergencies) and 108 (ambulance). */
export const EMERGENCY_NUMBERS = ["112", "108"] as const;

/** Three voice-guided options in exact order: 1 Telugu, 2 English, 3 Tamil. */
export const LANG_ORDER: readonly PrimaryLangCode[] = ["te", "en", "ta"];

export type PrimaryLangCode = "te" | "en" | "ta";

export function isLangCode(value: unknown): value is LangCode {
  return value === "te" || value === "hi" || value === "ta" || value === "en";
}

export function isPrimaryLangCode(value: unknown): value is PrimaryLangCode {
  return value === "te" || value === "en" || value === "ta";
}

export function promptAudioUrl(lang: LangCode, key: string): string {
  return `/audio/${lang}/${key}.mp3`;
}

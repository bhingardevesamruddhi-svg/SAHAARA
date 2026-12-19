export const LANGUAGES = [
  {
    code: 'en',
    nativeName: 'English',
    subtitle: 'Default language',
    speechLang: 'en-IN',
    previewQuote: 'Welcome to SAHAARA. Care, even from miles away.',
  },
  {
    code: 'hi',
    nativeName: 'हिंदी',
    subtitle: 'Hindi',
    speechLang: 'hi-IN',
    previewQuote: 'सहारा में आपका स्वागत है। दूर रहकर भी अपनों की देखभाल।',
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    subtitle: 'Marathi',
    speechLang: 'mr-IN',
    previewQuote: 'सहारा मध्ये आपले स्वागत आहे. लांब असूनही काळजी.',
  },
];

export const TRANSLATIONS = {
  en: {
    tagline: 'Care, even from miles away.',
    getStarted: 'Get Started',
    signIn: 'Sign In',
    continueBtn: 'Continue',
    chooseLangTitle: 'Choose your preferred language',
    chooseLangSub: 'You can change this anytime in your profile. Care records remain in English.',
    whoForTitle: 'Who are you here for?',
    whoForSub: 'We will shape SAHAARA around your daily rhythm.',
    roleSelf: 'Myself',
    roleSelfSub: 'Daily check-ins and gentle routine reminders',
    roleCaregiver: 'Someone I care about',
    roleCaregiverSub: 'Consent-based updates and timely alerts',
    welcomeBack: 'Welcome back',
    createAccountHeading: 'Create your account',
    howFeeling: 'How are you feeling today?',
  },
  hi: {
    tagline: 'दूर रहकर भी अपनों की देखभाल।',
    getStarted: 'शुरू करें',
    signIn: 'साइन इन',
    continueBtn: 'आगे बढ़ें',
    chooseLangTitle: 'अपनी पसंदीदा भाषा चुनें',
    chooseLangSub: 'आप इसे प्रोफ़ाइल में कभी भी बदल सकते हैं। देखभाल रिकॉर्ड अंग्रेज़ी में रहेंगे।',
    whoForTitle: 'आप यह ऐप किसके लिए उपयोग कर रहे हैं?',
    whoForSub: 'हम सहारा को आपकी दिनचर्या के अनुसार ढालेंगे।',
    roleSelf: 'अपने लिए',
    roleSelfSub: 'दैनिक चेक-इन और सरल दिनचर्या अनुस्मारक',
    roleCaregiver: 'किसी अपने के लिए',
    roleCaregiverSub: 'सहमति-आधारित अपडेट और समय पर सूचनाएँ',
    welcomeBack: 'वापसी पर स्वागत है',
    createAccountHeading: 'अपना खाता बनाएँ',
    howFeeling: 'आज आप कैसा महसूस कर रहे हैं?',
  },
  mr: {
    tagline: 'लांब असूनही काळजी.',
    getStarted: 'सुरू करा',
    signIn: 'साइन इन',
    continueBtn: 'पुढे जा',
    chooseLangTitle: 'तुमची आवडती भाषा निवडा',
    chooseLangSub: 'तुम्ही हे प्रोफाइलमध्ये कधीही बदलू शकता. काळजी नोंदी इंग्रजीत राहतील.',
    whoForTitle: 'तुम्ही कोणासाठी येथे आहात?',
    whoForSub: 'आम्ही सहारा तुमच्या दैनंदिन वेळापत्रकानुसार सजवू.',
    roleSelf: 'माझ्यासाठी',
    roleSelfSub: 'दररोजचे चेक-इन आणि सोपी दिनचर्या स्मरणपत्रे',
    roleCaregiver: 'माझ्या आप्तांसाठी',
    roleCaregiverSub: 'संमती-आधारित माहिती आणि वेळेवर सूचना',
    welcomeBack: 'पुन्हा स्वागत आहे',
    createAccountHeading: 'तुमचे खाते तयार करा',
    howFeeling: 'आज तुम्हाला कसे वाटत आहे?',
  },
};

export function getLangMeta(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

export function getStrings(code) {
  return TRANSLATIONS[code] || TRANSLATIONS.en;
}

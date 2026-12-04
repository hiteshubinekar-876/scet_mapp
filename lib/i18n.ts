'use client';

import { useState, useEffect, useCallback } from 'react';

export type Language = 'en' | 'hi' | 'mr';

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'EN',
  hi: 'हिं',
  mr: 'म',
};

const STORAGE_KEY = 'campuspath_lang';
const LANG_CHANGE_EVENT = 'campuspath:language-change';

export type TranslationDictionary = {
  welcomeHeader: string;
  appTitle: string;
  appSubtitle: string;
  startNavigation: string;
  checkpointDetected: string;
  selectStart: string;
  searchPlaceholder: string;
  wheelchairFriendly: string;
  scanCheckpoint: string;
  checkpointHint: string;
  onRouteSynced: string;
  offRouteRerouted: string;
  previousStep: string;
  nextStep: string;
  distanceLabel: string;
  estTimeLabel: string;
  guideTitle: string;
  guideWelcome: string;
  guideSelectDest: string;
  guideRouteReady: string;
  guideFollowPath: string;
  guideStairs: string;
  guideLift: string;
  guideContinue: string;
  arrivedHeading: string;
  arrivedMessage: string;
  verifiedDest: string;
  backToHome: string;
  findAnother: string;
  mismatchTitle: string;
  mismatchHint: string;
  speakLabel: string;
  muteLabel: string;
};

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    welcomeHeader: 'Suryodaya College of Engineering & Technology, Nagpur',
    appTitle: 'SCET Mapp',
    appSubtitle: 'QR-Assisted Indoor Campus Navigation',
    startNavigation: 'Start Navigation',
    checkpointDetected: 'Checkpoint Detected',
    selectStart: 'Select Starting Checkpoint',
    searchPlaceholder: 'Search room, lab, office (e.g. S-34, 201)...',
    wheelchairFriendly: 'Wheelchair-Friendly (Lift Only)',
    scanCheckpoint: 'Scan Checkpoint',
    checkpointHint: 'Scan any corridor or entrance QR to sync your current position.',
    onRouteSynced: 'Checkpoint synced on route',
    offRouteRerouted: 'Off-route checkpoint scanned — route recalculated',
    previousStep: 'Previous Step',
    nextStep: 'Next Step',
    distanceLabel: 'Walk distance',
    estTimeLabel: 'Est. time',
    guideTitle: 'SCET Guide',
    guideWelcome: 'Welcome to SCET! Where would you like to go?',
    guideSelectDest: 'Search or pick a classroom, lab, or office to generate your indoor route.',
    guideRouteReady: 'Your route is ready. Follow the highlighted path on the floor map.',
    guideFollowPath: 'Follow the highlighted corridor path toward your next checkpoint.',
    guideStairs: 'Please proceed towards the staircase.',
    guideLift: 'Please proceed towards the lift.',
    guideContinue: 'Continue towards your destination.',
    arrivedHeading: 'You Have Arrived!',
    arrivedMessage: 'Congratulations! You have reached your destination at SCET Nagpur.',
    verifiedDest: 'Verified Destination',
    backToHome: 'Back to Home',
    findAnother: 'Find Another Room',
    mismatchTitle: 'Wrong Destination Scanned',
    mismatchHint: 'This QR code is for a different room. Re-route from your current location or check the room number.',
    speakLabel: 'Speak',
    muteLabel: 'Mute',
  },
  hi: {
    welcomeHeader: 'सूर्योदय कॉलेज ऑफ इंजीनियरिंग एंड टेक्नोलॉजी, नागपुर',
    appTitle: 'SCET मैप',
    appSubtitle: 'QR-आधारित इनडोर कैंपस नेविगेशन',
    startNavigation: 'नेविगेशन शुरू करें',
    checkpointDetected: 'चेकपॉइंट मिला',
    selectStart: 'शुरुआती स्थान चुनें',
    searchPlaceholder: 'कमरा, लैब, ऑफिस खोजें (जैसे S-34, 201)...',
    wheelchairFriendly: 'व्हीलचेयर-अनुकूल (केवल लिफ्ट)',
    scanCheckpoint: 'चेकपॉइंट स्कैन करें',
    checkpointHint: 'अपनी वर्तमान स्थिति सिंक करने के लिए किसी भी कॉरिडोर या प्रवेश QR को स्कैन करें।',
    onRouteSynced: 'मार्ग पर चेकपॉइंट सिंक हो गया',
    offRouteRerouted: 'नए स्थान से मार्ग पुनः गणना किया गया',
    previousStep: 'पिछला कदम',
    nextStep: 'अगला कदम',
    distanceLabel: 'पैदल दूरी',
    estTimeLabel: 'अनुमानित समय',
    guideTitle: 'SCET गाइड',
    guideWelcome: 'SCET में आपका स्वागत है! आप कहाँ जाना चाहते हैं?',
    guideSelectDest: 'अपना इनडोर मार्ग बनाने के लिए कक्षा, लैब या ऑफिस चुनें।',
    guideRouteReady: 'आपका मार्ग तैयार है। फ्लोर मैप पर हाइलाइट किए गए रास्ते का पालन करें।',
    guideFollowPath: 'अपने अगले चेकपॉइंट की ओर हाइलाइट किए गए कॉरिडोर पर चलें।',
    guideStairs: 'कृपया सीढ़ियों की ओर बढ़ें।',
    guideLift: 'कृपया लिफ्ट की ओर बढ़ें।',
    guideContinue: 'अपने गंतव्य की ओर आगे बढ़ें।',
    arrivedHeading: 'आप पहुँच गए हैं!',
    arrivedMessage: 'बधाई हो! आप SCET नागपुर में अपने गंतव्य पर पहुँच गए हैं।',
    verifiedDest: 'सत्यापित गंतव्य',
    backToHome: 'होम पर वापस जाएं',
    findAnother: 'दूसरा कमरा खोजें',
    mismatchTitle: 'गलत गंतव्य स्कैन हुआ',
    mismatchHint: 'यह QR कोड किसी दूसरे कमरे का है। अपने वर्तमान स्थान से नया मार्ग बनाएं या कमरा नंबर जांचें।',
    speakLabel: 'बोलें',
    muteLabel: 'म्यूट',
  },
  mr: {
    welcomeHeader: 'सूर्योदय कॉलेज ऑफ इंजिनिअरिंग अँड टेक्नॉलॉजी, नागपूर',
    appTitle: 'SCET मॅप',
    appSubtitle: 'QR-आधारित इनडोअर कॅम्पस नेव्हिगेशन',
    startNavigation: 'नेव्हिगेशन सुरू करा',
    checkpointDetected: 'चेकपॉइंट आढळला',
    selectStart: 'सुरुवातीचे ठिकाण निवडा',
    searchPlaceholder: 'खोली, लॅब, ऑफिस शोधा (उदा. S-34, 201)...',
    wheelchairFriendly: 'व्हीलचेअर-सुलभ (फक्त लिफ्ट)',
    scanCheckpoint: 'चेकपॉइंट स्कॅन करा',
    checkpointHint: 'तुमचे सध्याचे स्थान सिंक करण्यासाठी कोणताही कॉरिडॉर किंवा प्रवेश QR स्कॅन करा.',
    onRouteSynced: 'मार्गावरील चेकपॉइंट सिंक झाला',
    offRouteRerouted: 'नवीन ठिकाणाहून मार्ग पुन्हा तयार केला',
    previousStep: 'मागील टप्पा',
    nextStep: 'पुढील टप्पा',
    distanceLabel: 'चालण्याचे अंतर',
    estTimeLabel: 'अंदाजे वेळ',
    guideTitle: 'SCET गाईड',
    guideWelcome: 'SCET मध्ये आपले स्वागत आहे! तुम्हाला कुठे जायचे आहे?',
    guideSelectDest: 'तुमचा इनडोअर मार्ग तयार करण्यासाठी वर्ग, लॅब किंवा ऑफिस निवडा.',
    guideRouteReady: 'तुमचा मार्ग तयार आहे. फ्लोअर मॅपवर हायलाइट केलेल्या मार्गाचे अनुसरण करा.',
    guideFollowPath: 'तुमच्या पुढील चेकपॉइंटकडे हायलाइट केलेल्या कॉरिडॉरने चला.',
    guideStairs: 'कृपया पायऱ्यांच्या दिशेने पुढे जा.',
    guideLift: 'कृपया लिफ्टच्या दिशेने पुढे जा.',
    guideContinue: 'तुमच्या गंतव्यस्थानाकडे पुढे जा.',
    arrivedHeading: 'तुम्ही पोहोचला आहात!',
    arrivedMessage: 'अभिनंदन! तुम्ही SCET नागपूर येथे तुमच्या गंतव्यस्थानावर पोहोचला आहात.',
    verifiedDest: 'पडताळलेले गंतव्यस्थान',
    backToHome: 'मुख्यपृष्ठावर परत जा',
    findAnother: 'दुसरी खोली शोधा',
    mismatchTitle: 'चुकीचे गंतव्यस्थान स्कॅन झाले',
    mismatchHint: 'हा QR कोड दुसऱ्या खोलीचा आहे. तुमच्या सध्याच्या ठिकाणाहून पुन्हा मार्ग काढा किंवा खोली क्रमांक तपासा.',
    speakLabel: 'ऐका',
    muteLabel: 'म्यूट',
  },
};

function isValidLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'hi' || value === 'mr';
}

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isValidLanguage(stored) ? stored : 'en';
  } catch {
    return 'en';
  }
}

export function setStoredLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    window.dispatchEvent(new CustomEvent<Language>(LANG_CHANGE_EVENT, { detail: lang }));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function useLanguage(): {
  lang: Language;
  setLang: (l: Language) => void;
  t: typeof translations['en'];
} {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    setLangState(getStoredLanguage());

    const handleCustomChange = (e: Event) => {
      const next = (e as CustomEvent<Language>).detail;
      if (isValidLanguage(next)) {
        setLangState(next);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && isValidLanguage(e.newValue)) {
        setLangState(e.newValue);
      }
    };

    window.addEventListener(LANG_CHANGE_EVENT, handleCustomChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(LANG_CHANGE_EVENT, handleCustomChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    setStoredLanguage(nextLang);
  }, []);

  return {
    lang,
    setLang,
    t: translations[lang],
  };
}

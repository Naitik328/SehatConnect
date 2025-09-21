import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          navbar: {
            intro: "Intro",
            about: "About",
            services: "Services",
            action: "Action",
            getStarted: "Get Started",
          },
          intro: {
            heading: "Building Pathways to a Healthier Tomorrow",
description: "Rynex Tech Valley empowers rural and semi-urban communities through AI-driven\nmultilingual healthcare solutions, delivering preventive care, vaccination awareness,\nand real-time outbreak alerts across India.",
          },
          about: {
            heading:
              "Transforming Rural Healthcare with AI-Powered Multilingual Chatbots, Real-Time Alerts, and Accessible Digital Awareness",
            description:
              "SehatConnect is an AI-powered multilingual healthcare chatbot designed to bridge the gap between medical knowledge and rural or semi-urban communities. It provides simple, reliable information on preventive healthcare, common disease symptoms, and vaccination schedules in local languages, ensuring accessibility for all. By integrating with government health databases, SehatConnect delivers accurate updates and sends real-time outbreak alerts to keep communities informed and safe. Accessible via web, WhatsApp, and SMS, the platform empowers individuals with timely knowledge, fosters awareness, and strengthens public health at the grassroots level.",
          },
          action: {
            heading: "Experience SehatConnect in Action",
          },
          login: {
            welcome: "Welcome to SehatConnect",
            google: "Continue with Google",
            email: "Login with Email",
          },

          
        },
      },
      hi: {
        translation: {
          navbar: {
            intro: "परिचय",
            about: "हमारे बारे में",
            services: "सेवाएं",
            action: "कार्रवाई",
            getStarted: "शुरू करें",
          },
          intro: {
            heading: "एक स्वस्थ कल की ओर रास्ते बनाना",
            description:
              "राइनैक्स टेक वैली ग्रामीण और अर्ध-शहरी समुदायों को एआई-आधारित बहुभाषी स्वास्थ्य समाधान प्रदान करके सशक्त बनाता है, जिससे निवारक देखभाल, टीकाकरण जागरूकता और भारत भर में वास्तविक समय प्रकोप अलर्ट मिलता है।",
          },
          about: {
            heading:
              "एआई-पावर्ड बहुभाषी चैटबॉट, रियल-टाइम अलर्ट और सुलभ डिजिटल जागरूकता के साथ ग्रामीण स्वास्थ्य देखभाल का रूपांतरण",
            description:
              "सेहतकनेक्ट एक एआई-संचालित बहुभाषी स्वास्थ्य चैटबॉट है जिसे चिकित्सा ज्ञान और ग्रामीण या अर्ध-शहरी समुदायों के बीच की खाई को पाटने के लिए डिज़ाइन किया गया है। यह निवारक स्वास्थ्य देखभाल, सामान्य रोग लक्षण और टीकाकरण समय-सारणी पर सरल, विश्वसनीय जानकारी प्रदान करता है। सरकारी स्वास्थ्य डेटाबेस के साथ एकीकरण करके, सेहतकनेक्ट सटीक अपडेट प्रदान करता है और समुदायों को सूचित और सुरक्षित रखने के लिए वास्तविक समय प्रकोप अलर्ट भेजता है। वेब, व्हाट्सएप और एसएमएस के माध्यम से सुलभ, यह प्लेटफ़ॉर्म व्यक्तियों को समय पर ज्ञान से सशक्त बनाता है, जागरूकता को बढ़ावा देता है और जमीनी स्तर पर सार्वजनिक स्वास्थ्य को मजबूत करता है।",
          },
          action: {
            heading: "कार्रवाई में सेहतकनेक्ट का अनुभव करें",
          },
          login: {
            welcome: "सेहतकनेक्ट में आपका स्वागत है",
            google: "गूगल से जारी रखें",
            email: "ईमेल से लॉगिन करें",
          },
           sidebar: {
      previousChat: "पिछली बातचीत",
      chat1: "गोद लेने के लाभ का वर्णन करें...",
      chat2: "वर्तमान वेबसाइट की सूची बनाएं...",
      chat3: "निम्नलिखित वाक्य संक्षिप्त करें...",
      chat4: "पोस्ट मॉडर्न क्या करेगा इसका वर्णन करें...",
      username: "जॉन डो",
    },
    // MainChat
    mainChat: {
      newChat: "+ नई चैट",
      greeting: "सुप्रभात, जॉन",
      assist: "मैं आपकी ",
      assistHighlight: "कैसे मदद कर सकता हूँ",
      today: " आज?",
      and: " और ",
      symptomSentence: "मुझे {{joined}} की समस्या है। इसके लिए कुछ दवाइयाँ सुझाएँ।",
      inputPlaceholder: "मुझसे कुछ भी पूछें...",
    },
    symptoms: {
      fever: "बुखार",
      cough: "खांसी",
      headache: "सिरदर्द",
      soreThroat: "गले में खराश",
      fatigue: "थकान",
      shortBreath: "सांस लेने में तकलीफ",
      lossSmell: "सूंघने की क्षमता का नुकसान",
      bodyAches: "शरीर में दर्द",
      runnyNose: "नाक बहना",
      nausea: "मतली",
    },
        },
      },
    },
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
  });

export default i18n;

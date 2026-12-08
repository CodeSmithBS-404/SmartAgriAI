import type { Language, NavTab } from "./types";

export const LANGUAGE_LABELS: Record<Language, { native: string; code: string; speechLang: string }> = {
  en: { native: "English", code: "EN", speechLang: "en-IN" },
  hi: { native: "हिन्दी", code: "HI", speechLang: "hi-IN" },
  bn: { native: "বাংলা", code: "BN", speechLang: "bn-IN" },
};

export interface Translations {
  appName: string;
  tagline: string;
  nav: Record<NavTab, string>;
  liveMode: string;
  demoMode: string;
  locationLabel: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  dashboard: {
    subtitle: string;
    soilHealthScore: string;
    moistureRainRisk: string;
    activeCropStage: string;
    topMarketPrice: string;
    forecastTitle: string;
    forecastSubtitle: string;
    sprayStatus: string;
    irrigationStatus: string;
    quickActionsTitle: string;
    scanLeafBtn: string;
    scanLeafDesc: string;
    cropAdviceBtn: string;
    cropAdviceDesc: string;
    askAiBtn: string;
    askAiDesc: string;
    marketBtn: string;
    marketDesc: string;
    good: string;
    caution: string;
    avoid: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadSubtitle: string;
    takePhoto: string;
    browseFiles: string;
    sampleLeavesTitle: string;
    analyzeBtn: string;
    analyzing: string;
    confidence: string;
    severity: string;
    symptomsTitle: string;
    organicTab: string;
    chemicalTab: string;
    preventionTab: string;
    dosageCaution: string;
    saveHistory: string;
    saved: string;
    askFollowup: string;
    emptyStateTitle: string;
    emptyStateDesc: string;
  };
  advisor: {
    title: string;
    subtitle: string;
    presetsLabel: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    ph: string;
    rainfall: string;
    temperature: string;
    soilType: string;
    season: string;
    generateBtn: string;
    generating: string;
    soilHealthChartTitle: string;
    topCropsTitle: string;
    match: string;
    yieldPerAcre: string;
    waterReq: string;
    estRoi: string;
    fertilizerTimelineTitle: string;
    savePlanBtn: string;
    planSaved: string;
  };
  chat: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    listening: string;
    voiceNotSupported: string;
    readAloud: string;
    stopReading: string;
    quickPromptsTitle: string;
    clearChat: string;
  };
  market: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    trendTitle: string;
    profitEstimatorTitle: string;
    selectCrop: string;
    acreage: string;
    inputCost: string;
    estYield: string;
    grossRevenue: string;
    netProfit: string;
    profitMargin: string;
  };
  history: {
    title: string;
    subtitle: string;
    farmProfileTitle: string;
    farmerName: string;
    farmName: string;
    acreage: string;
    primaryCrop: string;
    cropStage: string;
    saveProfile: string;
    profileSaved: string;
    savedScansTitle: string;
    savedPlansTitle: string;
    noScans: string;
    noPlans: string;
    viewDetails: string;
    delete: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: "AgriSmart AI",
    tagline: "Precision Farming Co-Pilot",
    nav: {
      dashboard: "Dashboard",
      scanner: "Leaf Scanner",
      advisor: "Crop Advisor",
      chat: "AI Agronomist",
      market: "Mandi & Profit",
      history: "History & Profile",
    },
    liveMode: "Live API",
    demoMode: "Smart Demo",
    locationLabel: "Location",
    greetingMorning: "Good Morning",
    greetingAfternoon: "Good Afternoon",
    greetingEvening: "Good Evening",
    dashboard: {
      subtitle: "Real-time field intelligence, weather spray advisories, and market pulse.",
      soilHealthScore: "Soil Health Score",
      moistureRainRisk: "Rain / Moisture Risk",
      activeCropStage: "Active Crop Stage",
      topMarketPrice: "Top Mandi Price",
      forecastTitle: "5-Day Weather & Spray Suitability",
      forecastSubtitle: "Temperature, humidity, and rain probability with field operation windows",
      sprayStatus: "Spray",
      irrigationStatus: "Irrigate",
      quickActionsTitle: "Quick Field Actions",
      scanLeafBtn: "Scan a Leaf",
      scanLeafDesc: "Detect blight, blast & nutrient stress via AI vision",
      cropAdviceBtn: "Get Crop Advice",
      cropAdviceDesc: "Optimize NPK ratios & top-performing seasonal crops",
      askAiBtn: "Ask AI Agronomist",
      askAiDesc: "Voice-enabled guidance in English, Hindi & Bengali",
      marketBtn: "Check Mandi Prices",
      marketDesc: "Live price trends & instant acreage profit estimator",
      good: "Good",
      caution: "Caution",
      avoid: "Avoid",
    },
    scanner: {
      title: "AI Leaf & Pest Disease Scanner",
      subtitle: "Upload a leaf photo, capture from camera, or test instantly with sample crop leaves.",
      uploadTitle: "Drop a leaf image here",
      uploadSubtitle: "Supports JPG, PNG, WEBP up to 10MB",
      takePhoto: "Camera Capture",
      browseFiles: "Browse Image",
      sampleLeavesTitle: "One-Click Sample Leaves",
      analyzeBtn: "Run AI Diagnosis",
      analyzing: "Scanning cellular lesions & patterns...",
      confidence: "Model Confidence",
      severity: "Severity",
      symptomsTitle: "Visual Symptoms Detected",
      organicTab: "Organic Treatment",
      chemicalTab: "Chemical Treatment",
      preventionTab: "Prevention Steps",
      dosageCaution: "Safety & Dosage Caution",
      saveHistory: "Save to Scan History",
      saved: "Saved to History",
      askFollowup: "Ask AI Follow-up",
      emptyStateTitle: "Ready for Leaf Diagnostics",
      emptyStateDesc: "Select a sample leaf or upload your own crop photo to generate a full treatment report.",
    },
    advisor: {
      title: "Precision Crop, Soil & Fertilizer Advisor",
      subtitle: "Tune soil NPK, pH, and climate parameters or apply a preset to get tailored crop and fertilizer schedules.",
      presetsLabel: "Quick Soil Presets",
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)",
      potassium: "Potassium (K)",
      ph: "Soil pH",
      rainfall: "Expected Rainfall",
      temperature: "Avg Temperature",
      soilType: "Soil Type",
      season: "Cropping Season",
      generateBtn: "Generate Agronomic Plan",
      generating: "Analyzing soil chemistry & crop suitability...",
      soilHealthChartTitle: "Current NPK vs. Optimal Agronomic Range (kg/ha)",
      topCropsTitle: "Top 3 Recommended Crops",
      match: "Match",
      yieldPerAcre: "Est. Yield / Acre",
      waterReq: "Water Need",
      estRoi: "Est. ROI",
      fertilizerTimelineTitle: "Fertilizer & Soil Amendment Schedule",
      savePlanBtn: "Save Crop Plan",
      planSaved: "Plan Saved",
    },
    chat: {
      title: "Voice-Enabled Multilingual AI Agronomist",
      subtitle: "Ask field questions by typing or speaking. Replies adapt to your selected language.",
      placeholder: "Ask about leaf spots, irrigation, soil pH, or organic pest control...",
      send: "Send",
      listening: "Listening... speak now",
      voiceNotSupported: "Voice input requires a Chromium/Edge/Safari browser with SpeechRecognition.",
      readAloud: "Read Aloud",
      stopReading: "Stop",
      quickPromptsTitle: "Quick Agronomist Prompts",
      clearChat: "Clear Chat",
    },
    market: {
      title: "Mandi Market Prices & Profit Calculator",
      subtitle: "Compare regional mandi benchmarks, 7-day price momentum, and calculate net farm profit.",
      searchPlaceholder: "Search crop or mandi...",
      allCategories: "All Crops",
      trendTitle: "7-Day Mandi Price Trend (₹ / Quintal)",
      profitEstimatorTitle: "Quick Profit Estimator",
      selectCrop: "Select Crop",
      acreage: "Farm Area (Acres)",
      inputCost: "Expected Input Cost (₹ / Acre)",
      estYield: "Estimated Yield",
      grossRevenue: "Gross Revenue",
      netProfit: "Estimated Net Profit",
      profitMargin: "Profit Margin",
    },
    history: {
      title: "Scan History & Farm Profile",
      subtitle: "Manage your farm configuration and review saved AI leaf diagnoses and crop plans.",
      farmProfileTitle: "Farm Profile",
      farmerName: "Farmer / Agronomist Name",
      farmName: "Farm Name",
      acreage: "Total Acreage",
      primaryCrop: "Primary Active Crop",
      cropStage: "Current Growth Stage",
      saveProfile: "Save Profile",
      profileSaved: "Profile Updated",
      savedScansTitle: "Saved Leaf Diagnoses",
      savedPlansTitle: "Saved Crop & Soil Plans",
      noScans: "No saved leaf scans yet. Run a scan in Leaf Scanner and click Save.",
      noPlans: "No saved crop plans yet. Generate a plan in Crop Advisor and click Save.",
      viewDetails: "Inspect",
      delete: "Delete",
    },
  },
  hi: {
    appName: "AgriSmart AI",
    tagline: "स्मार्ट कृषि सहायक",
    nav: {
      dashboard: "डैशबोर्ड",
      scanner: "पत्ती स्कैनर",
      advisor: "फसल सलाहकार",
      chat: "AI कृषि विशेषज्ञ",
      market: "मंडी और लाभ",
      history: "इतिहास और प्रोफ़ाइल",
    },
    liveMode: "लाइव API",
    demoMode: "स्मार्ट डेमो",
    locationLabel: "स्थान",
    greetingMorning: "सुप्रभात",
    greetingAfternoon: "नमस्कार",
    greetingEvening: "शुभ संध्या",
    dashboard: {
      subtitle: "रीयल-टाइम खेत विश्लेषण, मौसम छिड़काव सलाह और मंडी भाव।",
      soilHealthScore: "मृदा स्वास्थ्य स्कोर",
      moistureRainRisk: "वर्षा / नमी जोखिम",
      activeCropStage: "वर्तमान फसल चरण",
      topMarketPrice: "शीर्ष मंडी भाव",
      forecastTitle: "5-दिवसीय मौसम और छिड़काव उपयुक्तता",
      forecastSubtitle: "तापमान, आर्द्रता, वर्षा संभावना और खेत कार्य मार्गदर्शन",
      sprayStatus: "छिड़काव",
      irrigationStatus: "सिंचाई",
      quickActionsTitle: "त्वरित खेत कार्य",
      scanLeafBtn: "पत्ती स्कैन करें",
      scanLeafDesc: "AI विज़न से रोग और पोषक कमी पहचानें",
      cropAdviceBtn: "फसल सलाह लें",
      cropAdviceDesc: "NPK संतुलन और मौसमी सर्वोत्तम फसल चुनें",
      askAiBtn: "AI विशेषज्ञ से पूछें",
      askAiDesc: "अंग्रेज़ी, हिन्दी और बांग्ला में वॉयस सहायता",
      marketBtn: "मंडी भाव देखें",
      marketDesc: "7-दिन का ट्रेंड और प्रति एकड़ लाभ कैलकुलेटर",
      good: "उत्तम",
      caution: "सावधानी",
      avoid: "टालें",
    },
    scanner: {
      title: "AI पत्ती एवं कीट रोग स्कैनर",
      subtitle: "पत्ती की फोटो अपलोड करें, कैमरे से लें, या सैंपल पत्ती से तुरंत जांचें।",
      uploadTitle: "पत्ती की छवि यहाँ छोड़ें",
      uploadSubtitle: "JPG, PNG, WEBP (10MB तक)",
      takePhoto: "कैमरा खोलें",
      browseFiles: "फ़ोटो चुनें",
      sampleLeavesTitle: "एक-क्लिक सैंपल पत्तियाँ",
      analyzeBtn: "AI जांच शुरू करें",
      analyzing: "पत्ती के धब्बों और लक्षणों का विश्लेषण...",
      confidence: "विश्वसनीयता",
      severity: "गंभीरता",
      symptomsTitle: "पहचाने गए दृश्य लक्षण",
      organicTab: "जैविक उपचार",
      chemicalTab: "रासायनिक उपचार",
      preventionTab: "रोकथाम के उपाय",
      dosageCaution: "सुरक्षा और मात्रा चेतावनी",
      saveHistory: "इतिहास में सहेजें",
      saved: "इतिहास में सहेजा गया",
      askFollowup: "AI से आगे पूछें",
      emptyStateTitle: "पत्ती जांच के लिए तैयार",
      emptyStateDesc: "पूर्ण उपचार रिपोर्ट पाने के लिए सैंपल पत्ती चुनें या फ़ोटो अपलोड करें।",
    },
    advisor: {
      title: "सटीक फसल, मिट्टी और उर्वरक सलाहकार",
      subtitle: "मिट्टी के NPK, pH और मौसम मानदंड सेट करें या प्रीसेट चुनें।",
      presetsLabel: "त्वरित मिट्टी प्रीसेट",
      nitrogen: "नाइट्रोजन (N)",
      phosphorus: "फॉस्फोरस (P)",
      potassium: "पोटाश (K)",
      ph: "मिट्टी का pH",
      rainfall: "अपेक्षित वर्षा",
      temperature: "औसत तापमान",
      soilType: "मिट्टी का प्रकार",
      season: "फसल मौसम",
      generateBtn: "कृषि योजना बनाएं",
      generating: "मिट्टी रसायन और फसल उपयुक्तता का विश्लेषण...",
      soilHealthChartTitle: "वर्तमान NPK बनाम आदर्श सीमा (kg/ha)",
      topCropsTitle: "शीर्ष 3 अनुशंसित फसलें",
      match: "उपयुक्तता",
      yieldPerAcre: "अनुमानित उपज / एकड़",
      waterReq: "पानी की आवश्यकता",
      estRoi: "अनुमानित ROI",
      fertilizerTimelineTitle: "उर्वरक और मिट्टी सुधार समय-सारणी",
      savePlanBtn: "योजना सहेजें",
      planSaved: "योजना सहेजी गई",
    },
    chat: {
      title: "वॉयस-सक्षम बहुभाषी AI कृषि विशेषज्ञ",
      subtitle: "बोलकर या लिखकर खेती के सवाल पूछें। आपकी चुनी हुई भाषा में उत्तर मिलेगा।",
      placeholder: "धान की पत्तियों के धब्बे, सिंचाई या जैविक कीट नियंत्रण के बारे में पूछें...",
      send: "भेजें",
      listening: "सुन रहे हैं... अभी बोलें",
      voiceNotSupported: "वॉयस इनपुट के लिए Chrome या Edge ब्राउज़र उपयोग करें।",
      readAloud: "सुनें",
      stopReading: "रोकें",
      quickPromptsTitle: "त्वरित प्रश्न",
      clearChat: "चैट साफ़ करें",
    },
    market: {
      title: "मंडी बाजार भाव और लाभ कैलकुलेटर",
      subtitle: "मंडी भाव, 7-दिन का ट्रेंड देखें और शुद्ध कृषि लाभ की गणना करें।",
      searchPlaceholder: "फसल या मंडी खोजें...",
      allCategories: "सभी फसलें",
      trendTitle: "7-दिवसीय मंडी भाव ट्रेंड (₹ / क्विंटल)",
      profitEstimatorTitle: "त्वरित लाभ अनुमानक",
      selectCrop: "फसल चुनें",
      acreage: "खेत क्षेत्रफल (एकड़)",
      inputCost: "अनुमानित लागत (₹ / एकड़)",
      estYield: "अनुमानित उपज",
      grossRevenue: "कुल आय",
      netProfit: "अनुमानित शुद्ध लाभ",
      profitMargin: "लाभ मार्जिन",
    },
    history: {
      title: "स्कैन इतिहास और खेत प्रोफ़ाइल",
      subtitle: "अपने खेत की जानकारी अपडेट करें और सहेजी गई जांच रिपोर्ट देखें।",
      farmProfileTitle: "खेत प्रोफ़ाइल",
      farmerName: "किसान / कृषिविद का नाम",
      farmName: "खेत का नाम",
      acreage: "कुल रकबा (एकड़)",
      primaryCrop: "मुख्य सक्रिय फसल",
      cropStage: "वर्तमान वृद्धि चरण",
      saveProfile: "प्रोफ़ाइल सहेजें",
      profileSaved: "प्रोफ़ाइल अपडेट हुई",
      savedScansTitle: "सहेजी गई पत्ती जांच",
      savedPlansTitle: "सहेजी गई फसल योजनाएं",
      noScans: "अभी कोई पत्ती स्कैन सहेजा नहीं गया है।",
      noPlans: "अभी कोई फसल योजना सहेजी नहीं गई है।",
      viewDetails: "देखें",
      delete: "हटाएं",
    },
  },
  bn: {
    appName: "AgriSmart AI",
    tagline: "স্মার্ট কৃষি সহায়ক",
    nav: {
      dashboard: "ড্যাশবোর্ড",
      scanner: "পাতা স্ক্যানার",
      advisor: "ফসল পরামর্শ",
      chat: "AI কৃষিবিদ",
      market: "মান্ডি ও লাভ",
      history: "ইতিহাস ও প্রোফাইল",
    },
    liveMode: "লাইভ API",
    demoMode: "স্মার্ট ডেমো",
    locationLabel: "অবস্থান",
    greetingMorning: "সুপ্রভাত",
    greetingAfternoon: "নমস্কার",
    greetingEvening: "শুভ সন্ধ্যা",
    dashboard: {
      subtitle: "রিয়েল-টাইম মাঠের তথ্য, আবহাওয়া ও স্প্রে পরামর্শ এবং বাজার দর।",
      soilHealthScore: "মাটির স্বাস্থ্য স্কোর",
      moistureRainRisk: "বৃষ্টি / আর্দ্রতা ঝুঁকি",
      activeCropStage: "সক্রিয় ফসলের ধাপ",
      topMarketPrice: "সেরা মান্ডি দর",
      forecastTitle: "৫-দিনের আবহাওয়া ও স্প্রে উপযোগিতা",
      forecastSubtitle: "তাপমাত্রা, আর্দ্রতা, বৃষ্টির সম্ভাবনা ও মাঠের কাজের নির্দেশিকা",
      sprayStatus: "স্প্রে",
      irrigationStatus: "সেচ",
      quickActionsTitle: "দ্রুত মাঠের কাজ",
      scanLeafBtn: "পাতা স্ক্যান করুন",
      scanLeafDesc: "AI ভিশনে রোগ ও পুষ্টির অভাব শনাক্ত করুন",
      cropAdviceBtn: "ফসলের পরামর্শ নিন",
      cropAdviceDesc: "NPK অনুপাত ও মৌসুমি সেরা ফসল নির্ধারণ করুন",
      askAiBtn: "AI কৃষিবিদকে জিজ্ঞাসা",
      askAiDesc: "ইংরেজি, হিন্দি ও বাংলায় ভয়েস সহায়তা",
      marketBtn: "বাজার দর দেখুন",
      marketDesc: "৭-দিনের দামের ট্রেন্ড ও একর প্রতি লাভ হিসাব",
      good: "ভালো",
      caution: "সতর্কতা",
      avoid: "এড়িয়ে চলুন",
    },
    scanner: {
      title: "AI পাতা ও পোকামাকড় রোগ স্ক্যানার",
      subtitle: "পাতার ছবি আপলোড করুন, ক্যামেরায় তুলুন বা স্যাম্পল পাতায় এক ক্লিকে পরীক্ষা করুন।",
      uploadTitle: "পাতার ছবি এখানে রাখুন",
      uploadSubtitle: "JPG, PNG, WEBP (সর্বোচ্চ 10MB)",
      takePhoto: "ক্যামেরা খুলুন",
      browseFiles: "ছবি বাছুন",
      sampleLeavesTitle: "এক-ক্লিক স্যাম্পল পাতা",
      analyzeBtn: "AI রোগ নির্ণয় করুন",
      analyzing: "পাতার দাগ ও কোষীয় লক্ষণ বিশ্লেষণ চলছে...",
      confidence: "নির্ভরযোগ্যতা",
      severity: "তীব্রতা",
      symptomsTitle: "শনাক্তকৃত লক্ষণ",
      organicTab: "জৈব চিকিৎসা",
      chemicalTab: "রাসায়নিক চিকিৎসা",
      preventionTab: "প্রতিরোধের উপায়",
      dosageCaution: "নিরাপত্তা ও মাত্রা সতর্কতা",
      saveHistory: "ইতিহাসে সংরক্ষণ",
      saved: "সংরক্ষিত হয়েছে",
      askFollowup: "AI-কে আরও জিজ্ঞাসা",
      emptyStateTitle: "রোগ নির্ণয়ের জন্য প্রস্তুত",
      emptyStateDesc: "সম্পূর্ণ চিকিৎসা রিপোর্ট পেতে একটি স্যাম্পল পাতা বাছুন বা ছবি আপলোড করুন।",
    },
    advisor: {
      title: "নির্ভুল ফসল, মাটি ও সার পরামর্শদাতা",
      subtitle: "মাটির NPK, pH এবং জলবায়ু সেট করুন বা দ্রুত প্রিসেট ব্যবহার করুন।",
      presetsLabel: "দ্রুত মাটির প্রিসেট",
      nitrogen: "নাইট্রোজেন (N)",
      phosphorus: "ফসফরাস (P)",
      potassium: "পটাশিয়াম (K)",
      ph: "মাটির pH",
      rainfall: "সম্ভাব্য বৃষ্টিপাত",
      temperature: "গড় তাপমাত্রা",
      soilType: "মাটির ধরন",
      season: "ফসলের মৌসুম",
      generateBtn: "কৃষি পরিকল্পনা তৈরি করুন",
      generating: "মাটির গুণাগুণ ও ফসলের উপযোগিতা বিশ্লেষণ...",
      soilHealthChartTitle: "বর্তমান NPK বনাম আদর্শ সীমা (kg/ha)",
      topCropsTitle: "শীর্ষ ৩টি সুপারিশকৃত ফসল",
      match: "মিল",
      yieldPerAcre: "সম্ভাব্য ফলন / একর",
      waterReq: "জলের চাহিদা",
      estRoi: "সম্ভাব্য ROI",
      fertilizerTimelineTitle: "সার ও মাটি সংশোধনের সময়সূচী",
      savePlanBtn: "পরিকল্পনা সংরক্ষণ",
      planSaved: "সংরক্ষিত হয়েছে",
    },
    chat: {
      title: "ভয়েস-সক্ষম বহুভাষিক AI কৃষিবিদ",
      subtitle: "টাইপ করে বা কথা বলে প্রশ্ন করুন। নির্বাচিত ভাষায় উত্তর পাবেন।",
      placeholder: "ধানের পাতায় দাগ, সেচ বা জৈব কীটনাশক সম্পর্কে জিজ্ঞাসা করুন...",
      send: "পাঠান",
      listening: "শুনছি... এখন বলুন",
      voiceNotSupported: "ভয়েস ইনপুটের জন্য Chrome বা Edge ব্রাউজার ব্যবহার করুন।",
      readAloud: "শুনুন",
      stopReading: "থামান",
      quickPromptsTitle: "দ্রুত প্রশ্ন",
      clearChat: "চ্যাট মুছুন",
    },
    market: {
      title: "মান্ডি বাজার দর ও লাভ ক্যালকুলেটর",
      subtitle: "আঞ্চলিক বাজার দর, ৭-দিনের ট্রেন্ড দেখুন এবং নিট লাভ হিসাব করুন।",
      searchPlaceholder: "ফসল বা মান্ডি খুঁজুন...",
      allCategories: "সব ফসল",
      trendTitle: "৭-দিনের মান্ডি দর ট্রেন্ড (₹ / কুইন্টাল)",
      profitEstimatorTitle: "দ্রুত লাভ হিসাব",
      selectCrop: "ফসল বাছুন",
      acreage: "জমির পরিমাণ (একর)",
      inputCost: "সম্ভাব্য খরচ (₹ / একর)",
      estYield: "সম্ভাব্য ফলন",
      grossRevenue: "মোট আয়",
      netProfit: "সম্ভাব্য নিট লাভ",
      profitMargin: "লাভের হার",
    },
    history: {
      title: "স্ক্যান ইতিহাস ও খামার প্রোফাইল",
      subtitle: "আপনার খামারের তথ্য হালনাগাদ করুন এবং সংরক্ষিত রিপোর্ট দেখুন।",
      farmProfileTitle: "খামার প্রোফাইল",
      farmerName: "কৃষক / কৃষিবিদের নাম",
      farmName: "খামারের নাম",
      acreage: "মোট জমি (একর)",
      primaryCrop: "প্রধান ফসল",
      cropStage: "বর্তমান বৃদ্ধির ধাপ",
      saveProfile: "প্রোফাইল সংরক্ষণ",
      profileSaved: "প্রোফাইল আপডেট হয়েছে",
      savedScansTitle: "সংরক্ষিত পাতার স্ক্যান",
      savedPlansTitle: "সংরক্ষিত ফসল পরিকল্পনা",
      noScans: "এখনো কোনো পাতার স্ক্যান সংরক্ষিত নেই।",
      noPlans: "এখনো কোনো ফসল পরিকল্পনা সংরক্ষিত নেই।",
      viewDetails: "দেখুন",
      delete: "মুছুন",
    },
  },
};

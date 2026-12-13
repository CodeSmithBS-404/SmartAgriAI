import type { Language, NavTab } from "./types";

export const LANGUAGE_LABELS: Record<
  Language,
  { native: string; code: string; speechLang: string }
> = {
  en: { native: "English", code: "EN", speechLang: "en-IN" },
  hi: { native: "हिन्दी", code: "HI", speechLang: "hi-IN" },
  bn: { native: "বাংলা", code: "BN", speechLang: "bn-IN" },
};

export interface Translations {
  appName: string;
  tagline: string;
  nav: Record<NavTab, string> & {
    mobileHome: string;
    mobileScanner: string;
    mobileMandi: string;
    mobileStorage: string;
    mobileChat: string;
    mobileProfile: string;
  };
  liveMode: string;
  demoMode: string;
  locationLabel: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  common: {
    backToDashboard: string;
    signOut: string;
    retry: string;
    refresh: string;
    sync: string;
    search: string;
    apply: string;
    clear: string;
    open: string;
    offlineBanner: string;
    switchToLight: string;
    switchToDark: string;
    languageSwitched: string;
    acres: string;
    acreShort: string;
    quintals: string;
    quintalShort: string;
    dismiss: string;
    farmerFallback: string;
  };
  location: {
    globalPlaceholder: string;
    searchPlaceholder: string;
    gpsButtonTitle: string;
    detectMyLocation: string;
    noMatch: string;
    gpsUnavailable: string;
    gpsResolveFailed: string;
    gpsDenied: string;
    currentLocationLabel: string;
  };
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
    storageBtn: string;
    storageDesc: string;
    good: string;
    caution: string;
    avoid: string;
    weatherUnavailable: string;
    useCurrentLocation: string;
    topCropPrefix: string;
    analyzeSoil: string;
    analyzeSoilDesc: string;
    risk24h: string;
    humidityLabel: string;
    windLabel: string;
    waitingWeather: string;
    allIndiaTag: string;
    liveTag: string;
    feedTag: string;
    viewMandiPrices: string;
    viewMandiDesc: string;
    fieldAdvisories: string;
    sprayWindowTitle: string;
    sprayWindowSubtitle: string;
    safeToSpray: string;
    avoidSpraying: string;
    spraySafeDesc: string;
    sprayWindDesc: string;
    sprayRainDesc: string;
    irrigationPause: string;
    irrigationPrioritize: string;
    irrigationNormal: string;
    irrigationRainDesc: string;
    irrigationHeatDesc: string;
    irrigationNormalDesc: string;
    syncWeatherPrompt: string;
    quickActionsDivider: string;
    weatherUnavailableTitle: string;
    tempChartLabel: string;
    humidityChartLabel: string;
    rainProbChartLabel: string;
    avgTempChartLabel: string;
    today: string;
    tomorrow: string;
    steadyTrend: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadSubtitle: string;
    compressionHint: string;
    takePhoto: string;
    scanCameraBtn: string;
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
    removeImage: string;
    noImagePlaceholder: string;
    notPlantBadge: string;
    nonPlantTitle: string;
    tryAnotherPhoto: string;
    geminiVisionAi: string;
    shareWhatsApp: string;
    copyPlan: string;
    copiedPlan: string;
    copiedToast: string;
    copyFailedToast: string;
    invalidImageError: string;
    compressError: string;
    imageTooLargeError: string;
    sampleTomatoLabel: string;
    sampleTomatoHint: string;
    sampleRiceLabel: string;
    sampleRiceHint: string;
    sampleWheatLabel: string;
    sampleWheatHint: string;
    shareHeader: string;
    shareCrop: string;
    shareCondition: string;
    shareDiagnosis: string;
    shareSeverity: string;
    shareConfidence: string;
    shareSummary: string;
    shareSymptoms: string;
    shareOrganic: string;
    shareChemical: string;
    shareCaution: string;
    sharePrevention: string;
    dropzoneBadge: string;
    fileReadyBadge: string;
    scanStep1: string;
    scanStep2: string;
    scanStep3: string;
    tabDiagnosis: string;
    tabTreatment: string;
    tabPrevention: string;
    healthStatusHealthy: string;
    scanAnotherLeaf: string;
    clearAndReset: string;
    scanHistoryTitle: string;
    scanHistorySubtitle: string;
    scanHistoryEmpty: string;
    viewReport: string;
    deleteScan: string;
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
    regionPrefix: string;
    presetAlluvial: string;
    presetAcidic: string;
    presetLowN: string;
    soilAlluvial: string;
    soilClay: string;
    soilSandy: string;
    soilBlack: string;
    soilRed: string;
    seasonKharif: string;
    seasonRabi: string;
    seasonZaid: string;
    emptyTitle: string;
    emptyDesc: string;
    scoreLabel: string;
    currentLabel: string;
    optimalLabel: string;
    soilAmendmentTitle: string;
    nitrogenShort: string;
    phosphorusShort: string;
    potassiumShort: string;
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
    translateChat: string;
    translating: string;
    translatedSuccess: string;
    readyTitle: string;
    readyDesc: string;
    geminiAi: string;
    thinking: string;
    speakQuery: string;
  };
  market: {
    title: string;
    subtitle: string;
    liveSubtitle: string;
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
    allIndiaLocation: string;
    liveFeedBadge: string;
    refreshPrices: string;
    nonIndiaBanner: string;
    allIndiaOption: string;
    districtPlaceholder: string;
    commodityPlaceholder: string;
    marketPlaceholder: string;
    cachedFallbackNotice: string;
    tryLive: string;
    colCommodity: string;
    colMandiState: string;
    colMinMax: string;
    colModalPrice: string;
    noRecordsPrefix: string;
    noRecordsSuffix: string;
    trend7dTitle: string;
    trendRangeTitle: string;
    reportingFor: string;
    minModalMaxDesc: string;
    modalPriceLegend: string;
    maxPriceLegend: string;
    minLegend: string;
    modalLegend: string;
    maxLegend: string;
    selectRecordsChart: string;
    autoPopulated: string;
    cropNameLabel: string;
    modalPriceInputLabel: string;
    yieldInputLabel: string;
    totalInputCost: string;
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
    fullNameLabel: string;
    fullNamePlaceholder: string;
    defaultCityLabel: string;
    locationPlaceholder: string;
    preferredLangLabel: string;
    supabaseCloud: string;
    langEn: string;
    langHi: string;
    langBn: string;
  };
  inactivity: {
    title: string;
    description: string;
    signOutNow: string;
    stayLoggedIn: string;
  };
  auth: {
    loginTagline: string;
    signInHeading: string;
    signInDesc: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    signInBtn: string;
    noAccount: string;
    createAccountLink: string;
    inactiveNotice: string;
    signupTagline: string;
    createAccountHeading: string;
    createAccountDesc: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    farmLocationLabel: string;
    optionalLabel: string;
    locationPlaceholder: string;
    passwordHint: string;
    createAccountBtn: string;
    haveAccount: string;
    signInLink: string;
    confirmEmailTitle: string;
    confirmEmailDesc: string;
    goToSignIn: string;
    errInvalidCredentials: string;
    errEmailNotConfirmed: string;
    errTooManyRequests: string;
    errAlreadyExists: string;
    errPasswordLength: string;
    errSignInGeneric: string;
    errSignUpGeneric: string;
    showcaseBadge: string;
    showcaseHeading: string;
    showcaseDesc: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    backHome: string;
  };
  storage: {
    title: string;
    subtitle: string;
    engineTitle: string;
    engineSubtitle: string;
    cropLabel: string;
    customCropPlaceholder: string;
    quantityLabel: string;
    currentPriceLabel: string;
    autoFilledHint: string;
    storageAccessLabel: string;
    accessNone: string;
    accessShed: string;
    accessCold: string;
    analyzeBtn: string;
    analyzingBtn: string;
    confidenceLabel: string;
    seasonalTrendLabel: string;
    perishabilityLabel: string;
    weatherImpactLabel: string;
    profitComparisonTitle: string;
    sellNowLabel: string;
    sellNowNetLabel: string;
    storeLabel: string;
    projectedPriceLabel: string;
    storageCostLabel: string;
    shrinkageLabel: string;
    projectedNetLabel: string;
    netGainLabel: string;
    idealConditionsTitle: string;
    tempLabel: string;
    humidityLabel: string;
    shelfLifeLabel: string;
    storageTipsLabel: string;
    emptyStateTitle: string;
    emptyStateDesc: string;
    finderTitle: string;
    finderSubtitle: string;
    refreshFacilities: string;
    searchGoogleMaps: string;
    directionsBtn: string;
    getDirections: string;
    kmAway: string;
    noOverpassResults: string;
    yourFarmLocation: string;
    recenterLocation: string;
    loadingMap: string;
    facilitiesFound: string;
    useLiveGps: string;
    gpsLocating: string;
    detectingLiveLocation: string;
    detectingLiveLocationDesc: string;
    exactGpsBadge: string;
    liveLocationLabel: string;
    customPinBadge: string;
    approxLocationBadge: string;
    dragOrTapHint: string;
    radiusLabel: string;
    kmUnit: string;
    statusOpenNow: string;
    statusClosedNow: string;
    statusTempClosed: string;
    statusCheckHours: string;
    checkOnGoogleMaps: string;
    searchMoreGoogleMaps: string;
    gpsPermissionDenied: string;
    gpsUnavailable: string;
    catColdStorage: string;
    catWarehouse: string;
    catAgroHub: string;
    mandiCompareTitle: string;
    mandiCompareSubtitle: string;
    transportCostLabel: string;
    bestMarketBadge: string;
    colMarket: string;
    colModalRate: string;
    colGross: string;
    colTransport: string;
    colNetTakeHome: string;
    noMandiMatches: string;
    schemesTitle: string;
    schemesSubtitle: string;
    schemeMidhTitle: string;
    schemeMidhBadge: string;
    schemeMidhDesc: string;
    schemeMidhBullets: string;
    schemeAifTitle: string;
    schemeAifBadge: string;
    schemeAifDesc: string;
    schemeAifBullets: string;
    schemePmksyTitle: string;
    schemePmksyBadge: string;
    schemePmksyDesc: string;
    schemePmksyBullets: string;
    schemeEnamTitle: string;
    schemeEnamBadge: string;
    schemeEnamDesc: string;
    schemeEnamSteps: string;
    cropsPotato: string;
    cropsOnion: string;
    cropsTomato: string;
    cropsRice: string;
    cropsWheat: string;
    cropsMango: string;
    cropsCauliflower: string;
    cropsApple: string;
    citySearchPlaceholder: string;
    searchCityBtn: string;
    searchingCity: string;
    showingCityBadge: string;
    backToLiveGps: string;
    cityNotFound: string;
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
      storage: "Post-Harvest & Storage",
      history: "History & Profile",
      mobileHome: "Home",
      mobileScanner: "Scanner",
      mobileMandi: "Mandi",
      mobileStorage: "Storage",
      mobileChat: "AI Chat",
      mobileProfile: "Profile",
    },
    liveMode: "Live API",
    demoMode: "Smart Demo",
    locationLabel: "Location",
    greetingMorning: "Good Morning",
    greetingAfternoon: "Good Afternoon",
    greetingEvening: "Good Evening",
    common: {
      backToDashboard: "Back to Dashboard",
      signOut: "Sign Out",
      retry: "Retry",
      refresh: "Refresh",
      sync: "Sync",
      search: "Search",
      apply: "Apply",
      clear: "Clear",
      open: "Open",
      offlineBanner: "You are offline — showing last cached data",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
      languageSwitched: "Language switched to {lang}",
      acres: "acres",
      acreShort: "ac",
      quintals: "Quintals",
      quintalShort: "qtl",
      dismiss: "Dismiss notification",
      farmerFallback: "Farmer",
    },
    location: {
      globalPlaceholder: "Global location (Weather & Feed)...",
      searchPlaceholder: "Search city, town, or PIN (e.g. Patna, 734001)",
      gpsButtonTitle: "Use Current Location",
      detectMyLocation: "Detect My Location",
      noMatch:
        'No matching location found for "{query}". Try a nearby town, city, or 6-digit PIN code.',
      gpsUnavailable: "Browser GPS is unavailable — please search your city above.",
      gpsResolveFailed:
        "Detected GPS coordinates, but could not resolve city name. Please search manually.",
      gpsDenied:
        "Location permission declined — you can search and select your city manually.",
      currentLocationLabel: "Current Location",
    },
    dashboard: {
      subtitle:
        "Real-time field intelligence, weather spray advisories, and market pulse.",
      soilHealthScore: "Soil Health Score",
      moistureRainRisk: "Rain / Moisture Risk",
      activeCropStage: "Active Crop Stage",
      topMarketPrice: "Top Mandi Price",
      forecastTitle: "5-Day Weather & Spray Suitability",
      forecastSubtitle:
        "Temperature, humidity, and rain probability with field operation windows",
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
      storageBtn: "Post-Harvest & Storage",
      storageDesc: "Sell vs. store AI advice, cold storages & schemes",
      good: "Good",
      caution: "Caution",
      avoid: "Avoid",
      weatherUnavailable: "Weather unavailable",
      useCurrentLocation: "Use Current Location",
      topCropPrefix: "Top:",
      analyzeSoil: "Analyze Soil",
      analyzeSoilDesc: "Run Crop Advisor with your NPK values",
      risk24h: "24h Risk",
      humidityLabel: "Humidity",
      windLabel: "Wind",
      waitingWeather: "Waiting for OpenWeatherMap sync",
      allIndiaTag: "All India (AGMARKNET)",
      liveTag: "Live",
      feedTag: "Feed",
      viewMandiPrices: "View Mandi Prices",
      viewMandiDesc: "Open Mandi & Profit for live AGMARKNET rates",
      fieldAdvisories: "Field Advisories",
      sprayWindowTitle: "Spray & Field Window",
      sprayWindowSubtitle:
        "Real-time agronomy guidance derived from OpenWeather wind, rain, temperature & humidity",
      safeToSpray: "Safe to Spray",
      avoidSpraying: "Avoid Spraying",
      spraySafeDesc:
        "Low wind ({wind} km/h) and low rain risk ({rain}%). Ideal window for foliar nutrients or protective spraying.",
      sprayWindDesc:
        "High wind speed ({wind} km/h > 15 km/h) will cause spray drift. Postpone spraying until calm hours.",
      sprayRainDesc:
        "Rain expected ({rain}% risk). Delay spraying so treatments are not washed off leaves.",
      irrigationPause: "Irrigation Advisory: Pause",
      irrigationPrioritize: "Irrigation Advisory: Prioritize",
      irrigationNormal: "Irrigation Advisory: Normal",
      irrigationRainDesc:
        "Rainfall probability is {rain}%. Hold irrigation to save water and prevent root waterlogging.",
      irrigationHeatDesc:
        "High heat ({temp}°C) or low humidity ({humidity}%). Irrigate early morning or after sunset to minimize evaporation.",
      irrigationNormalDesc:
        "Moderate temperature ({temp}°C) and {humidity}% humidity. Follow your crop's regular irrigation schedule.",
      syncWeatherPrompt:
        "Sync OpenWeatherMap above to unlock live spray & irrigation windows.",
      quickActionsDivider: "Quick Actions",
      weatherUnavailableTitle: "Live Weather Unavailable",
      tempChartLabel: "Temp (°C)",
      humidityChartLabel: "Humidity (%)",
      rainProbChartLabel: "Rain Prob (%)",
      avgTempChartLabel: "Avg Temp (°C)",
      today: "Today",
      tomorrow: "Tomorrow",
      steadyTrend: "Steady",
    },
    scanner: {
      title: "AI Leaf & Pest Disease Scanner",
      subtitle:
        "Upload a leaf photo, capture from camera, or test instantly with sample crop leaves.",
      uploadTitle: "Drop a leaf image here",
      uploadSubtitle: "Supports JPG, PNG, WEBP up to 10MB",
      compressionHint: "Auto-compressed to JPEG (<500 KB) for fast mobile uploads",
      takePhoto: "Camera Capture",
      scanCameraBtn: "Scan Leaf (Camera)",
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
      emptyStateDesc:
        "Select a sample leaf or upload your own crop photo to generate a full treatment report.",
      removeImage: "Remove Image",
      noImagePlaceholder: "No leaf image selected yet",
      notPlantBadge: "Not a Plant Leaf",
      nonPlantTitle: "Non-Plant Image Detected ({object})",
      tryAnotherPhoto: "Try Another Photo",
      geminiVisionAi: "Gemini Vision AI",
      shareWhatsApp: "Share on WhatsApp",
      copyPlan: "Copy Treatment Plan",
      copiedPlan: "Copied Plan",
      copiedToast: "Treatment plan copied to clipboard",
      copyFailedToast: "Could not copy automatically. Use Share on WhatsApp.",
      invalidImageError: "Please select a valid image file (JPG, PNG, WEBP).",
      compressError: "Could not compress or read the selected image.",
      imageTooLargeError: "Image is too large. Please try a smaller photo.",
      sampleTomatoLabel: "Tomato Late Blight",
      sampleTomatoHint: "Dark water-soaked lesions with pale halos",
      sampleRiceLabel: "Rice Leaf Blast",
      sampleRiceHint: "Diamond-shaped gray-centered spots",
      sampleWheatLabel: "Healthy Wheat Leaf",
      sampleWheatHint: "Vibrant chlorophyll & uniform veins",
      shareHeader: "*AgriSmart AI Leaf Diagnosis*",
      shareCrop: "Crop",
      shareCondition: "Condition Type",
      shareDiagnosis: "Diagnosis",
      shareSeverity: "Severity",
      shareConfidence: "confidence",
      shareSummary: "Summary",
      shareSymptoms: "Visual Symptoms Detected",
      shareOrganic: "Organic Treatment",
      shareChemical: "Chemical Treatment",
      shareCaution: "Caution",
      sharePrevention: "Prevention Tips",
      dropzoneBadge: "Drag & Drop • Camera • Gallery",
      fileReadyBadge: "Ready to scan",
      scanStep1: "Mapping leaf cells...",
      scanStep2: "Detecting patterns...",
      scanStep3: "Finalizing diagnosis...",
      tabDiagnosis: "Diagnosis",
      tabTreatment: "Immediate Treatment",
      tabPrevention: "Prevention Tips",
      healthStatusHealthy: "Healthy",
      scanAnotherLeaf: "Scan Another Leaf",
      clearAndReset: "Clear & Reset",
      scanHistoryTitle: "Scan History",
      scanHistorySubtitle:
        "Past leaf scans, Cloudinary photos, and treatment plans saved to your farm archive.",
      scanHistoryEmpty:
        "No saved leaf scans yet. Run a diagnosis above to automatically store the photo and treatment plan.",
      viewReport: "View Report",
      deleteScan: "Delete",
    },
    advisor: {
      title: "Precision Crop, Soil & Fertilizer Advisor",
      subtitle:
        "Tune soil NPK, pH, and climate parameters or apply a preset to get tailored crop and fertilizer schedules.",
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
      regionPrefix: "Region:",
      presetAlluvial: "Alluvial Loam",
      presetAcidic: "Acidic Clay",
      presetLowN: "Low-Nitrogen Sandy",
      soilAlluvial: "Alluvial Loam",
      soilClay: "Clay Loam",
      soilSandy: "Sandy Loam",
      soilBlack: "Black Cotton",
      soilRed: "Red Laterite",
      seasonKharif: "Kharif",
      seasonRabi: "Rabi",
      seasonZaid: "Zaid",
      emptyTitle: "Ready for Soil & Crop Analysis",
      emptyDesc:
        "Tune your N-P-K, pH, rainfall, and season parameters on the left and click {btn} to query Gemini AI.",
      scoreLabel: "Score",
      currentLabel: "Current",
      optimalLabel: "Optimal Target",
      soilAmendmentTitle: "Soil Amendment Advisory",
      nitrogenShort: "Nitrogen",
      phosphorusShort: "Phosphorus",
      potassiumShort: "Potassium",
    },
    chat: {
      title: "Voice-Enabled Multilingual AI Agronomist",
      subtitle:
        "Ask field questions by typing or speaking. Replies adapt to your selected language.",
      placeholder:
        "Ask about leaf spots, irrigation, soil pH, or organic pest control...",
      send: "Send",
      listening: "Listening... speak now",
      voiceNotSupported:
        "Voice input requires a Chromium/Edge/Safari browser with SpeechRecognition.",
      readAloud: "Read Aloud",
      stopReading: "Stop",
      quickPromptsTitle: "Quick Agronomist Prompts",
      clearChat: "Clear Chat",
      translateChat: "Translate Chat",
      translating: "Translating...",
      translatedSuccess: "Chat translated to {lang}",
      readyTitle: "AgriSmart AI Agronomist Ready",
      readyDesc:
        "Tap a quick prompt above, type a field question, or press the microphone button to speak in {lang}. All messages sync to Supabase.",
      geminiAi: "Gemini AI",
      thinking: "Thinking...",
      speakQuery: "Speak query",
    },
    market: {
      title: "Mandi Market Prices & Profit Calculator",
      subtitle:
        "Compare regional mandi benchmarks, 7-day price momentum, and calculate net farm profit.",
      liveSubtitle:
        "Live AGMARKNET wholesale prices (data.gov.in) & profit estimator.",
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
      allIndiaLocation: "All India ({location})",
      liveFeedBadge: "Live AGMARKNET Feed",
      refreshPrices: "Refresh Prices",
      nonIndiaBanner:
        "AGMARKNET Mandi prices cover Indian markets only. Showing {scope} prices while your global weather is set to {location}.",
      allIndiaOption: "All India",
      districtPlaceholder: "District (e.g. Patna)",
      commodityPlaceholder: "Commodity (e.g. Wheat)",
      marketPlaceholder: "Market / Mandi",
      cachedFallbackNotice:
        "Showing cached indicative mandi prices — AGMARKNET is temporarily unreachable.",
      tryLive: "Try Live",
      colCommodity: "Commodity",
      colMandiState: "Mandi / State",
      colMinMax: "Min – Max",
      colModalPrice: "Modal Price",
      noRecordsPrefix: "No AGMARKNET records matched these filters. Click",
      noRecordsSuffix: "to load national mandi records.",
      trend7dTitle: "AGMARKNET Arrival Date Price Trend (₹ / Quintal)",
      trendRangeTitle: "Wholesale Price Range by Market (₹ / Quintal)",
      reportingFor: "Reporting prices for {commodity}",
      minModalMaxDesc: "AGMARKNET Min / Modal / Max breakdown",
      modalPriceLegend: "Modal Price",
      maxPriceLegend: "Max Price",
      minLegend: "Min",
      modalLegend: "Modal",
      maxLegend: "Max",
      selectRecordsChart:
        "Select or load AGMARKNET records above to plot min/modal/max prices.",
      autoPopulated: "Auto-populated from {market} (₹{price}/qtl)",
      cropNameLabel: "Crop Name",
      modalPriceInputLabel: "Modal Price (₹ / Quintal)",
      yieldInputLabel: "Yield (Qtl / Acre)",
      totalInputCost: "Total Input Cost",
    },
    history: {
      title: "Scan History & Farm Profile",
      subtitle:
        "Manage your farm configuration and review saved AI leaf diagnoses and crop plans.",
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
      noScans:
        "No saved leaf scans yet. Run a scan in Leaf Scanner and click Save.",
      noPlans:
        "No saved crop plans yet. Generate a plan in Crop Advisor and click Save.",
      viewDetails: "Inspect",
      delete: "Delete",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Enter your full name",
      defaultCityLabel: "Default City / Location",
      locationPlaceholder: "e.g. Patna, Siliguri",
      preferredLangLabel: "Preferred Language",
      supabaseCloud: "Supabase Cloud",
      langEn: "English",
      langHi: "हिन्दी (Hindi)",
      langBn: "বাংলা (Bengali)",
    },
    inactivity: {
      title: "Session Expiring Soon",
      description:
        "For your farm account security, you will be automatically logged out due to inactivity in:",
      signOutNow: "Sign Out Now",
      stayLoggedIn: "Stay Logged In",
    },
    auth: {
      loginTagline: "Precision Farming Co-Pilot",
      signInHeading: "Sign in",
      signInDesc:
        "Access your farm dashboard, AI leaf diagnostics, and agronomic chat history.",
      emailLabel: "Email Address",
      emailPlaceholder: "farmer@example.com",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      showPassword: "Show password",
      hidePassword: "Hide password",
      signInBtn: "Sign In",
      noAccount: "Don't have an account?",
      createAccountLink: "Create an account",
      inactiveNotice: "You were logged out due to inactivity.",
      signupTagline: "Create Your Farm Account",
      createAccountHeading: "Create account",
      createAccountDesc:
        "Save leaf disease scans, local weather preferences, and AI agronomist chats securely.",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Rajeshwar Patel",
      farmLocationLabel: "Farm / City Location",
      optionalLabel: "(optional)",
      locationPlaceholder: "Search city, town, or PIN (e.g. Patna, 734001)",
      passwordHint: "Minimum 6 characters",
      createAccountBtn: "Create Account",
      haveAccount: "Already have an account?",
      signInLink: "Sign in",
      confirmEmailTitle: "Confirm your email address",
      confirmEmailDesc:
        "We sent a verification link to {email}. Click the link in your inbox, then sign in to open your dashboard.",
      goToSignIn: "Go to Sign In",
      errInvalidCredentials:
        "Invalid email or password. Please check your credentials and try again.",
      errEmailNotConfirmed:
        "Your email address has not been confirmed yet. Please check your inbox for the verification link.",
      errTooManyRequests:
        "Too many login attempts. Please wait a moment and try again.",
      errAlreadyExists:
        "An account with this email already exists. Please sign in instead.",
      errPasswordLength: "Password must be at least 6 characters long.",
      errSignInGeneric: "Unable to sign in right now. Please try again.",
      errSignUpGeneric: "Unable to create account right now. Please try again.",
      showcaseBadge: "Precision Botanical Intelligence",
      showcaseHeading: "Smarter harvests start with daily field clarity.",
      showcaseDesc:
        "Monitor hyper-local weather, detect leaf diseases in seconds, compare mandi rates, and plan post-harvest cold storage — all in one workspace.",
      feature1Title: "AI Leaf Scanner",
      feature1Desc: "Instant disease detection & treatment plans",
      feature2Title: "Live Mandi & Storage",
      feature2Desc: "Net profit ranking & nearby cold storages",
      feature3Title: "Multilingual Agronomist",
      feature3Desc: "Fluent guidance in English, Hindi & Bengali",
      backHome: "Back to Home",
    },
    storage: {
      title: "Post-Harvest & Cold Storage Hub",
      subtitle:
        "AI sell-vs-store timing, nearby cold storages, mandi net-profit ranking, and government subsidies.",
      engineTitle: "Sell Now vs. Store AI Recommendation",
      engineSubtitle:
        "Compare immediate sale revenue against projected stored returns after rent and shrinkage.",
      cropLabel: "Harvested Crop",
      customCropPlaceholder: "Or type crop name...",
      quantityLabel: "Quantity (Quintals)",
      currentPriceLabel: "Current Local Price (₹ / Qtl)",
      autoFilledHint: "Auto-filled from live Mandi feed ({market})",
      storageAccessLabel: "Storage Access",
      accessNone: "None",
      accessShed: "Farm Shed",
      accessCold: "Cold Storage",
      analyzeBtn: "Get Sell vs. Store Advice",
      analyzingBtn: "Analyzing market trends & storage economics...",
      confidenceLabel: "Confidence",
      seasonalTrendLabel: "Seasonal Price Trend",
      perishabilityLabel: "Perishability Risk",
      weatherImpactLabel: "Weather Impact",
      profitComparisonTitle: "Net Revenue: Sell Now vs. Store",
      sellNowLabel: "Sell Immediately",
      sellNowNetLabel: "Immediate Cash Revenue",
      storeLabel: "After {period}",
      projectedPriceLabel: "Projected Price",
      storageCostLabel: "Est. Storage Rent",
      shrinkageLabel: "Weight Shrinkage",
      projectedNetLabel: "Projected Net Revenue",
      netGainLabel: "Estimated Net Difference",
      idealConditionsTitle: "Ideal Storage Conditions",
      tempLabel: "Temperature",
      humidityLabel: "Rel. Humidity",
      shelfLifeLabel: "Max Safe Shelf Life",
      storageTipsLabel: "Post-Harvest Handling Tips",
      emptyStateTitle: "Ready to Evaluate Your Harvest",
      emptyStateDesc:
        "Select your crop, quantity, local mandi price, and storage access on the left to get an AI sell-vs-store forecast.",
      finderTitle: "Nearby Cold Storages & Warehouses",
      finderSubtitle:
        "Facilities within {radius} km of {location}",
      refreshFacilities: "Refresh",
      searchGoogleMaps: "Search Cold Storages near {city} on Google Maps",
      directionsBtn: "Directions (Google Maps)",
      getDirections: "Get Directions",
      kmAway: "{km} km away",
      noOverpassResults:
        "No cold storages were found within {radius} km in map directories. Use the Google Maps button below for full local listings.",
      yourFarmLocation: "Your Farm Location",
      recenterLocation: "Recenter on My Location",
      loadingMap: "Loading interactive map...",
      facilitiesFound: "{count} facilities within {radius} km",
      useLiveGps: "Use My Live GPS",
      gpsLocating: "Detecting GPS...",
      detectingLiveLocation: "Detecting your live location...",
      detectingLiveLocationDesc:
        "Acquiring high-accuracy GPS coordinates before loading nearby cold storages.",
      exactGpsBadge: "Live Location",
      liveLocationLabel: "Live Location",
      customPinBadge: "Custom Map Pin",
      approxLocationBadge: "Approximate City/IP Location",
      dragOrTapHint: "Drag pin or tap anywhere on the map to adjust",
      radiusLabel: "Radius:",
      kmUnit: "km",
      statusOpenNow: "Open Now",
      statusClosedNow: "Closed Now",
      statusTempClosed: "Temporarily Closed",
      statusCheckHours: "Operational • Check Hours",
      checkOnGoogleMaps: "Check on Google Maps",
      searchMoreGoogleMaps: "Search More on Google Maps",
      gpsPermissionDenied:
        "Location permission denied. Showing your saved city instead.",
      gpsUnavailable: "GPS is unavailable in this browser.",
      catColdStorage: "Cold Storage",
      catWarehouse: "Warehouse",
      catAgroHub: "Agro Hub",
      mandiCompareTitle: "Mandi Comparison & Net Take-Home Profit",
      mandiCompareSubtitle:
        "Top mandis in {state} for {crop}, ranked after transport costs.",
      transportCostLabel: "Est. Transport Cost (₹ / Quintal)",
      bestMarketBadge: "Best Market to Sell",
      colMarket: "Mandi / District",
      colModalRate: "Modal Rate",
      colGross: "Gross Value",
      colTransport: "Transport",
      colNetTakeHome: "Net Take-Home",
      noMandiMatches:
        "No matching mandi rates loaded for {crop}. Try another crop or refresh prices.",
      schemesTitle: "Post-Harvest Government Schemes & e-NAM Guide",
      schemesSubtitle:
        "Capital subsidies, low-interest infrastructure loans, and online e-NAM mandi bidding steps.",
      schemeMidhTitle: "MIDH Cold Storage Subsidy",
      schemeMidhBadge: "35% – 50% Subsidy",
      schemeMidhDesc:
        "Mission for Integrated Development of Horticulture provides credit-linked back-ended subsidies (35% in general areas, 50% in hilly/scheduled areas) for setting up cold storages and pack-houses.",
      schemeMidhBullets:
        "Covers pack-houses, pre-cooling units, and cold storage expansion.|Apply through your State Horticulture Mission portal with a bank-appraised DPR.",
      schemeAifTitle: "Agriculture Infrastructure Fund (AIF)",
      schemeAifBadge: "3% Interest Subvention",
      schemeAifDesc:
        "Medium-to-long-term debt financing for post-harvest management infrastructure including warehouses, silos, sorting units, and cold chains up to ₹2 crore.",
      schemeAifBullets:
        "3% per annum interest subvention for up to 7 years plus CGTMSE credit guarantee.|Eligible for individual farmers, FPOs, PACS, and agri-entrepreneurs.",
      schemePmksyTitle: "PMKSY Integrated Cold Chain",
      schemePmksyBadge: "Grant-in-Aid",
      schemePmksyDesc:
        "Pradhan Mantri Kisan Sampada Yojana supports farm-gate to retail integrated cold chain and value-addition infrastructure to curb post-harvest losses.",
      schemePmksyBullets:
        "Supports irradiation, ripening chambers, reefer vans, and IQF/cold rooms.|Up to 35%–50% grant-in-aid on eligible plant and machinery.",
      schemeEnamTitle: "e-NAM Online Mandi Bidding",
      schemeEnamBadge: "Pan-India Digital Market",
      schemeEnamDesc:
        "National Agriculture Market links APMC mandis on a unified electronic bidding portal for transparent price discovery and direct bank settlement.",
      schemeEnamSteps:
        "1. Register at enam.gov.in with Aadhaar, bank passbook & APMC farmer ID.|2. Bring produce to an e-NAM mandi gate for electronic lot entry.|3. Complete lab quality assaying to get a verified grade certificate.|4. Receive live bids from pan-India traders and settle payment via DBT.",
      cropsPotato: "Potato",
      cropsOnion: "Onion",
      cropsTomato: "Tomato",
      cropsRice: "Rice",
      cropsWheat: "Wheat",
      cropsMango: "Mango",
      cropsCauliflower: "Cauliflower",
      cropsApple: "Apple",
      citySearchPlaceholder: "Search any city or mandi (e.g., Patna)...",
      searchCityBtn: "Search",
      searchingCity: "Searching...",
      showingCityBadge: "Showing: {city}",
      backToLiveGps: "Back to Live GPS",
      cityNotFound: "No matching city found. Try another town or mandi name.",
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
      storage: "कटाई-पश्चात और भंडारण",
      history: "इतिहास और प्रोफ़ाइल",
      mobileHome: "होम",
      mobileScanner: "स्कैनर",
      mobileMandi: "मंडी",
      mobileStorage: "भंडारण",
      mobileChat: "AI चैट",
      mobileProfile: "प्रोफ़ाइल",
    },
    liveMode: "लाइव API",
    demoMode: "स्मार्ट डेमो",
    locationLabel: "स्थान",
    greetingMorning: "सुप्रभात",
    greetingAfternoon: "नमस्कार",
    greetingEvening: "शुभ संध्या",
    common: {
      backToDashboard: "डैशबोर्ड पर वापस जाएं",
      signOut: "साइन आउट",
      retry: "पुनः प्रयास करें",
      refresh: "रीफ़्रेश करें",
      sync: "सिंक करें",
      search: "खोजें",
      apply: "लागू करें",
      clear: "साफ़ करें",
      open: "खोलें",
      offlineBanner: "आप ऑफ़लाइन हैं — अंतिम सहेजा गया डेटा दिखाया जा रहा है",
      switchToLight: "लाइट मोड में बदलें",
      switchToDark: "डार्क मोड में बदलें",
      languageSwitched: "भाषा बदलकर {lang} कर दी गई है",
      acres: "एकड़",
      acreShort: "एकड़",
      quintals: "क्विंटल",
      quintalShort: "क्विंटल",
      dismiss: "सूचना बंद करें",
      farmerFallback: "किसान",
    },
    location: {
      globalPlaceholder: "वैश्विक स्थान (मौसम और फ़ीड)...",
      searchPlaceholder: "शहर, कस्बा या पिन कोड खोजें (जैसे Patna, 734001)",
      gpsButtonTitle: "वर्तमान स्थान का उपयोग करें",
      detectMyLocation: "मेरा स्थान पहचानें",
      noMatch:
        '"{query}" के लिए कोई स्थान नहीं मिला। कृपया नज़दीकी शहर या 6 अंकों का पिन कोड डालें।',
      gpsUnavailable: "ब्राउज़र GPS उपलब्ध नहीं है — कृपया ऊपर अपना शहर खोजें।",
      gpsResolveFailed:
        "GPS निर्देशांक मिल गए, लेकिन शहर का नाम नहीं मिला। कृपया मैन्युअल रूप से खोजें।",
      gpsDenied:
        "स्थान की अनुमति अस्वीकार की गई — आप अपना शहर ऊपर खोज सकते हैं।",
      currentLocationLabel: "वर्तमान स्थान",
    },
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
      storageBtn: "कटाई-पश्चात और भंडारण",
      storageDesc: "बेचें या स्टोर करें AI सलाह, कोल्ड स्टोरेज और योजनाएं",
      good: "उत्तम",
      caution: "सावधानी",
      avoid: "टालें",
      weatherUnavailable: "मौसम उपलब्ध नहीं",
      useCurrentLocation: "वर्तमान स्थान चुनें",
      topCropPrefix: "शीर्ष:",
      analyzeSoil: "मिट्टी जांचें",
      analyzeSoilDesc: "अपने NPK मानों के साथ फसल सलाहकार चलाएं",
      risk24h: "24 घंटे जोखिम",
      humidityLabel: "आर्द्रता",
      windLabel: "हवा",
      waitingWeather: "मौसम डेटा सिंक की प्रतीक्षा है",
      allIndiaTag: "अखिल भारतीय (AGMARKNET)",
      liveTag: "लाइव",
      feedTag: "फ़ीड",
      viewMandiPrices: "मंडी भाव देखें",
      viewMandiDesc: "लाइव AGMARKNET दरों के लिए मंडी और लाभ खोलें",
      fieldAdvisories: "खेत सलाह",
      sprayWindowTitle: "छिड़काव और खेत कार्य समय",
      sprayWindowSubtitle:
        "हवा, वर्षा, तापमान और आर्द्रता पर आधारित रीयल-टाइम कृषि मार्गदर्शन",
      safeToSpray: "छिड़काव के लिए सुरक्षित",
      avoidSpraying: "छिड़काव टालें",
      spraySafeDesc:
        "धीमी हवा ({wind} किमी/घंटा) और कम वर्षा जोखिम ({rain}%)। पत्तियों पर पोषक या सुरक्षात्मक छिड़काव के लिए उपयुक्त समय।",
      sprayWindDesc:
        "तेज़ हवा ({wind} किमी/घंटा > 15 किमी/घंटा) से दवा बह सकती है। शांत मौसम होने तक छिड़काव रोकें।",
      sprayRainDesc:
        "वर्षा की संभावना ({rain}% जोखिम) है। दवा धुलने से बचाने के लिए छिड़काव टालें।",
      irrigationPause: "सिंचाई सलाह: रोकें",
      irrigationPrioritize: "सिंचाई सलाह: प्राथमिकता दें",
      irrigationNormal: "सिंचाई सलाह: सामान्य",
      irrigationRainDesc:
        "वर्षा की संभावना {rain}% है। पानी बचाने और जलभराव से बचने के लिए सिंचाई रोकें।",
      irrigationHeatDesc:
        "अधिक गर्मी ({temp}°C) या कम नमी ({humidity}%)। वाष्पीकरण कम करने के लिए सुबह जल्दी या सूर्यास्त के बाद सिंचाई करें।",
      irrigationNormalDesc:
        "सामान्य तापमान ({temp}°C) और {humidity}% आर्द्रता। फसल की नियमित सिंचाई समय-सारणी का पालन करें।",
      syncWeatherPrompt:
        "लाइव छिड़काव और सिंचाई समय देखने के लिए ऊपर मौसम सिंक करें।",
      quickActionsDivider: "त्वरित कार्य",
      weatherUnavailableTitle: "लाइव मौसम उपलब्ध नहीं है",
      tempChartLabel: "तापमान (°C)",
      humidityChartLabel: "आर्द्रता (%)",
      rainProbChartLabel: "वर्षा संभावना (%)",
      avgTempChartLabel: "औसत तापमान (°C)",
      today: "आज",
      tomorrow: "कल",
      steadyTrend: "स्थिर",
    },
    scanner: {
      title: "AI पत्ती एवं कीट रोग स्कैनर",
      subtitle:
        "पत्ती की फोटो अपलोड करें, कैमरे से लें, या सैंपल पत्ती से तुरंत जांचें।",
      uploadTitle: "पत्ती की छवि यहाँ छोड़ें",
      uploadSubtitle: "JPG, PNG, WEBP (10MB तक)",
      compressionHint:
        "तेज़ मोबाइल अपलोड के लिए स्वचालित JPEG संपीड़न (<500 KB)",
      takePhoto: "कैमरा खोलें",
      scanCameraBtn: "पत्ती स्कैन (कैमरा)",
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
      emptyStateDesc:
        "पूर्ण उपचार रिपोर्ट पाने के लिए सैंपल पत्ती चुनें या फ़ोटो अपलोड करें।",
      removeImage: "छवि हटाएं",
      noImagePlaceholder: "अभी कोई पत्ती छवि चयनित नहीं है",
      notPlantBadge: "पौधे की पत्ती नहीं",
      nonPlantTitle: "गैर-पौधा छवि पहचानी गई ({object})",
      tryAnotherPhoto: "दूसरी फ़ोटो चुनें",
      geminiVisionAi: "Gemini विज़न AI",
      shareWhatsApp: "WhatsApp पर साझा करें",
      copyPlan: "उपचार योजना कॉपी करें",
      copiedPlan: "योजना कॉपी हो गई",
      copiedToast: "उपचार योजना क्लिपबोर्ड पर कॉपी हो गई",
      copyFailedToast:
        "स्वचालित कॉपी नहीं हो सकी। WhatsApp पर साझा करें का उपयोग करें।",
      invalidImageError: "कृपया एक मान्य छवि फ़ाइल चुनें (JPG, PNG, WEBP)।",
      compressError: "चयनित छवि को पढ़ा या संपीड़ित नहीं किया जा सका।",
      imageTooLargeError: "छवि बहुत बड़ी है। कृपया छोटी फ़ोटो चुनें।",
      sampleTomatoLabel: "टमाटर पछेती झुलसा",
      sampleTomatoHint: "हल्के घेरे वाले गहरे पानी-जैसे धब्बे",
      sampleRiceLabel: "धान ब्लास्ट रोग",
      sampleRiceHint: "बीच से भूरे हीरे के आकार के धब्बे",
      sampleWheatLabel: "स्वस्थ गेहूँ की पत्ती",
      sampleWheatHint: "चमकदार हरा रंग और समान शिराएं",
      shareHeader: "*AgriSmart AI पत्ती रोग रिपोर्ट*",
      shareCrop: "फसल",
      shareCondition: "स्थिति प्रकार",
      shareDiagnosis: "रोग पहचान",
      shareSeverity: "गंभीरता",
      shareConfidence: "विश्वसनीयता",
      shareSummary: "सारांश",
      shareSymptoms: "पहचाने गए दृश्य लक्षण",
      shareOrganic: "जैविक उपचार",
      shareChemical: "रासायनिक उपचार",
      shareCaution: "सावधानी",
      sharePrevention: "रोकथाम के उपाय",
      dropzoneBadge: "ड्रैग और ड्रॉप • कैमरा • गैलरी",
      fileReadyBadge: "स्कैन के लिए तैयार",
      scanStep1: "पत्ती की कोशिकाओं की मैपिंग...",
      scanStep2: "रोग के पैटर्न की पहचान...",
      scanStep3: "निदान रिपोर्ट तैयार हो रही है...",
      tabDiagnosis: "रोग पहचान",
      tabTreatment: "तुरंत उपचार",
      tabPrevention: "रोकथाम के उपाय",
      healthStatusHealthy: "स्वस्थ",
      scanAnotherLeaf: "दूसरी पत्ती स्कैन करें",
      clearAndReset: "रीसेट करें",
      scanHistoryTitle: "स्कैन इतिहास",
      scanHistorySubtitle:
        "आपके खेत के लिए सहेजे गए पिछले पत्ती स्कैन, फ़ोटो और उपचार योजनाएं।",
      scanHistoryEmpty:
        "अभी तक कोई सहेजा गया स्कैन नहीं है। फ़ोटो और उपचार योजना सहेजने के लिए ऊपर पत्ती स्कैन करें।",
      viewReport: "रिपोर्ट देखें",
      deleteScan: "हटाएं",
    },
    advisor: {
      title: "सटीक फसल, मिट्टी और उर्वरक सलाहकार",
      subtitle:
        "मिट्टी के NPK, pH और मौसम मानदंड सेट करें या प्रीसेट चुनें।",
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
      regionPrefix: "क्षेत्र:",
      presetAlluvial: "जलोढ़ दोमट",
      presetAcidic: "अम्लीय चिकनी मिट्टी",
      presetLowN: "कम नाइट्रोजन बलुई",
      soilAlluvial: "जलोढ़ दोमट (Alluvial Loam)",
      soilClay: "चिकनी दोमट (Clay Loam)",
      soilSandy: "बलुई दोमट (Sandy Loam)",
      soilBlack: "काली कपास मिट्टी (Black Cotton)",
      soilRed: "लाल लैटेराइट (Red Laterite)",
      seasonKharif: "खरीफ",
      seasonRabi: "रबी",
      seasonZaid: "जायद",
      emptyTitle: "मिट्टी और फसल विश्लेषण के लिए तैयार",
      emptyDesc:
        "बाईं ओर N-P-K, pH, वर्षा और मौसम चुनें तथा Gemini AI से सलाह पाने के लिए \"{btn}\" पर क्लिक करें।",
      scoreLabel: "स्कोर",
      currentLabel: "वर्तमान",
      optimalLabel: "आदर्श लक्ष्य",
      soilAmendmentTitle: "मिट्टी सुधार सलाह",
      nitrogenShort: "नाइट्रोजन",
      phosphorusShort: "फॉस्फोरस",
      potassiumShort: "पोटाश",
    },
    chat: {
      title: "वॉयस-सक्षम बहुभाषी AI कृषि विशेषज्ञ",
      subtitle:
        "बोलकर या लिखकर खेती के सवाल पूछें। आपकी चुनी हुई भाषा में उत्तर मिलेगा।",
      placeholder:
        "धान की पत्तियों के धब्बे, सिंचाई या जैविक कीट नियंत्रण के बारे में पूछें...",
      send: "भेजें",
      listening: "सुन रहे हैं... अभी बोलें",
      voiceNotSupported:
        "वॉयस इनपुट के लिए Chrome या Edge ब्राउज़र उपयोग करें।",
      readAloud: "सुनें",
      stopReading: "रोकें",
      quickPromptsTitle: "त्वरित प्रश्न",
      clearChat: "चैट साफ़ करें",
      translateChat: "चैट अनुवाद करें",
      translating: "अनुवाद हो रहा है...",
      translatedSuccess: "चैट का {lang} में अनुवाद हो गया",
      readyTitle: "AgriSmart AI कृषि विशेषज्ञ तैयार है",
      readyDesc:
        "ऊपर दिया कोई त्वरित प्रश्न चुनें, अपना सवाल लिखें, या {lang} में बोलने के लिए माइक बटन दबाएं। सभी संदेश Supabase में सहेजे जाते हैं।",
      geminiAi: "Gemini AI",
      thinking: "सोच रहा हूँ...",
      speakQuery: "बोलकर पूछें",
    },
    market: {
      title: "मंडी बाजार भाव और लाभ कैलकुलेटर",
      subtitle:
        "मंडी भाव, 7-दिन का ट्रेंड देखें और शुद्ध कृषि लाभ की गणना करें।",
      liveSubtitle:
        "लाइव AGMARKNET थोक भाव (data.gov.in) और लाभ अनुमानक।",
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
      allIndiaLocation: "अखिल भारतीय ({location})",
      liveFeedBadge: "लाइव AGMARKNET फ़ीड",
      refreshPrices: "भाव रीफ़्रेश करें",
      nonIndiaBanner:
        "AGMARKNET मंडी भाव केवल भारतीय बाजारों के लिए हैं। आपका मौसम {location} के लिए सेट है, जबकि मंडी भाव {scope} के दिखाए जा रहे हैं।",
      allIndiaOption: "संपूर्ण भारत",
      districtPlaceholder: "ज़िला (जैसे Patna)",
      commodityPlaceholder: "फसल (जैसे Wheat)",
      marketPlaceholder: "मंडी / बाजार",
      cachedFallbackNotice:
        "संकेतक मंडी भाव दिखाए जा रहे हैं — AGMARKNET से अस्थायी रूप से संपर्क नहीं हो सका।",
      tryLive: "लाइव प्रयास करें",
      colCommodity: "फसल",
      colMandiState: "मंडी / राज्य",
      colMinMax: "न्यूनतम – अधिकतम",
      colModalPrice: "औसत (मॉडल) भाव",
      noRecordsPrefix: "इन फ़िल्टर से कोई AGMARKNET रिकॉर्ड नहीं मिला। राष्ट्रीय मंडी भाव देखने के लिए",
      noRecordsSuffix: "पर क्लिक करें।",
      trend7dTitle: "AGMARKNET आवक तिथि भाव ट्रेंड (₹ / क्विंटल)",
      trendRangeTitle: "मंडी के अनुसार थोक भाव सीमा (₹ / क्विंटल)",
      reportingFor: "{commodity} के भाव दिखाए जा रहे हैं",
      minModalMaxDesc: "AGMARKNET न्यूनतम / मॉडल / अधिकतम विवरण",
      modalPriceLegend: "मॉडल भाव",
      maxPriceLegend: "अधिकतम भाव",
      minLegend: "न्यूनतम",
      modalLegend: "मॉडल",
      maxLegend: "अधिकतम",
      selectRecordsChart:
        "न्यूनतम/मॉडल/अधिकतम भाव ग्राफ़ देखने के लिए ऊपर से कोई मंडी रिकॉर्ड चुनें।",
      autoPopulated: "{market} से स्वतः भरा गया (₹{price}/क्विंटल)",
      cropNameLabel: "फसल का नाम",
      modalPriceInputLabel: "मॉडल भाव (₹ / क्विंटल)",
      yieldInputLabel: "उपज (क्विंटल / एकड़)",
      totalInputCost: "कुल इनपुट लागत",
    },
    history: {
      title: "स्कैन इतिहास और खेत प्रोफ़ाइल",
      subtitle:
        "अपने खेत की जानकारी अपडेट करें और सहेजी गई जांच रिपोर्ट देखें।",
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
      fullNameLabel: "पूरा नाम",
      fullNamePlaceholder: "अपना पूरा नाम लिखें",
      defaultCityLabel: "डिफ़ॉल्ट शहर / स्थान",
      locationPlaceholder: "जैसे Patna, Siliguri",
      preferredLangLabel: "पसंदीदा भाषा",
      supabaseCloud: "Supabase क्लाउड",
      langEn: "English (अंग्रेज़ी)",
      langHi: "हिन्दी (Hindi)",
      langBn: "বাংলা (Bengali)",
    },
    inactivity: {
      title: "सत्र जल्द समाप्त होने वाला है",
      description:
        "आपके खाते की सुरक्षा के लिए, निष्क्रियता के कारण आप इतने समय में स्वचालित रूप से लॉग आउट हो जाएंगे:",
      signOutNow: "अभी लॉग आउट करें",
      stayLoggedIn: "लॉग इन बने रहें",
    },
    auth: {
      loginTagline: "स्मार्ट कृषि सहायक",
      signInHeading: "साइन इन करें",
      signInDesc:
        "अपने खेत डैशबोर्ड, AI पत्ती जांच और कृषि विशेषज्ञ चैट इतिहास तक पहुंचें।",
      emailLabel: "ईमेल पता",
      emailPlaceholder: "farmer@example.com",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
      showPassword: "पासवर्ड दिखाएं",
      hidePassword: "पासवर्ड छिपाएं",
      signInBtn: "साइन इन करें",
      noAccount: "खाता नहीं है?",
      createAccountLink: "नया खाता बनाएं",
      inactiveNotice: "निष्क्रियता के कारण आपको लॉग आउट कर दिया गया था।",
      signupTagline: "अपना खेत खाता बनाएं",
      createAccountHeading: "खाता बनाएं",
      createAccountDesc:
        "पत्ती रोग जांच, स्थानीय मौसम प्राथमिकताएं और AI कृषि विशेषज्ञ चैट सुरक्षित रूप से सहेजें।",
      fullNameLabel: "पूरा नाम",
      fullNamePlaceholder: "राजेश्वर पटेल",
      farmLocationLabel: "खेत / शहर का स्थान",
      optionalLabel: "(वैकल्पिक)",
      locationPlaceholder: "शहर, कस्बा या पिन कोड खोजें (जैसे Patna, 734001)",
      passwordHint: "कम से कम 6 अक्षर",
      createAccountBtn: "खाता बनाएं",
      haveAccount: "पहले से खाता है?",
      signInLink: "साइन इन करें",
      confirmEmailTitle: "अपना ईमेल पता सत्यापित करें",
      confirmEmailDesc:
        "हमने {email} पर एक सत्यापन लिंक भेजा है। अपने इनबॉक्स में लिंक पर क्लिक करें, फिर साइन इन करें।",
      goToSignIn: "साइन इन पर जाएं",
      errInvalidCredentials:
        "अमान्य ईमेल या पासवर्ड। कृपया अपना विवरण जांचें और पुनः प्रयास करें।",
      errEmailNotConfirmed:
        "आपका ईमेल अभी सत्यापित नहीं हुआ है। कृपया इनबॉक्स में सत्यापन लिंक देखें।",
      errTooManyRequests:
        "बहुत अधिक लॉगिन प्रयास। कृपया कुछ क्षण प्रतीक्षा करें और पुनः प्रयास करें।",
      errAlreadyExists:
        "इस ईमेल से पहले से एक खाता मौजूद है। कृपया साइन इन करें।",
      errPasswordLength: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
      errSignInGeneric: "अभी साइन इन नहीं हो सका। कृपया पुनः प्रयास करें।",
      errSignUpGeneric: "अभी खाता नहीं बन सका। कृपया पुनः प्रयास करें।",
      showcaseBadge: "सटीक कृषि और फसल बुद्धिमत्ता",
      showcaseHeading: "सही कृषि निर्णयों से पाएं बेहतर और सुरक्षित उपज।",
      showcaseDesc:
        "स्थानीय मौसम, सेकंडों में पत्ती रोग पहचान, लाइव मंडी भाव और कोल्ड स्टोरेज योजना — सब कुछ एक ही स्थान पर।",
      feature1Title: "AI पत्ती स्कैनर",
      feature1Desc: "तुरंत रोग पहचान और उपचार योजना",
      feature2Title: "लाइव मंडी और कोल्ड स्टोरेज",
      feature2Desc: "शुद्ध लाभ तुलना और नज़दीकी कोल्ड स्टोरेज",
      feature3Title: "बहुभाषी कृषि सलाहकार",
      feature3Desc: "अंग्रेज़ी, हिन्दी और बांग्ला में सटीक सलाह",
      backHome: "होम पर लौटें",
    },
    storage: {
      title: "कटाई-पश्चात प्रबंधन एवं कोल्ड स्टोरेज",
      subtitle:
        "AI द्वारा बेचने बनाम स्टोर करने की सलाह, नज़दीकी कोल्ड स्टोरेज, मंडी शुद्ध लाभ तुलना और सरकारी योजनाएं।",
      engineTitle: "अभी बेचें बनाम स्टोर करें AI सलाहकार",
      engineSubtitle:
        "तुरंत बिक्री से मिलने वाली आय की तुलना कोल्ड स्टोरेज किराये और वजन घटने के बाद संभावित लाभ से करें।",
      cropLabel: "कटी हुई फसल",
      customCropPlaceholder: "या फसल का नाम लिखें...",
      quantityLabel: "मात्रा (क्विंटल)",
      currentPriceLabel: "वर्तमान स्थानीय भाव (₹ / क्विंटल)",
      autoFilledHint: "लाइव मंडी फ़ीड ({market}) से स्वतः भरा गया",
      storageAccessLabel: "भंडारण सुविधा",
      accessNone: "कोई नहीं",
      accessShed: "फार्म शेड",
      accessCold: "कोल्ड स्टोरेज",
      analyzeBtn: "बेचें या स्टोर करें सलाह लें",
      analyzingBtn: "बाजार रुझान और भंडारण लागत का विश्लेषण...",
      confidenceLabel: "विश्वसनीयता",
      seasonalTrendLabel: "मौसमी भाव रुझान",
      perishabilityLabel: "खराब होने का जोखिम",
      weatherImpactLabel: "मौसम का प्रभाव",
      profitComparisonTitle: "शुद्ध आय तुलना: अभी बेचें बनाम स्टोर करें",
      sellNowLabel: "तुरंत बिक्री",
      sellNowNetLabel: "तुरंत नकद आय",
      storeLabel: "{period} के बाद",
      projectedPriceLabel: "अनुमानित भाव",
      storageCostLabel: "अनुमानित भंडारण किराया",
      shrinkageLabel: "वजन में कमी",
      projectedNetLabel: "अनुमानित शुद्ध आय",
      netGainLabel: "अनुमानित शुद्ध अंतर",
      idealConditionsTitle: "आदर्श भंडारण परिस्थितियाँ",
      tempLabel: "तापमान",
      humidityLabel: "सापेक्ष आर्द्रता",
      shelfLifeLabel: "अधिकतम सुरक्षित अवधि",
      storageTipsLabel: "भंडारण और ग्रेडिंग सुझाव",
      emptyStateTitle: "अपनी उपज का मूल्यांकन करने के लिए तैयार",
      emptyStateDesc:
        "AI बिक्री बनाम भंडारण अनुमान पाने के लिए बाईं ओर फसल, मात्रा, स्थानीय भाव और भंडारण विकल्प चुनें।",
      finderTitle: "नज़दीकी कोल्ड स्टोरेज और गोदाम",
      finderSubtitle: "{location} के {radius} किमी दायरे में कोल्ड स्टोरेज केंद्र",
      refreshFacilities: "रीफ़्रेश करें",
      searchGoogleMaps: "Google Maps पर {city} के पास कोल्ड स्टोरेज खोजें",
      directionsBtn: "दिशा-निर्देश (Google Maps)",
      getDirections: "दिशा-निर्देश प्राप्त करें",
      kmAway: "{km} किमी दूर",
      noOverpassResults:
        "{radius} किमी के भीतर कोई कोल्ड स्टोरेज नहीं मिला। पूरी स्थानीय सूची के लिए नीचे Google Maps बटन का उपयोग करें।",
      yourFarmLocation: "आपका खेत स्थान",
      recenterLocation: "मेरे स्थान पर केंद्रित करें",
      loadingMap: "इंटरैक्टिव मानचित्र लोड हो रहा है...",
      facilitiesFound: "{radius} किमी में {count} केंद्र मिले",
      useLiveGps: "मेरा लाइव GPS उपयोग करें",
      gpsLocating: "GPS खोजा जा रहा है...",
      detectingLiveLocation: "आपका लाइव स्थान खोजा जा रहा है...",
      detectingLiveLocationDesc:
        "नज़दीकी कोल्ड स्टोरेज लोड करने से पहले सटीक GPS निर्देशांक प्राप्त किए जा रहे हैं।",
      exactGpsBadge: "लाइव स्थान",
      liveLocationLabel: "लाइव स्थान",
      customPinBadge: "कस्टम मानचित्र पिन",
      approxLocationBadge: "अनुमानित शहर/IP स्थान",
      dragOrTapHint: "स्थान बदलने के लिए पिन खींचें या मानचित्र पर टैप करें",
      radiusLabel: "दायरा:",
      kmUnit: "किमी",
      statusOpenNow: "अभी खुला है",
      statusClosedNow: "अभी बंद है",
      statusTempClosed: "अस्थायी रूप से बंद",
      statusCheckHours: "चालू • समय जांचें",
      checkOnGoogleMaps: "Google Maps पर देखें",
      searchMoreGoogleMaps: "Google Maps पर और खोजें",
      gpsPermissionDenied:
        "स्थान अनुमति अस्वीकृत। आपका सहेजा गया शहर दिखाया जा रहा है।",
      gpsUnavailable: "इस ब्राउज़र में GPS उपलब्ध नहीं है।",
      catColdStorage: "कोल्ड स्टोरेज",
      catWarehouse: "गोदाम",
      catAgroHub: "कृषि केंद्र",
      mandiCompareTitle: "मंडी तुलना और शुद्ध घर ले जाने वाला लाभ",
      mandiCompareSubtitle:
        "{state} में {crop} की शीर्ष मंडियाँ, परिवहन लागत घटाकर रैंक की गईं।",
      transportCostLabel: "अनुमानित परिवहन लागत (₹ / क्विंटल)",
      bestMarketBadge: "बिक्री के लिए सर्वश्रेष्ठ मंडी",
      colMarket: "मंडी / ज़िला",
      colModalRate: "मॉडल भाव",
      colGross: "कुल मूल्य",
      colTransport: "परिवहन",
      colNetTakeHome: "शुद्ध लाभ",
      noMandiMatches:
        "{crop} के लिए मंडी भाव उपलब्ध नहीं हैं। कोई अन्य फसल चुनें या भाव रीफ़्रेश करें।",
      schemesTitle: "कटाई-पश्चात सरकारी योजनाएं एवं e-NAM गाइड",
      schemesSubtitle:
        "पूंजीगत सब्सिडी, कम ब्याज बुनियादी ढांचा ऋण और ऑनलाइन e-NAM बोली चरण।",
      schemeMidhTitle: "MIDH कोल्ड स्टोरेज सब्सिडी",
      schemeMidhBadge: "35% – 50% सब्सिडी",
      schemeMidhDesc:
        "एकीकृत बागवानी विकास मिशन (MIDH) के तहत कोल्ड स्टोरेज और पैक-हाउस बनाने के लिए सामान्य क्षेत्रों में 35% और पहाड़ी/अनुसूचित क्षेत्रों में 50% तक क्रेडिट-लिंक्ड सब्सिडी मिलती है।",
      schemeMidhBullets:
        "पैक-हाउस, प्री-कूलिंग यूनिट और कोल्ड स्टोरेज विस्तार इसमें शामिल हैं।|बैंक-स्वीकृत DPR के साथ राज्य बागवानी मिशन पोर्टल से आवेदन करें।",
      schemeAifTitle: "कृषि अवसंरचना कोष (AIF)",
      schemeAifBadge: "3% ब्याज छूट",
      schemeAifDesc:
        "गोदाम, साइलो, सॉर्टिंग यूनिट और कोल्ड चेन जैसे कटाई-पश्चात ढांचे के लिए ₹2 करोड़ तक के ऋण पर मध्यम से दीर्घकालिक वित्तीय सहायता।",
      schemeAifBullets:
        "7 वर्षों तक 3% वार्षिक ब्याज अनुदान और CGTMSE क्रेडिट गारंटी।|किसान, FPO, PACS और कृषि उद्यमी पात्र हैं।",
      schemePmksyTitle: "PMKSY एकीकृत कोल्ड चेन",
      schemePmksyBadge: "अनुदान सहायता",
      schemePmksyDesc:
        "प्रधानमंत्री किसान संपदा योजना खेत से बाजार तक एकीकृत कोल्ड चेन और मूल्य संवर्धन के लिए अनुदान देती है ताकि फसल की बर्बादी कम हो।",
      schemePmksyBullets:
        "राइपनिंग चैंबर, रीफर वैन, और कोल्ड रूम के लिए सहायता।|पात्र प्लांट और मशीनरी पर 35%–50% तक अनुदान।",
      schemeEnamTitle: "e-NAM ऑनलाइन मंडी बोली",
      schemeEnamBadge: "राष्ट्रीय डिजिटल बाजार",
      schemeEnamDesc:
        "ई-नाम (e-NAM) देश की APMC मंडियों को एक ऑनलाइन प्लेटफॉर्म से जोड़ता है ताकि पारदर्शी बोली और सीधा बैंक भुगतान मिल सके।",
      schemeEnamSteps:
        "1. आधार, बैंक पासबुक और मंडी आईडी से enam.gov.in पर पंजीकरण करें।|2. उपज को e-NAM मंडी गेट पर लाकर इलेक्ट्रॉनिक लॉट एंट्री कराएं।|3. गुणवत्ता जांच (Assaying) कराकर प्रमाणित ग्रेड प्राप्त करें।|4. देशभर के व्यापारियों से लाइव बोली प्राप्त करें और DBT से भुगतान पाएं।",
      cropsPotato: "आलू (Potato)",
      cropsOnion: "प्याज़ (Onion)",
      cropsTomato: "टमाटर (Tomato)",
      cropsRice: "धान / चावल (Rice)",
      cropsWheat: "गेहूँ (Wheat)",
      cropsMango: "आम (Mango)",
      cropsCauliflower: "फूलगोभी (Cauliflower)",
      cropsApple: "सेब (Apple)",
      citySearchPlaceholder: "कोई शहर या मंडी खोजें (जैसे पटना)...",
      searchCityBtn: "खोजें",
      searchingCity: "खोज रहा है...",
      showingCityBadge: "दिखा रहा है: {city}",
      backToLiveGps: "लाइव GPS पर लौटें",
      cityNotFound: "कोई मिलता-जुलता शहर नहीं मिला। कोई अन्य नाम आज़माएं।",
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
      storage: "ফসল-পরবর্তী ও হিমঘর",
      history: "ইতিহাস ও প্রোফাইল",
      mobileHome: "হোম",
      mobileScanner: "স্ক্যানার",
      mobileMandi: "মান্ডি",
      mobileStorage: "হিমঘর",
      mobileChat: "AI চ্যাট",
      mobileProfile: "প্রোফাইল",
    },
    liveMode: "লাইভ API",
    demoMode: "স্মার্ট ডেমো",
    locationLabel: "অবস্থান",
    greetingMorning: "সুপ্রভাত",
    greetingAfternoon: "নমস্কার",
    greetingEvening: "শুভ সন্ধ্যা",
    common: {
      backToDashboard: "ড্যাশবোর্ডে ফিরে যান",
      signOut: "সাইন আউট",
      retry: "আবার চেষ্টা করুন",
      refresh: "রিফ্রেশ",
      sync: "সিঙ্ক",
      search: "খুঁজুন",
      apply: "প্রয়োগ করুন",
      clear: "মুছুন",
      open: "খুলুন",
      offlineBanner: "আপনি অফলাইনে আছেন — সর্বশেষ সংরক্ষিত তথ্য দেখানো হচ্ছে",
      switchToLight: "লাইট মোডে যান",
      switchToDark: "ডার্ক মোডে যান",
      languageSwitched: "ভাষা পরিবর্তন করে {lang} করা হয়েছে",
      acres: "একর",
      acreShort: "একর",
      quintals: "কুইন্টাল",
      quintalShort: "কুইন্টাল",
      dismiss: "বিজ্ঞপ্তি বন্ধ করুন",
      farmerFallback: "কৃষক",
    },
    location: {
      globalPlaceholder: "বৈশ্বিক অবস্থান (আবহাওয়া ও ফিড)...",
      searchPlaceholder: "শহর, এলাকা বা পিন কোড খুঁজুন (যেমন Patna, 734001)",
      gpsButtonTitle: "বর্তমান অবস্থান ব্যবহার করুন",
      detectMyLocation: "আমার অবস্থান খুঁজুন",
      noMatch:
        '"{query}"-এর জন্য কোনো অবস্থান পাওয়া যায়নি। কাছাকাছি শহর বা ৬-সংখ্যার পিন কোড দিন।',
      gpsUnavailable: "ব্রাউজার GPS উপলব্ধ নয় — অনুগ্রহ করে উপরে শহর খুঁজুন।",
      gpsResolveFailed:
        "GPS স্থানাঙ্ক পাওয়া গেছে, কিন্তু শহরের নাম নির্ণয় করা যায়নি। অনুগ্রহ করে ম্যানুয়ালি খুঁজুন।",
      gpsDenied:
        "অবস্থানের অনুমতি প্রত্যাখ্যাত হয়েছে — আপনি ম্যানুয়ালি শহর খুঁজতে পারেন।",
      currentLocationLabel: "বর্তমান অবস্থান",
    },
    dashboard: {
      subtitle:
        "রিয়েল-টাইম মাঠের তথ্য, আবহাওয়া ও স্প্রে পরামর্শ এবং বাজার দর।",
      soilHealthScore: "মাটির স্বাস্থ্য স্কোর",
      moistureRainRisk: "বৃষ্টি / আর্দ্রতা ঝুঁকি",
      activeCropStage: "সক্রিয় ফসলের ধাপ",
      topMarketPrice: "সেরা মান্ডি দর",
      forecastTitle: "৫-দিনের আবহাওয়া ও স্প্রে উপযোগিতা",
      forecastSubtitle:
        "তাপমাত্রা, আর্দ্রতা, বৃষ্টির সম্ভাবনা ও মাঠের কাজের নির্দেশিকা",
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
      storageBtn: "ফসল-পরবর্তী ও হিমঘর",
      storageDesc: "বিক্রি বনাম সংরক্ষণ AI পরামর্শ, হিমঘর ও সরকারি প্রকল্প",
      good: "ভালো",
      caution: "সতর্কতা",
      avoid: "এড়িয়ে চলুন",
      weatherUnavailable: "আবহাওয়া উপলব্ধ নয়",
      useCurrentLocation: "বর্তমান অবস্থান",
      topCropPrefix: "সেরা:",
      analyzeSoil: "মাটি পরীক্ষা",
      analyzeSoilDesc: "আপনার NPK মান দিয়ে ফসল পরামর্শদাতা চালান",
      risk24h: "২৪ ঘণ্টার ঝুঁকি",
      humidityLabel: "আর্দ্রতা",
      windLabel: "বাতাস",
      waitingWeather: "আবহাওয়া সিঙ্কের অপেক্ষায়",
      allIndiaTag: "সারা ভারত (AGMARKNET)",
      liveTag: "লাইভ",
      feedTag: "ফিড",
      viewMandiPrices: "মান্ডি দর দেখুন",
      viewMandiDesc: "লাইভ AGMARKNET দরের জন্য মান্ডি ও লাভ খুলুন",
      fieldAdvisories: "মাঠের পরামর্শ",
      sprayWindowTitle: "স্প্রে ও মাঠের কাজের সময়",
      sprayWindowSubtitle:
        "বাতাস, বৃষ্টি, তাপমাত্রা ও আর্দ্রতা থেকে প্রাপ্ত রিয়েল-টাইম কৃষি পরামর্শ",
      safeToSpray: "স্প্রে করার জন্য নিরাপদ",
      avoidSpraying: "স্প্রে এড়িয়ে চলুন",
      spraySafeDesc:
        "হালকা বাতাস ({wind} কিমি/ঘণ্টা) এবং কম বৃষ্টির ঝুঁকি ({rain}%)। পাতায় পুষ্টি বা প্রতিরক্ষামূলক স্প্রের উপযুক্ত সময়।",
      sprayWindDesc:
        "তীব্র বাতাস ({wind} কিমি/ঘণ্টা > ১৫ কিমি/ঘণ্টা) স্প্রে উড়িয়ে নিতে পারে। বাতাস কমলে স্প্রে করুন।",
      sprayRainDesc:
        "বৃষ্টির সম্ভাবনা ({rain}% ঝুঁকি) রয়েছে। ওষুধ ধুয়ে যাওয়া এড়াতে স্প্রে পিছিয়ে দিন।",
      irrigationPause: "সেচ পরামর্শ: বন্ধ রাখুন",
      irrigationPrioritize: "সেচ পরামর্শ: অগ্রাধিকার দিন",
      irrigationNormal: "সেচ পরামর্শ: স্বাভাবিক",
      irrigationRainDesc:
        "বৃষ্টির সম্ভাবনা {rain}%। জল সাশ্রয় এবং জলাবদ্ধতা এড়াতে সেচ বন্ধ রাখুন।",
      irrigationHeatDesc:
        "তীব্র তাপ ({temp}°C) বা কম আর্দ্রতা ({humidity}%)। বাষ্পীভবন কমাতে ভোরে বা সূর্যাস্তের পর সেচ দিন।",
      irrigationNormalDesc:
        "স্বাভাবিক তাপমাত্রা ({temp}°C) ও {humidity}% আর্দ্রতা। ফসলের নিয়মিত সেচ সময়সূচী অনুসরণ করুন।",
      syncWeatherPrompt:
        "লাইভ স্প্রে ও সেচের সময়সূচী দেখতে উপরে আবহাওয়া সিঙ্ক করুন।",
      quickActionsDivider: "দ্রুত কাজ",
      weatherUnavailableTitle: "লাইভ আবহাওয়া উপলব্ধ নয়",
      tempChartLabel: "তাপমাত্রা (°C)",
      humidityChartLabel: "আর্দ্রতা (%)",
      rainProbChartLabel: "বৃষ্টির সম্ভাবনা (%)",
      avgTempChartLabel: "গড় তাপমাত্রা (°C)",
      today: "আজ",
      tomorrow: "আগামীকাল",
      steadyTrend: "স্থিতিশীল",
    },
    scanner: {
      title: "AI পাতা ও পোকামাকড় রোগ স্ক্যানার",
      subtitle:
        "পাতার ছবি আপলোড করুন, ক্যামেরায় তুলুন বা স্যাম্পল পাতায় এক ক্লিকে পরীক্ষা করুন।",
      uploadTitle: "পাতার ছবি এখানে রাখুন",
      uploadSubtitle: "JPG, PNG, WEBP (সর্বোচ্চ 10MB)",
      compressionHint:
        "দ্রুত মোবাইল আপলোডের জন্য স্বয়ংক্রিয় JPEG সংকোচন (<500 KB)",
      takePhoto: "ক্যামেরা খুলুন",
      scanCameraBtn: "পাতা স্ক্যান (ক্যামেরা)",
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
      emptyStateDesc:
        "সম্পূর্ণ চিকিৎসা রিপোর্ট পেতে একটি স্যাম্পল পাতা বাছুন বা ছবি আপলোড করুন।",
      removeImage: "ছবি সরান",
      noImagePlaceholder: "এখনো কোনো পাতার ছবি নির্বাচন করা হয়নি",
      notPlantBadge: "গাছের পাতা নয়",
      nonPlantTitle: "অ-উদ্ভিদ ছবি শনাক্ত হয়েছে ({object})",
      tryAnotherPhoto: "অন্য ছবি চেষ্টা করুন",
      geminiVisionAi: "Gemini ভিশন AI",
      shareWhatsApp: "WhatsApp-এ শেয়ার করুন",
      copyPlan: "চিকিৎসা পরিকল্পনা কপি করুন",
      copiedPlan: "কপি হয়েছে",
      copiedToast: "চিকিৎসা পরিকল্পনা ক্লিপবোর্ডে কপি হয়েছে",
      copyFailedToast:
        "স্বয়ংক্রিয়ভাবে কপি করা যায়নি। WhatsApp শেয়ার ব্যবহার করুন।",
      invalidImageError: "অনুগ্রহ করে একটি বৈধ ছবির ফাইল বাছুন (JPG, PNG, WEBP)।",
      compressError: "নির্বাচিত ছবিটি পড়া বা সংকুচিত করা যায়নি।",
      imageTooLargeError: "ছবিটি অনেক বড়। অনুগ্রহ করে ছোট ছবি দিন।",
      sampleTomatoLabel: "টমেটোর লেট ব্লাইট",
      sampleTomatoHint: "হালকা বলয়যুক্ত গাঢ় জল-ভেজা দাগ",
      sampleRiceLabel: "ধানের ব্লাস্ট রোগ",
      sampleRiceHint: "মাঝে ধূসর হীরক-আকৃতির দাগ",
      sampleWheatLabel: "সুস্থ গমের পাতা",
      sampleWheatHint: "উজ্জ্বল সবুজ ও সুষম শিরা",
      shareHeader: "*AgriSmart AI পাতার রোগ নির্ণয়*",
      shareCrop: "ফসল",
      shareCondition: "অবস্থার ধরন",
      shareDiagnosis: "রোগ নির্ণয়",
      shareSeverity: "তীব্রতা",
      shareConfidence: "নির্ভরযোগ্যতা",
      shareSummary: "সারসংক্ষেপ",
      shareSymptoms: "শনাক্তকৃত লক্ষণ",
      shareOrganic: "জৈব চিকিৎসা",
      shareChemical: "রাসায়নিক চিকিৎসা",
      shareCaution: "সতর্কতা",
      sharePrevention: "প্রতিরোধের উপায়",
      dropzoneBadge: "ড্র্যাগ ও ড্রপ • ক্যামেরা • গ্যালারি",
      fileReadyBadge: "স্ক্যানের জন্য প্রস্তুত",
      scanStep1: "পাতার কোষ বিশ্লেষণ চলছে...",
      scanStep2: "রোগের ধরন শনাক্ত হচ্ছে...",
      scanStep3: "চূড়ান্ত রিপোর্ট তৈরি হচ্ছে...",
      tabDiagnosis: "রোগ নির্ণয়",
      tabTreatment: "তাৎক্ষণিক চিকিৎসা",
      tabPrevention: "প্রতিরোধের উপায়",
      healthStatusHealthy: "সুস্থ",
      scanAnotherLeaf: "অন্য পাতা স্ক্যান করুন",
      clearAndReset: "রিসেট করুন",
      scanHistoryTitle: "স্ক্যান ইতিহাস",
      scanHistorySubtitle:
        "আপনার খামারের জন্য সংরক্ষিত পূর্ববর্তী পাতার স্ক্যান, ছবি ও চিকিৎসা পরিকল্পনা।",
      scanHistoryEmpty:
        "এখনো কোনো সংরক্ষিত স্ক্যান নেই। ছবি ও চিকিৎসা পরিকল্পনা সংরক্ষণ করতে উপরে একটি পাতা স্ক্যান করুন।",
      viewReport: "রিপোর্ট দেখুন",
      deleteScan: "মুছুন",
    },
    advisor: {
      title: "নির্ভুল ফসল, মাটি ও সার পরামর্শদাতা",
      subtitle:
        "মাটির NPK, pH এবং জলবায়ু সেট করুন বা দ্রুত প্রিসেট ব্যবহার করুন।",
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
      regionPrefix: "অঞ্চল:",
      presetAlluvial: "পলি দোআঁশ",
      presetAcidic: "অম্লীয় এঁটেল",
      presetLowN: "কম নাইট্রোজেন বেলে",
      soilAlluvial: "পলি দোআঁশ (Alluvial Loam)",
      soilClay: "এঁটেল দোআঁশ (Clay Loam)",
      soilSandy: "বেলে দোআঁশ (Sandy Loam)",
      soilBlack: "কালো তুলো মাটি (Black Cotton)",
      soilRed: "লাল ল্যাটেরাইট (Red Laterite)",
      seasonKharif: "খরিফ",
      seasonRabi: "রবি",
      seasonZaid: "জায়েদ",
      emptyTitle: "মাটি ও ফসল বিশ্লেষণের জন্য প্রস্তুত",
      emptyDesc:
        "বাম দিকে N-P-K, pH, বৃষ্টিপাত ও মৌসুম ঠিক করুন এবং Gemini AI পরামর্শ পেতে \"{btn}\"-এ ক্লিক করুন।",
      scoreLabel: "স্কোর",
      currentLabel: "বর্তমান",
      optimalLabel: "আদর্শ লক্ষ্য",
      soilAmendmentTitle: "মাটি সংশোধন পরামর্শ",
      nitrogenShort: "নাইট্রোজেন",
      phosphorusShort: "ফসফরাস",
      potassiumShort: "পটাশিয়াম",
    },
    chat: {
      title: "ভয়েস-সক্ষম বহুভাষিক AI কৃষিবিদ",
      subtitle:
        "টাইপ করে বা কথা বলে প্রশ্ন করুন। নির্বাচিত ভাষায় উত্তর পাবেন।",
      placeholder:
        "ধানের পাতায় দাগ, সেচ বা জৈব কীটনাশক সম্পর্কে জিজ্ঞাসা করুন...",
      send: "পাঠান",
      listening: "শুনছি... এখন বলুন",
      voiceNotSupported:
        "ভয়েস ইনপুটের জন্য Chrome বা Edge ব্রাউজার ব্যবহার করুন।",
      readAloud: "শুনুন",
      stopReading: "থামান",
      quickPromptsTitle: "দ্রুত প্রশ্ন",
      clearChat: "চ্যাট মুছুন",
      translateChat: "চ্যাট অনুবাদ করুন",
      translating: "অনুবাদ হচ্ছে...",
      translatedSuccess: "চ্যাট {lang} ভাষায় অনুবাদ হয়েছে",
      readyTitle: "AgriSmart AI কৃষিবিদ প্রস্তুত",
      readyDesc:
        "উপরের একটি দ্রুত প্রশ্ন বাছুন, আপনার প্রশ্ন লিখুন বা {lang} ভাষায় কথা বলতে মাইক্রোফোন বোতাম চাপুন। সব বার্তা Supabase-এ সংরক্ষিত হয়।",
      geminiAi: "Gemini AI",
      thinking: "ভাবছি...",
      speakQuery: "কথা বলে প্রশ্ন করুন",
    },
    market: {
      title: "মান্ডি বাজার দর ও লাভ ক্যালকুলেটর",
      subtitle:
        "আঞ্চলিক বাজার দর, ৭-দিনের ট্রেন্ড দেখুন এবং নিট লাভ হিসাব করুন।",
      liveSubtitle:
        "লাইভ AGMARKNET পাইকারি দর (data.gov.in) ও লাভ হিসাব।",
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
      allIndiaLocation: "সারা ভারত ({location})",
      liveFeedBadge: "লাইভ AGMARKNET ফিড",
      refreshPrices: "দর রিফ্রেশ",
      nonIndiaBanner:
        "AGMARKNET মান্ডি দর শুধুমাত্র ভারতীয় বাজারের জন্য। আপনার আবহাওয়া {location}-এ সেট করা আছে, আর মান্ডি দর {scope}-এর দেখানো হচ্ছে।",
      allIndiaOption: "সারা ভারত",
      districtPlaceholder: "জেলা (যেমন Patna)",
      commodityPlaceholder: "ফসল (যেমন Wheat)",
      marketPlaceholder: "বাজার / মান্ডি",
      cachedFallbackNotice:
        "সংরক্ষিত আনুমানিক মান্ডি দর দেখানো হচ্ছে — AGMARKNET সাময়িকভাবে অনুপলব্ধ।",
      tryLive: "লাইভ চেষ্টা করুন",
      colCommodity: "ফসল",
      colMandiState: "মান্ডি / রাজ্য",
      colMinMax: "সর্বনিম্ন – সর্বোচ্চ",
      colModalPrice: "গড় (মডাল) দর",
      noRecordsPrefix: "এই ফিল্টারে কোনো AGMARKNET রেকর্ড পাওয়া যায়নি। জাতীয় মান্ডি দর দেখতে",
      noRecordsSuffix: "বোতামে ক্লিক করুন।",
      trend7dTitle: "AGMARKNET আগমনের তারিখের দামের ট্রেন্ড (₹ / কুইন্টাল)",
      trendRangeTitle: "বাজার অনুযায়ী পাইকারি দামের পরিসর (₹ / কুইন্টাল)",
      reportingFor: "{commodity}-এর বাজার দর দেখানো হচ্ছে",
      minModalMaxDesc: "AGMARKNET সর্বনিম্ন / মডাল / সর্বোচ্চ বিবরণ",
      modalPriceLegend: "মডাল দর",
      maxPriceLegend: "সর্বোচ্চ দর",
      minLegend: "সর্বনিম্ন",
      modalLegend: "মডাল",
      maxLegend: "সর্বোচ্চ",
      selectRecordsChart:
        "সর্বনিম্ন/মডাল/সর্বোচ্চ দামের চার্ট দেখতে উপরের যেকোনো মান্ডি রেকর্ড বাছুন।",
      autoPopulated: "{market} থেকে স্বয়ংক্রিয়ভাবে নেওয়া (₹{price}/কুইন্টাল)",
      cropNameLabel: "ফসলের নাম",
      modalPriceInputLabel: "মডাল দর (₹ / কুইন্টাল)",
      yieldInputLabel: "ফলন (কুইন্টাল / একর)",
      totalInputCost: "মোট খরচ",
    },
    history: {
      title: "স্ক্যান ইতিহাস ও খামার প্রোফাইল",
      subtitle:
        "আপনার খামারের তথ্য হালনাগাদ করুন এবং সংরক্ষিত রিপোর্ট দেখুন।",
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
      fullNameLabel: "পুরো নাম",
      fullNamePlaceholder: "আপনার পুরো নাম লিখুন",
      defaultCityLabel: "ডিফল্ট শহর / অবস্থান",
      locationPlaceholder: "যেমন Patna, Siliguri",
      preferredLangLabel: "পছন্দের ভাষা",
      supabaseCloud: "Supabase ক্লাউড",
      langEn: "English (ইংরেজি)",
      langHi: "हिन्दी (Hindi)",
      langBn: "বাংলা (Bengali)",
    },
    inactivity: {
      title: "সেশন শীঘ্রই শেষ হবে",
      description:
        "আপনার খামার অ্যাকাউন্টের নিরাপত্তার জন্য, নিষ্ক্রিয়তার কারণে আপনি স্বয়ংক্রিয়ভাবে লগ আউট হবেন:",
      signOutNow: "এখনই সাইন আউট করুন",
      stayLoggedIn: "লগ ইন থাকুন",
    },
    auth: {
      loginTagline: "স্মার্ট কৃষি সহায়ক",
      signInHeading: "সাইন ইন করুন",
      signInDesc:
        "আপনার খামার ড্যাশবোর্ড, AI পাতার রোগ নির্ণয় এবং কৃষিবিদের চ্যাট ইতিহাসে প্রবেশ করুন।",
      emailLabel: "ইমেল ঠিকানা",
      emailPlaceholder: "farmer@example.com",
      passwordLabel: "পাসওয়ার্ড",
      passwordPlaceholder: "আপনার পাসওয়ার্ড লিখুন",
      showPassword: "পাসওয়ার্ড দেখুন",
      hidePassword: "পাসওয়ার্ড লুকান",
      signInBtn: "সাইন ইন",
      noAccount: "অ্যাকাউন্ট নেই?",
      createAccountLink: "নতুন অ্যাকাউন্ট তৈরি করুন",
      inactiveNotice: "নিষ্ক্রিয়তার কারণে আপনি লগ আউট হয়েছিলেন।",
      signupTagline: "আপনার খামার অ্যাকাউন্ট তৈরি করুন",
      createAccountHeading: "অ্যাকাউন্ট তৈরি করুন",
      createAccountDesc:
        "পাতার রোগের স্ক্যান, স্থানীয় আবহাওয়া এবং AI কৃষিবিদের চ্যাট নিরাপদে সংরক্ষণ করুন।",
      fullNameLabel: "পুরো নাম",
      fullNamePlaceholder: "রাজেশ্বর প্যাটেল",
      farmLocationLabel: "খামার / শহরের অবস্থান",
      optionalLabel: "(ঐচ্ছিক)",
      locationPlaceholder: "শহর, এলাকা বা পিন কোড খুঁজুন (যেমন Patna, 734001)",
      passwordHint: "কমপক্ষে ৬ অক্ষর",
      createAccountBtn: "অ্যাকাউন্ট তৈরি করুন",
      haveAccount: "ইতিমধ্যেই অ্যাকাউন্ট আছে?",
      signInLink: "সাইন ইন করুন",
      confirmEmailTitle: "আপনার ইমেল ঠিকানা নিশ্চিত করুন",
      confirmEmailDesc:
        "আমরা {email}-এ একটি যাচাইকরণ লিঙ্ক পাঠিয়েছি। ইনবক্সে লিঙ্কে ক্লিক করে তারপর সাইন ইন করুন।",
      goToSignIn: "সাইন ইন-এ যান",
      errInvalidCredentials:
        "ভুল ইমেল বা পাসওয়ার্ড। অনুগ্রহ করে তথ্য যাচাই করে আবার চেষ্টা করুন।",
      errEmailNotConfirmed:
        "আপনার ইমেল এখনো নিশ্চিত করা হয়নি। অনুগ্রহ করে ইনবক্সে যাচাইকরণ লিঙ্ক দেখুন।",
      errTooManyRequests:
        "অনেকবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
      errAlreadyExists:
        "এই ইমেলে ইতিমধ্যেই একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে সাইন ইন করুন।",
      errPasswordLength: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
      errSignInGeneric: "এখন সাইন ইন করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
      errSignUpGeneric: "এখন অ্যাকাউন্ট তৈরি করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
      showcaseBadge: "নির্ভুল কৃষি ও ফসল বুদ্ধিমত্তা",
      showcaseHeading: "সঠিক কৃষি সিদ্ধান্তেই শুরু হয় সুরক্ষিত ও বেশি ফলন।",
      showcaseDesc:
        "স্থানীয় আবহাওয়া, মুহূর্তে পাতার রোগ শনাক্তকরণ, লাইভ মান্ডি দর ও হিমঘর পরিকল্পনা — সবকিছুই এক জায়গায়।",
      feature1Title: "AI পাতা স্ক্যানার",
      feature1Desc: "তাৎক্ষণিক রোগ নির্ণয় ও চিকিৎসা",
      feature2Title: "লাইভ মান্ডি ও হিমঘর",
      feature2Desc: "নিট লাভ তুলনা ও কাছাকাছি হিমঘর",
      feature3Title: "বহুভাষিক কৃষি বিশেষজ্ঞ",
      feature3Desc: "ইংরেজি, হিন্দি ও বাংলায় সঠিক পরামর্শ",
      backHome: "হোমে ফিরুন",
    },
    storage: {
      title: "ফসল-পরবর্তী ব্যবস্থাপনা ও হিমঘর",
      subtitle:
        "AI বিক্রি বনাম সংরক্ষণ পরামর্শ, কাছাকাছি হিমঘর, মান্ডি নিট লাভ তুলনা এবং সরকারি ভর্তুকি।",
      engineTitle: "এখনই বিক্রি বনাম সংরক্ষণ AI পরামর্শ",
      engineSubtitle:
        "হিমঘর ভাড়া ও ওজন হ্রাস বাদ দিয়ে বর্তমান বিক্রয় আয় ও ভবিষ্যৎ আয়ের তুলনা করুন।",
      cropLabel: "ফসল নির্বাচন",
      customCropPlaceholder: "অথবা ফসলের নাম লিখুন...",
      quantityLabel: "পরিমাণ (কুইন্টাল)",
      currentPriceLabel: "বর্তমান স্থানীয় দর (₹ / কুইন্টাল)",
      autoFilledHint: "লাইভ মান্ডি ফিড ({market}) থেকে নেওয়া",
      storageAccessLabel: "সংরক্ষণ সুবিধা",
      accessNone: "নেই",
      accessShed: "খামার শেড",
      accessCold: "হিমঘর (Cold Storage)",
      analyzeBtn: "বিক্রি বনাম সংরক্ষণ পরামর্শ নিন",
      analyzingBtn: "বাজার প্রবণতা ও সংরক্ষণ ব্যয় বিশ্লেষণ চলছে...",
      confidenceLabel: "নির্ভরযোগ্যতা",
      seasonalTrendLabel: "মৌসুমি দামের প্রবণতা",
      perishabilityLabel: "পচনশীলতার ঝুঁকি",
      weatherImpactLabel: "আবহাওয়ার প্রভাব",
      profitComparisonTitle: "নিট আয় তুলনা: এখন বিক্রি বনাম সংরক্ষণ",
      sellNowLabel: "তাৎক্ষণিক বিক্রি",
      sellNowNetLabel: "তাৎক্ষণিক নগদ আয়",
      storeLabel: "{period} পর",
      projectedPriceLabel: "সম্ভাব্য দর",
      storageCostLabel: "আনুমানিক হিমঘর ভাড়া",
      shrinkageLabel: "ওজন হ্রাস",
      projectedNetLabel: "সম্ভাব্য নিট আয়",
      netGainLabel: "সম্ভাব্য নিট পার্থক্য",
      idealConditionsTitle: "আদর্শ সংরক্ষণ পরিবেশ",
      tempLabel: "তাপমাত্রা",
      humidityLabel: "আপেক্ষিক আর্দ্রতা",
      shelfLifeLabel: "সর্বোচ্চ নিরাপদ মেয়াদ",
      storageTipsLabel: "সংরক্ষণ ও গ্রেডিং টিপস",
      emptyStateTitle: "আপনার ফসল মূল্যায়নের জন্য প্রস্তুত",
      emptyStateDesc:
        "AI বিক্রি বনাম সংরক্ষণ পূর্বাভাস পেতে বাম দিকে ফসল, পরিমাণ, স্থানীয় দর ও সংরক্ষণ সুবিধা নির্বাচন করুন।",
      finderTitle: "কাছাকাছি হিমঘর ও গুদামঘর",
      finderSubtitle: "{location}-এর {radius} কিমি ব্যাসার্ধে হিমঘর কেন্দ্র",
      refreshFacilities: "রিফ্রেশ",
      searchGoogleMaps: "Google Maps-এ {city}-এর কাছে হিমঘর খুঁজুন",
      directionsBtn: "দিকনির্দেশ (Google Maps)",
      getDirections: "দিকনির্দেশ পান",
      kmAway: "{km} কিমি দূরে",
      noOverpassResults:
        "{radius} কিমির মধ্যে মানচিত্র ডিরেক্টরিতে কোনো হিমঘর পাওয়া যায়নি। সম্পূর্ণ তালিকার জন্য নিচের Google Maps বোতামটি ব্যবহার করুন।",
      yourFarmLocation: "আপনার খামারের অবস্থান",
      recenterLocation: "আমার অবস্থানে কেন্দ্র করুন",
      loadingMap: "ইন্টারেক্টিভ মানচিত্র লোড হচ্ছে...",
      facilitiesFound: "{radius} কিমিতে {count}টি কেন্দ্র পাওয়া গেছে",
      useLiveGps: "আমার লাইভ GPS ব্যবহার করুন",
      gpsLocating: "GPS খোঁজা হচ্ছে...",
      detectingLiveLocation: "আপনার লাইভ অবস্থান শনাক্ত করা হচ্ছে...",
      detectingLiveLocationDesc:
        "কাছাকাছি হিমঘর লোড করার আগে সঠিক GPS স্থানাঙ্ক সংগ্রহ করা হচ্ছে।",
      exactGpsBadge: "লাইভ অবস্থান",
      liveLocationLabel: "লাইভ অবস্থান",
      customPinBadge: "কাস্টম ম্যাপ পিন",
      approxLocationBadge: "আনুমানিক শহর/IP অবস্থান",
      dragOrTapHint: "অবস্থান ঠিক করতে পিনটি টানুন বা মানচিত্রে ট্যাপ করুন",
      radiusLabel: "ব্যাসার্ধ:",
      kmUnit: "কিমি",
      statusOpenNow: "এখন খোলা",
      statusClosedNow: "এখন বন্ধ",
      statusTempClosed: "সাময়িকভাবে বন্ধ",
      statusCheckHours: "চালু • সময় দেখুন",
      checkOnGoogleMaps: "Google Maps-এ দেখুন",
      searchMoreGoogleMaps: "Google Maps-এ আরও খুঁজুন",
      gpsPermissionDenied:
        "অবস্থানের অনুমতি মেলেনি। সংরক্ষিত শহর দেখানো হচ্ছে।",
      gpsUnavailable: "এই ব্রাউজারে GPS উপলব্ধ নয়।",
      catColdStorage: "হিমঘর",
      catWarehouse: "গুদামঘর",
      catAgroHub: "কৃষি কেন্দ্র",
      mandiCompareTitle: "মান্ডি তুলনা ও নিট লাভ ক্যালকুলেটর",
      mandiCompareSubtitle:
        "{state}-এ {crop}-এর শীর্ষ মান্ডি, পরিবহন খরচ বাদে র‍্যাঙ্ক করা।",
      transportCostLabel: "আনুমানিক পরিবহন খরচ (₹ / কুইন্টাল)",
      bestMarketBadge: "বিক্রির জন্য সেরা মান্ডি",
      colMarket: "মান্ডি / জেলা",
      colModalRate: "মডাল দর",
      colGross: "মোট মূল্য",
      colTransport: "পরিবহন",
      colNetTakeHome: "নিট আয়",
      noMandiMatches:
        "{crop}-এর জন্য মান্ডি দর পাওয়া যায়নি। অন্য ফসল বেছে নিন বা রিফ্রেশ করুন।",
      schemesTitle: "ফসল-পরবর্তী সরকারি প্রকল্প ও e-NAM নির্দেশিকা",
      schemesSubtitle:
        "মূলধন ভর্তুকি, কম সুদে অবকাঠামো ঋণ এবং অনলাইন e-NAM নিলাম প্রক্রিয়া।",
      schemeMidhTitle: "MIDH হিমঘর ভর্তুকি",
      schemeMidhBadge: "৩৫% – ৫০% ভর্তুকি",
      schemeMidhDesc:
        "মিশন ফর ইন্টিগ্রেটেড ডেভেলপমেন্ট অব হর্টিকালচার (MIDH)-এর আওতায় হিমঘর ও প্যাক-হাউস নির্মাণে সাধারণ এলাকায় ৩৫% এবং পার্বত্য/বিশেষ এলাকায় ৫০% ভর্তুকি পাওয়া যায়।",
      schemeMidhBullets:
        "প্যাক-হাউস, প্রি-কুলিং ইউনিট ও হিমঘর সম্প্রসারণ এর অন্তর্ভুক্ত।|ব্যাংক-অনুমোদিত DPR সহ রাজ্য উদ্যানপালন পোর্টালে আবেদন করুন।",
      schemeAifTitle: "কৃষি পরিকাঠামো তহবিল (AIF)",
      schemeAifBadge: "৩% সুদ ছাড়",
      schemeAifDesc:
        "গুদাম, সাইলো, বাছাই ইউনিট ও কোল্ড চেইনের মতো ফসল-পরবর্তী অবকাঠামোর জন্য ₹২ কোটি পর্যন্ত ঋণে দীর্ঘমেয়াদি অর্থায়ন সহায়তা।",
      schemeAifBullets:
        "৭ বছর পর্যন্ত বার্ষিক ৩% সুদ ভর্তুকি ও CGTMSE ঋণ গ্যারান্টি।|কৃষক, FPO, PACS এবং কৃষি উদ্যোক্তারা আবেদনযোগ্য।",
      schemePmksyTitle: "PMKSY ইন্টিগ্রেটেড কোল্ড চেইন",
      schemePmksyBadge: "অনুদান সহায়তা",
      schemePmksyDesc:
        "প্রধানমন্ত্রী কিষান সম্পদ যোজনা খামার থেকে বাজার পর্যন্ত সংযুক্ত কোল্ড চেইন ও মূল্য সংযোজন অবকাঠামোয় অনুদান প্রদান করে।",
      schemePmksyBullets:
        "রাইপেনিং চেম্বার, রিফার ভ্যান ও কোল্ড রুমের জন্য সহায়তা।|যোগ্য যন্ত্রপাতিতে ৩৫%–৫০% পর্যন্ত অনুদান।",
      schemeEnamTitle: "e-NAM অনলাইন মান্ডি নিলাম",
      schemeEnamBadge: "জাতীয় ডিজিটাল বাজার",
      schemeEnamDesc:
        "ই-নাম (e-NAM) দেশের APMC মান্ডিগুলোকে একক ডিজিটাল পোর্টালে যুক্ত করে স্বচ্ছ দর ও সরাসরি ব্যাংক পেমেন্ট নিশ্চিত করে।",
      schemeEnamSteps:
        "১. আধার, ব্যাংক পাসবুক ও মান্ডি আইডি দিয়ে enam.gov.in-এ নিবন্ধন করুন।|২. ফসল e-NAM মান্ডি গেটে এনে ইলেকট্রনিক লট এন্ট্রি করুন।|৩. ল্যাবে গুণমান পরীক্ষা (Assaying) করে গ্রেড সনদ নিন।|৪. সারা দেশের ক্রেতাদের লাইভ বিড দেখে DBT-র মাধ্যমে টাকা পান।",
      cropsPotato: "আলু (Potato)",
      cropsOnion: "পেঁয়াজ (Onion)",
      cropsTomato: "টমেটো (Tomato)",
      cropsRice: "ধান / চাল (Rice)",
      cropsWheat: "গম (Wheat)",
      cropsMango: "আম (Mango)",
      cropsCauliflower: "ফুলকপি (Cauliflower)",
      cropsApple: "আপেল (Apple)",
      citySearchPlaceholder: "যেকোনো শহর বা মান্ডি খুঁজুন (যেমন পাটনা)...",
      searchCityBtn: "খুঁজুন",
      searchingCity: "খোঁজা হচ্ছে...",
      showingCityBadge: "দেখানো হচ্ছে: {city}",
      backToLiveGps: "লাইভ GPS-এ ফিরুন",
      cityNotFound: "মিলে যাওয়া কোনো শহর পাওয়া যায়নি। অন্য নাম দিয়ে চেষ্টা করুন।",
    },
  },
};

export type TranslationHelper = ((
  key: string,
  vars?: Record<string, string | number>
) => string) &
  Translations;

function lookupPath(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (!current || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

/**
 * Returns an object that works both as `t("section.key", vars)` (with English
 * fallback if a key is missing) and as `t.section.key`.
 */
export function createTranslator(language: Language): TranslationHelper {
  const activeDict = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const fn = (key: string, vars?: Record<string, string | number>): string => {
    const resolved =
      lookupPath(activeDict, key) ?? lookupPath(TRANSLATIONS.en, key) ?? key;
    return interpolate(resolved, vars);
  };
  return Object.assign(fn, activeDict) as TranslationHelper;
}

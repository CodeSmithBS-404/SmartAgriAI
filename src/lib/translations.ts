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
    mobileSuggestions: string;
    mobileMore: string;
    moreToolsTitle: string;
    moreSuggestionsDesc: string;
    moreKhataDesc: string;
    moreAdvisorDesc: string;
    moreStorageDesc: string;
    moreDosageDesc: string;
    moreHistoryDesc: string;
    quickPreferencesLabel: string;
    groupCore: string;
    groupIntelligence: string;
    groupMarketsOps: string;
  };
  suggestionsHub: {
    title: string;
    subtitle: string;
    tabAll: string;
    tabSell: string;
    tabStore: string;
    tabField: string;
    bestMandiLabel: string;
    priceSpreadLabel: string;
    extraProfitLabel: string;
    verdictSellNow: string;
    verdictHoldWatch: string;
    verdictHoldStorage: string;
    selloutChecklistTitle: string;
    selloutTip1: string;
    selloutTip2: string;
    selloutTip3: string;
    selloutTip4: string;
    openProfitCalcCta: string;
    storageRecTitle: string;
    perishabilityLabel: string;
    spoilageRiskLabel: string;
    riskLow: string;
    riskModerate: string;
    riskHigh: string;
    idealTempLabel: string;
    idealRhLabel: string;
    locateStorageCta: string;
    storeHoldDesc: string;
    storeSellDesc: string;
    fieldCareTitle: string;
    fieldStageAction: string;
    fieldSprayWindow: string;
    fieldDiseaseCheck: string;
    openLeafScannerCta: string;
    openCropAdvisorCta: string;
    allInsightsHeading: string;
    cropSelectorLabel: string;
    syncedActiveBadge: string;
    customCropBadge: string;
    setDashboardCropBtn: string;
    noLiveMandiNote: string;
    shelfLifeLabel: string;
    crop_onion: string;
    crop_pumpkin: string;
    crop_bitter_gourd: string;
    crop_jute: string;
    crop_brinjal: string;
    crop_banana: string;
    crop_ginger: string;
    crop_chilli: string;
    searchCropInsightsPlaceholder: string;
    searchAndAddCrop: string;
    recentCropsLabel: string;
    allSupportedCropsLabel: string;
    customCropInsightBadge: string;
    cropPlaceSearchPlaceholder: string;
    liveRateTitle: string;
    exactMandiMatch: string;
    districtApmcMatch: string;
    stateRegionalMatch: string;
    noLiveRateMatch: string;
    noLiveRateDesc: string;
    arrivalDateLabel: string;
    minMaxRangeLabel: string;
    nearbyMandisTitle: string;
    calculateProfitCta: string;
    findColdStorageCta: string;
    askCopilotRateCta: string;
    rateLookupLoading: string;
    awayKm: string;
    varietyFilterLabel: string;
    allVarieties: string;
    discoverOtherTitle: string;
    sortBestNet: string;
    sortHighestPrice: string;
    sortNearest: string;
    opportunityHighlight: string;
    mspBenchmarkLabel: string;
    aboveMsp: string;
    belowMsp: string;
    atMsp: string;
    transportAllowanceNote: string;
    estNetLabel: string;
    openDosageCalcPill: string;
    voiceListening: string;
    voiceSearchBtn: string;
    varietyEstimateNote: string;
  };
  smartSuggestions: {
    title: string;
    subtitle: string;
    tabAll: string;
    tabCropSpray: string;
    tabMandiProfit: string;
    tabStorageHealth: string;
    urgentBadge: string;
    rainSprayAlertTitle: string;
    rainSprayAlertDesc: string;
    calmSprayTitle: string;
    calmSprayDesc: string;
    cropStageTipTitle: string;
    cropStageTipDesc: string;
    irrigationTipTitle: string;
    irrigationTipDesc: string;
    mandiBestTitle: string;
    mandiBestDesc: string;
    mandiSpreadHoldTitle: string;
    mandiSpreadHoldDesc: string;
    storageCheckTitle: string;
    storageCheckDesc: string;
    latestScanFollowupTitle: string;
    latestScanFollowupDesc: string;
    noRecentScanTitle: string;
    noRecentScanDesc: string;
    ctaScanner: string;
    ctaMandi: string;
    ctaStorage: string;
    ctaAdvisor: string;
    ctaCropStage: string;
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
    offlineSnapshotBanner: string;
    switchToLight: string;
    switchToDark: string;
    languageSwitched: string;
    acres: string;
    acreShort: string;
    quintals: string;
    quintalShort: string;
    dismiss: string;
    farmerFallback: string;
    themeSwitched: string;
    lightModeName: string;
    darkModeName: string;
    loadingWorkspace: string;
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
    pendingNpk: string;
    analyzeSoilCta: string;
    npkReadyTag: string;
    rainRisk24h: string;
    highRainAlert: string;
    clearWindow: string;
    allViewFilter: string;
    sprayFocusFilter: string;
    optimalLabel: string;
    optimalSprayWindow: string;
    cautionSprayWindow: string;
    avoidSprayWindow: string;
    sprayVerdictLabel: string;
    expectedRainMm: string;
    dryWindow: string;
    peakRainPrefix: string;
    noRainPeaks: string;
    dewPointShort: string;
    gustsShort: string;
    watchWindow: string;
    clearSprayWindow: string;
  };
  sprayWindow: {
    title: string;
    subtitle: string;
    pesticideTitle: string;
    irrigationTitle: string;
    windDriftTitle: string;
    fertilizerTitle: string;
    nextBestWindow: string;
    noWindow48h: string;
    et0Label: string;
    dewPointLabel: string;
    gustsLabel: string;
    pauseIrrigation: string;
    lightIrrigation: string;
    irrigateRecommended: string;
    lowDrift: string;
    highDriftRisk: string;
    fastEvap: string;
    safeAccess: string;
    runoffRisk: string;
    safeFieldDesc: string;
    runoffRiskDesc: string;
    irrigationPauseDesc: string;
    irrigationLightDesc: string;
    irrigationIrrigateDesc: string;
    windDriftSafeDesc: string;
    windDriftHighDesc: string;
    windDriftEvapDesc: string;
    timelineTitle: string;
    nowLabel: string;
    selectedSlotTipOptimal: string;
    selectedSlotTipCaution: string;
    selectedSlotTipAvoid: string;
  };
  forecast7d: {
    title: string;
    subtitle: string;
    overviewTab: string;
    sprayFocusTab: string;
    tempRainTab: string;
    highLowLabel: string;
    rainAmountLabel: string;
    uvIndexLabel: string;
    et0DayLabel: string;
    windLabel: string;
    humidityLabel: string;
    recommendedActionLabel: string;
    actionOptimal: string;
    actionCaution: string;
    actionAvoid: string;
  };
  pestRadar: {
    radarTitle: string;
    radarSubtitle: string;
    checklistTitle: string;
    completedLabel: string;
    addTaskPlaceholder: string;
    addTaskButton: string;
    latestScanLabel: string;
    noScanYet: string;
    scanLeafNow: string;
    healthyBadge: string;
    preventionTipLabel: string;
    riskLow: string;
    riskModerate: string;
    riskHigh: string;
    triggers: {
      highHumidityRain: string;
      warmHumidCanopy: string;
      warmDryStress: string;
      coolDew: string;
      stageVulnerability: string;
      mildConditions: string;
    };
    threats: {
      leafBlast: string;
      bacterialBlight: string;
      brownPlantHopper: string;
      yellowRust: string;
      powderyMildew: string;
      wheatAphids: string;
      lateBlight: string;
      earlyBlight: string;
      potatoAphids: string;
      tomatoLateBlight: string;
      leafCurlVirus: string;
      fruitBorer: string;
      alternariaBlight: string;
      whiteRust: string;
      mustardAphids: string;
      fallArmyworm: string;
      turcicumBlight: string;
      stemBorer: string;
      blisterBlight: string;
      redSpiderMite: string;
      teaMosquitoBug: string;
    };
    tips: {
      leafBlast: string;
      bacterialBlight: string;
      brownPlantHopper: string;
      yellowRust: string;
      powderyMildew: string;
      wheatAphids: string;
      lateBlight: string;
      earlyBlight: string;
      potatoAphids: string;
      tomatoLateBlight: string;
      leafCurlVirus: string;
      fruitBorer: string;
      alternariaBlight: string;
      whiteRust: string;
      mustardAphids: string;
      fallArmyworm: string;
      turcicumBlight: string;
      stemBorer: string;
      blisterBlight: string;
      redSpiderMite: string;
      teaMosquitoBug: string;
    };
    tasks: {
      scoutLowerLeaves: string;
      clearDrainage: string;
      pauseFoliarSpray: string;
      morningSprayWindow: string;
      irrigateMorning: string;
      skipIrrigationRain: string;
      checkTopDressing: string;
      monitorAphidsSticky: string;
      checkSoilMoisture: string;
      inspectHarvestReadiness: string;
    };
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
    cameraLiveTitle: string;
    cameraLiveHint: string;
    capturePhotoBtn: string;
    switchCameraBtn: string;
    cancelCameraBtn: string;
    cameraUnavailableNotice: string;
    cameraDeniedNotice: string;
    cameraBusyNotice: string;
    cameraOpeningBtn: string;
    shareReport: string;
    scanSavedToast: string;
    savedLocalFallbackToast: string;
    scanDeletedToast: string;
    filterAll: string;
    filterHealthy: string;
    filterAttention: string;
    clarityGood: string;
    clarityLowLight: string;
    clarityBlurry: string;
    cropHintLabel: string;
    affectedPartLabel: string;
    hintAuto: string;
    partLeaf: string;
    partStem: string;
    partFruit: string;
    severityMeterLabel: string;
    compareLastScan: string;
    hideCompare: string;
    previousScanLabel: string;
    currentScanLabel: string;
    severityImproved: string;
    severityWorsened: string;
    severityUnchanged: string;
    saveSummary: string;
    newScanBtn: string;
    searchScansPlaceholder: string;
    noSavedScansShort: string;
    savedScansCount: string;
    zoomInspectLabel: string;
    cropAndPartLabel: string;
    pinScan: string;
    unpinScan: string;
    renameScan: string;
    moreScanActions: string;
    showScanSidebar: string;
    hideScanSidebar: string;
    clearAllScansBtn: string;
    confirmClearAllScans: string;
    lightboxHint: string;
    needsAttentionBadge: string;
    askCopilotMenu: string;
    downloadReportMenu: string;
    reportDownloadedToast: string;
    cameraCenterHint: string;
    cameraTorchToggle: string;
    cameraGalleryBtn: string;
    cameraRetakeBtn: string;
    cameraUsePhotoBtn: string;
    cameraReviewTitle: string;
    cameraSquareCropBtn: string;
    cameraFullFrameBtn: string;
    sprayReadyGood: string;
    sprayReadyCaution: string;
    sprayReadyDelay: string;
    sprayWeatherLoading: string;
    activeAgentLabel: string;
    dosagePerLiterLabel: string;
    dosagePerAcreLabel: string;
    intervalLabel: string;
    phiBadgeLabel: string;
    printReportBtn: string;
    openCameraBtn: string;
    uploadGalleryBtn: string;
    readySizeBadge: string;
    qualitySharpOk: string;
    qualitySharpBlur: string;
    qualityLightOk: string;
    qualityLightWarn: string;
    qualityLeafOk: string;
    qualityLeafMissing: string;
    fieldTrendTitle: string;
    fieldTrendRecurring: string;
    fieldTrendClear: string;
    trendImproving: string;
    trendRecurring: string;
    trendStable: string;
    checklistTitle: string;
    checklistIsolate: string;
    checklistFirstSpray: string;
    checklistRescan5Days: string;
    calcSprayDosageBtn: string;
    logCostKhataBtn: string;
    costLoggedKhataToast: string;
    analyzeLeafNowBtn: string;
    partRoot: string;
    hintBrinjal: string;
    spreadRiskLabel: string;
    riskLow: string;
    riskElevated: string;
    riskUrgent: string;
    rescanReminder: string;
    sortNewest: string;
    sortRisk: string;
    runAiDiagnosisArrow: string;
    compareBeforeAfter: string;
    cameraShortBtn: string;
    galleryShortBtn: string;
    changePhotoBtn: string;
    lowFoliageWarn: string;
    lowFoliageHint: string;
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
    levelLow: string;
    levelOptimal: string;
    levelHigh: string;
    phZoneAcidic: string;
    phZoneNeutral: string;
    phZoneAlkaline: string;
    syncedClimateTitle: string;
    humidityLabel: string;
    setActiveCropBtn: string;
    activeCropSetToast: string;
    soilBalanceTitle: string;
  };
  chat: {
    title: string;
    shortTitle: string;
    historyHeading: string;
    subtitle: string;
    placeholder: string;
    send: string;
    listening: string;
    voiceNotSupported: string;
    readAloud: string;
    stopReading: string;
    quickPromptsTitle: string;
    clearChat: string;
    newChat: string;
    translateChat: string;
    translating: string;
    translatedSuccess: string;
    readyTitle: string;
    readyDesc: string;
    geminiAi: string;
    thinking: string;
    speakQuery: string;
    copyAnswer: string;
    copiedToast: string;
    followUpsTitle: string;
    composerHint: string;
    catPestTitle: string;
    catPestPrompt: string;
    catFertilizerTitle: string;
    catFertilizerPrompt: string;
    catIrrigationTitle: string;
    catIrrigationPrompt: string;
    catMandiTitle: string;
    catMandiPrompt: string;
    followUp1: string;
    followUp2: string;
    followUp3: string;
    historyBtn: string;
    historyTitle: string;
    noSavedChats: string;
    clearAllHistory: string;
    deleteChat: string;
    chatDeletedToast: string;
    undoBtn: string;
    convertingChat: string;
    messagesCount: string;
    chatLanguage: string;
    searchChatsPlaceholder: string;
    shareChat: string;
    copyTranscript: string;
    shareWhatsApp: string;
    nativeShare: string;
    transcriptCopiedToast: string;
    todayGroup: string;
    prev7DaysGroup: string;
    earlierGroup: string;
    toggleHistoryPanel: string;
    clearAllBtn: string;
    confirmClearAll: string;
    savedChatsCount: string;
    shareReply: string;
    pinChat: string;
    unpinChat: string;
    renameChat: string;
    moreActions: string;
    saveRename: string;
    cancelRename: string;
    pinnedGroup: string;
    showSidebar: string;
    hideSidebar: string;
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
    unitQuintal: string;
    unitKg: string;
    perQuintalShort: string;
    perKgShort: string;
    approxPerKg: string;
    wholesaleFloorNote: string;
    modalPriceKgInputLabel: string;
    yieldKgInputLabel: string;
    transportCostLabel: string;
    estYieldKgUnit: string;
    smartSuggestionsTitle: string;
    bestMandiTitle: string;
    bestMandiDesc: string;
    bestMandiOptimal: string;
    breakEvenTitle: string;
    breakEvenDesc: string;
    coldStorageTipTitle: string;
    coldStorageHoldDesc: string;
    coldStorageSellDesc: string;
    findColdStorageCta: string;
    marginTight: string;
    marginHealthy: string;
    marginStrong: string;
    marginTipTight: string;
    marginTipHealthy: string;
    marginTipStrong: string;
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
    sessionTitle: string;
    sessionStatusActive: string;
    signedInAtLabel: string;
    lastActiveLabel: string;
    deviceLabel: string;
    idlePolicyLabel: string;
    idlePolicyStandard: string;
    idlePolicyExtended: string;
    signOutAllBtn: string;
    activeDurationLabel: string;
    storageTabScans: string;
    storageTabChats: string;
    syncCloudLocal: string;
    syncLocalOnly: string;
    syncSyncing: string;
    refreshSyncBtn: string;
    viewFullReportBtn: string;
    openChatBtn: string;
    noSavedChatsMsg: string;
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
    keepSignedIn: string;
    loggedOutNotice: string;
    signedOutAllNotice: string;
    signedOutRemotelyNotice: string;
    sessionExpiredNotice: string;
    signOutModalTitle: string;
    signOutModalSubtitle: string;
    signOutConfirmBtn: string;
    carouselMandiTitle: string;
    carouselMandiDesc: string;
    carouselVisionTitle: string;
    carouselVisionDesc: string;
    carouselWeatherTitle: string;
    carouselWeatherDesc: string;
    invalidEmailHint: string;
    pwStrengthWeak: string;
    pwStrengthFair: string;
    pwStrengthGood: string;
    pwStrengthStrong: string;
    pwRuleChars: string;
    pwRuleNumber: string;
    pwRuleSymbol: string;
    signOutAllDevicesBtn: string;
    signingOutLabel: string;
    activeForLabel: string;
    lastActivityLabel: string;
    tabSignIn: string;
    tabCreateAccount: string;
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
    quickCitiesLabel: string;
    quickLiveGps: string;
    quickCitySiliguri: string;
    quickCityPatna: string;
    quickCityKolkata: string;
  };
  cropStage: {
    cardTitle: string;
    changeBtn: string;
    advanceBtn: string;
    dayProgress: string;
    harvestIn: string;
    harvestReadyNow: string;
    nextActionLabel: string;
    cropLabel: string;
    stageLabel: string;
    sowingDateLabel: string;
    clearDateBtn: string;
    saveBtn: string;
    cancelBtn: string;
    weatherIdeal: string;
    weatherWatch: string;
    weatherProtect: string;
    updatedToast: string;
    crop_wheat: string;
    crop_rice: string;
    crop_potato: string;
    crop_tomato: string;
    crop_mustard: string;
    crop_maize: string;
    crop_tea: string;
    stage_sowing: string;
    stage_germination: string;
    stage_vegetative: string;
    stage_flowering: string;
    stage_fruiting: string;
    stage_harvest: string;
    action_sowing: string;
    action_germination: string;
    action_vegetative: string;
    action_flowering: string;
    action_fruiting: string;
    action_harvest: string;
  };
  dosageCalc: {
    title: string;
    subtitle: string;
    cropLabel: string;
    varietyLabel: string;
    areaLabel: string;
    unitLabel: string;
    unitAcre: string;
    unitBigha: string;
    unitKatha: string;
    unitHectare: string;
    bighaRegionLabel: string;
    bighaWbAssam: string;
    bighaBiharUp: string;
    bighaStandard: string;
    ureaLabel: string;
    dapLabel: string;
    mopLabel: string;
    seedRateLabel: string;
    bagsUnit: string;
    splitScheduleTitle: string;
    basalLabel: string;
    topDressLabel: string;
    estCostLabel: string;
    sendToProfitBtn: string;
    sentToProfitToast: string;
  };
  khata: {
    title: string;
    subtitle: string;
    totalSpent: string;
    totalRevenue: string;
    netProfit: string;
    roiLabel: string;
    breakEvenLabel: string;
    logSaleForBreakEven: string;
    spendingBreakdownTitle: string;
    quickAddTitle: string;
    addExpenseBtn: string;
    addSaleBtn: string;
    cropLabel: string;
    categoryLabel: string;
    quantityLabel: string;
    unitLabel: string;
    rateLabel: string;
    amountLabel: string;
    dateLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    ledgerTitle: string;
    allTab: string;
    expensesTab: string;
    salesTab: string;
    searchPlaceholder: string;
    allCropsFilter: string;
    emptyTitle: string;
    emptyDesc: string;
    exportCsvBtn: string;
    whatsappSummaryBtn: string;
    logToKhataBtn: string;
    loggedFromCalcToast: string;
    loggedFromMandiToast: string;
    entrySavedToast: string;
    entryUpdatedToast: string;
    entryDeletedToast: string;
    csvDownloadedToast: string;
    invalidAmountError: string;
    editEntryTitle: string;
    editEntryBtn: string;
    saveChangesBtn: string;
    cancelEditBtn: string;
    seasonAll: string;
    seasonKharif: string;
    seasonRabi: string;
    seasonZaid: string;
    cropBreakdownTitle: string;
    spentShort: string;
    revShort: string;
    netShort: string;
    cat_seeds: string;
    cat_fertilizer: string;
    cat_pesticide: string;
    cat_irrigation: string;
    cat_labor: string;
    cat_machinery: string;
    cat_transport: string;
    cat_storage: string;
    cat_other: string;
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
      chat: "Agri Copilot",
      market: "Mandi & Profit",
      khata: "Farm Khata",
      storage: "Post-Harvest & Storage",
      suggestions: "Suggestions",
      history: "History & Profile",
      mobileHome: "Home",
      mobileScanner: "Scan",
      mobileMandi: "Mandi",
      mobileStorage: "Storage",
      mobileChat: "Copilot",
      mobileProfile: "Profile",
      mobileSuggestions: "Insights",
      mobileMore: "More",
      moreToolsTitle: "More Tools & Farm Account",
      moreSuggestionsDesc: "Crop variety & cross-location rates",
      moreKhataDesc: "Season expense & harvest profit ledger",
      moreAdvisorDesc: "Soil NPK & crop planning",
      moreStorageDesc: "Nearby cold storages & schemes",
      moreDosageDesc: "Acre / Bigha Urea-DAP-MOP calculator",
      moreHistoryDesc: "Saved scans, chats & sessions",
      quickPreferencesLabel: "Quick Preferences",
      groupCore: "Core",
      groupIntelligence: "Intelligence",
      groupMarketsOps: "Markets & Ops",
    },
    suggestionsHub: {
      title: "Smart Agri Suggestions Hub",
      subtitle: "Live market sellout strategies, cold storage guidance & field care prioritized for your farm",
      tabAll: "All Insights",
      tabSell: "Where to Sell",
      tabStore: "Where to Store",
      tabField: "Crop & Field Care",
      bestMandiLabel: "Best Paying Mandi",
      priceSpreadLabel: "Spread vs. Lowest",
      extraProfitLabel: "Est. Extra Profit / Acre",
      verdictSellNow: "Sell Now",
      verdictHoldWatch: "Hold & Watch",
      verdictHoldStorage: "Hold in Cold Storage",
      selloutChecklistTitle: "Market Sellout Strategy Checklist",
      selloutTip1: "Grade & sort produce into uniform lots before mandi weighing to capture top modal bids.",
      selloutTip2: "Target early morning gate arrivals (6:00 AM – 8:30 AM) before peak trader auctions close.",
      selloutTip3: "Keep transport under ₹{threshold}/qtl so inter-mandi arbitrage remains net-positive.",
      selloutTip4: "Break-even alert: avoid selling below ₹{breakEvenQtl}/qtl (₹{breakEvenKg}/kg) at farm gate.",
      openProfitCalcCta: "Open Profit Calculator →",
      storageRecTitle: "Post-Harvest Storage Guidance",
      perishabilityLabel: "Perishability",
      spoilageRiskLabel: "Spoilage Risk",
      riskLow: "Low",
      riskModerate: "Moderate",
      riskHigh: "High",
      idealTempLabel: "Ideal Temp",
      idealRhLabel: "Target RH",
      locateStorageCta: "Locate Nearby Cold Storage →",
      storeHoldDesc: "Cool weather or lower market spread favors storing {crop} in temperature-controlled storage.",
      storeSellDesc: "Humidity ({humidity}%) & temperature ({temp}°C) raise spoilage risk for {crop} — pre-cool or sell early.",
      fieldCareTitle: "Crop & Field Care Priorities",
      fieldStageAction: "Active Stage Action",
      fieldSprayWindow: "Spray & Weather Window",
      fieldDiseaseCheck: "Preventive Leaf Health",
      openLeafScannerCta: "Open Leaf Scanner →",
      openCropAdvisorCta: "Open Crop Advisor →",
      allInsightsHeading: "Top Priority Insights",
      cropSelectorLabel: "Select Crop for Insights",
      syncedActiveBadge: "Synced with Dashboard Active Crop",
      customCropBadge: "Custom Crop View",
      setDashboardCropBtn: "Set as Dashboard Active Crop",
      noLiveMandiNote: "No live APMC arrivals loaded today for {crop} — showing regional benchmark & nearest comparable market insight.",
      shelfLifeLabel: "Safe Shelf Life",
      crop_onion: "Onion",
      crop_pumpkin: "Pumpkin",
      crop_bitter_gourd: "Bitter Gourd",
      crop_jute: "Jute",
      crop_brinjal: "Brinjal",
      crop_banana: "Banana",
      crop_ginger: "Ginger",
      crop_chilli: "Chilli",
      searchCropInsightsPlaceholder: "Search or type any crop (e.g., Brinjal, Ginger, Chilli)...",
      searchAndAddCrop: '+ Search & add "{crop}" for insights',
      recentCropsLabel: "Recent",
      allSupportedCropsLabel: "Crops & Live Mandi Commodities",
      customCropInsightBadge: "Regional Profile",
      cropPlaceSearchPlaceholder: "Try: Potato from Panjipara, Paddy in Siliguri...",
      liveRateTitle: "Live Mandi Rate Lookup",
      exactMandiMatch: "Exact Mandi Match",
      districtApmcMatch: "Nearest APMC (~{km} km)",
      stateRegionalMatch: "State / Regional APMC",
      noLiveRateMatch: "No Live APMC Data Today",
      noLiveRateDesc: "AGMARKNET reported 0 live rows for {crop} near {place} today. Closest available markets are listed below.",
      arrivalDateLabel: "Arrival Date",
      minMaxRangeLabel: "Min–Max Spread",
      nearbyMandisTitle: "Nearby Mandi Comparisons",
      calculateProfitCta: "Calculate Profit →",
      findColdStorageCta: "Cold Storage near {place} →",
      askCopilotRateCta: "Ask Agri Copilot →",
      rateLookupLoading: "Checking live AGMARKNET rates...",
      awayKm: "{km} km away",
      varietyFilterLabel: "Variety",
      allVarieties: "All Varieties",
      discoverOtherTitle: "Discover Prices in Other Locations",
      sortBestNet: "Best Est. Net",
      sortHighestPrice: "Highest Price",
      sortNearest: "Nearest",
      opportunityHighlight:
        "{crop} is fetching +₹{diffQtl}/qtl (+₹{diffKg}/kg) more at {market} ({km})",
      mspBenchmarkLabel: "Govt MSP Benchmark",
      aboveMsp: "above MSP",
      belowMsp: "below MSP",
      atMsp: "at MSP",
      transportAllowanceNote:
        "Est. Net Gain deducts an illustrative ₹{rate}/km/qtl transport allowance from price spread.",
      estNetLabel: "Est. Net",
      openDosageCalcPill: "Field Dosage Calculator",
      voiceListening: "Listening...",
      voiceSearchBtn: "Voice Search",
      varietyEstimateNote:
        "No live arrivals for {variety} {crop} today — showing regional variety benchmark estimates.",
    },
    smartSuggestions: {
      title: "Smart Suggestions",
      subtitle: "Live cross-farm priorities tailored to your weather, crop & mandi rates",
      tabAll: "All Priority",
      tabCropSpray: "Crop & Spray",
      tabMandiProfit: "Mandi & Profit",
      tabStorageHealth: "Storage & Health",
      urgentBadge: "Priority",
      rainSprayAlertTitle: "Pause foliar spray — {rain}% rain risk",
      rainSprayAlertDesc: "Hold sprays and verify field drains around {crop} plots.",
      calmSprayTitle: "Ideal foliar spray window open",
      calmSprayDesc: "Low wind ({wind} km/h) and {rain}% rain risk — safe for {crop} nutrition.",
      cropStageTipTitle: "{crop}: {stage} Stage Action",
      cropStageTipDesc: "{action} (Day {day} of {total}).",
      irrigationTipTitle: "ET₀ Water Balance: {et0} mm/day",
      irrigationTipDesc: "{temp}°C and {humidity}% RH — schedule light morning watering if dry.",
      mandiBestTitle: "Top Mandi Rate: {commodity} at ₹{price}",
      mandiBestDesc: "{market} leads loaded markets — check net returns after transport.",
      mandiSpreadHoldTitle: "Compare markets or hold {commodity}",
      mandiSpreadHoldDesc: "Modal price sits in the lower spread of ₹{min}–₹{max}.",
      storageCheckTitle: "Check Nearby Cold Storage & e-NAM",
      storageCheckDesc: "Locate facilities within 75 km before dispatching perishable produce.",
      latestScanFollowupTitle: "Latest Leaf Scan: {disease}",
      latestScanFollowupDesc: "Detected on {crop} ({severity}) — review organic/chemical follow-up.",
      noRecentScanTitle: "Run a Preventive Leaf Check",
      noRecentScanDesc: "Capture a leaf photo in daylight to spot early fungal or pest stress.",
      ctaScanner: "Open Leaf Scanner →",
      ctaMandi: "View Mandi →",
      ctaStorage: "Find Cold Storage →",
      ctaAdvisor: "Open Crop Advisor →",
      ctaCropStage: "Adjust Crop Stage →",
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
      offlineSnapshotBanner:
        "Offline Mode — Showing last synced weather, crop stage, rates & saved scans",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
      languageSwitched: "Language switched to {lang}",
      acres: "acres",
      acreShort: "ac",
      quintals: "Quintals",
      quintalShort: "qtl",
      dismiss: "Dismiss notification",
      farmerFallback: "Farmer",
      themeSwitched: "Switched to {theme}",
      lightModeName: "Light Mode",
      darkModeName: "Dark Mode",
      loadingWorkspace: "Syncing your farm workspace...",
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
      askAiBtn: "Ask Agri Copilot",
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
      pendingNpk: "Pending NPK",
      analyzeSoilCta: "Analyze Soil →",
      npkReadyTag: "NPK Analyzed",
      rainRisk24h: "24h Rain Risk",
      highRainAlert: "High Rain Alert",
      clearWindow: "Clear Window",
      allViewFilter: "All",
      sprayFocusFilter: "Spray Focus",
      optimalLabel: "Optimal",
      optimalSprayWindow: "Optimal Spray Window",
      cautionSprayWindow: "Caution",
      avoidSprayWindow: "Avoid Spraying",
      sprayVerdictLabel: "Spray Verdict",
      expectedRainMm: "{mm} mm expected",
      dryWindow: "Dry Window",
      peakRainPrefix: "Peak:",
      noRainPeaks: "No rain peaks today",
      dewPointShort: "Dew",
      gustsShort: "Gust",
      watchWindow: "Watch Window",
      clearSprayWindow: "Clear Spray Window",
    },
    sprayWindow: {
      title: "Spray & Field Window",
      subtitle: "Real-time 24h spraying telemetry & field operations",
      pesticideTitle: "Pesticide / Foliar Spray",
      irrigationTitle: "Irrigation & Water Balance",
      windDriftTitle: "Wind Drift & Delta-T",
      fertilizerTitle: "Fertilizer & Field Access",
      nextBestWindow: "Next Best Window",
      noWindow48h: "No calm window in 48h",
      et0Label: "ET₀",
      dewPointLabel: "Dew Point",
      gustsLabel: "Gusts",
      pauseIrrigation: "Pause",
      lightIrrigation: "Light",
      irrigateRecommended: "Irrigate",
      lowDrift: "Low Drift",
      highDriftRisk: "High Drift Risk",
      fastEvap: "Fast Evaporation",
      safeAccess: "Safe Access",
      runoffRisk: "Runoff Risk",
      safeFieldDesc:
        "Good conditions for top-dressing, manual weeding, and field machinery access.",
      runoffRiskDesc:
        "High rain probability risks washing away nutrients or compacting wet soil.",
      irrigationPauseDesc:
        "Rain probability ({rain}%) offsets daily crop water loss (ET₀ {et0} mm/day).",
      irrigationLightDesc:
        "Moderate water demand (ET₀ {et0} mm/day). Give a light morning watering.",
      irrigationIrrigateDesc:
        "High evapotranspiration (ET₀ {et0} mm/day at {temp}°C). Schedule root irrigation.",
      windDriftSafeDesc:
        "Wind {wind} km/h (gusts {gust} km/h) and {humidity}% RH keep droplets on target.",
      windDriftHighDesc:
        "Gusts up to {gust} km/h risk off-target spray drift. Use coarse nozzles or wait.",
      windDriftEvapDesc:
        "Low humidity ({humidity}%) causes rapid droplet evaporation before absorption.",
      timelineTitle: "24-Hour Spray Timeline",
      nowLabel: "Now",
      selectedSlotTipOptimal:
        "Calm wind & low rain risk — ideal foliar uptake window.",
      selectedSlotTipCaution:
        "Moderate wind or humidity — keep boom low & spray early.",
      selectedSlotTipAvoid:
        "Rain risk or gusty wind — postpone chemical spraying.",
    },
    forecast7d: {
      title: "7-Day Weather & Spray Suitability",
      subtitle: "Live 7-day agronomy outlook • Tap any day for full details",
      overviewTab: "Overview",
      sprayFocusTab: "Spray Focus",
      tempRainTab: "Temp & Rain",
      highLowLabel: "High / Low",
      rainAmountLabel: "Rain",
      uvIndexLabel: "UV Index",
      et0DayLabel: "ET₀",
      windLabel: "Wind",
      humidityLabel: "Humidity",
      recommendedActionLabel: "Field Action",
      actionOptimal: "Ideal window for foliar spraying, weeding & top-dressing.",
      actionCaution: "Spray only during calm dawn hours; watch wind shifts.",
      actionAvoid: "Postpone foliar sprays & fertilizer; clear field drainage.",
    },
    pestRadar: {
      radarTitle: "Pest & Disease Risk Radar",
      radarSubtitle: "Live weather-linked risk for {crop} ({stage})",
      checklistTitle: "Smart Daily Field Checklist",
      completedLabel: "{done} / {total} completed",
      addTaskPlaceholder: "Add custom field task...",
      addTaskButton: "Add",
      latestScanLabel: "Latest Leaf Scan",
      noScanYet: "No leaf scans saved yet",
      scanLeafNow: "Scan Leaf Now →",
      healthyBadge: "Healthy",
      preventionTipLabel: "Prevention Tip",
      riskLow: "Low",
      riskModerate: "Moderate",
      riskHigh: "High",
      triggers: {
        highHumidityRain: "High humidity + rain elevates fungal spore spread",
        warmHumidCanopy: "Warm humid canopy favors rapid pathogen buildup",
        warmDryStress: "Warm dry weather increases sap-sucking pest pressure",
        coolDew: "Cool nights with leaf dew promote blight & rust spores",
        stageVulnerability: "Current crop growth stage is sensitive to attack",
        mildConditions: "Weather conditions remain mild — continue routine scouting",
      },
      threats: {
        leafBlast: "Leaf Blast",
        bacterialBlight: "Bacterial Leaf Blight",
        brownPlantHopper: "Brown Plant Hopper",
        yellowRust: "Yellow Rust",
        powderyMildew: "Powdery Mildew",
        wheatAphids: "Wheat Aphids",
        lateBlight: "Late Blight",
        earlyBlight: "Early Blight",
        potatoAphids: "Potato Aphids",
        tomatoLateBlight: "Tomato Late Blight",
        leafCurlVirus: "Leaf Curl Virus (Whitefly)",
        fruitBorer: "Fruit Borer",
        alternariaBlight: "Alternaria Blight",
        whiteRust: "White Rust",
        mustardAphids: "Mustard Aphids",
        fallArmyworm: "Fall Armyworm",
        turcicumBlight: "Turcicum Leaf Blight",
        stemBorer: "Maize Stem Borer",
        blisterBlight: "Blister Blight",
        redSpiderMite: "Red Spider Mite",
        teaMosquitoBug: "Tea Mosquito Bug",
      },
      tips: {
        leafBlast: "Avoid excess nitrogen top-dressing and maintain proper bund drainage.",
        bacterialBlight: "Do not flood fields continuously; spray copper oxychloride only if spots spread.",
        brownPlantHopper: "Inspect tiller bases weekly; drain standing water for 2–3 days if hoppers appear.",
        yellowRust: "Check upper leaves for yellow stripes in morning light; isolate early hotspots.",
        powderyMildew: "Improve air circulation and apply wettable sulfur only during calm mornings.",
        wheatAphids: "Install yellow sticky traps and preserve natural ladybird beetle predators.",
        lateBlight: "Ensure ridge drainage and apply preventive mancozeb before prolonged wet spells.",
        earlyBlight: "Remove lower infected leaves and avoid overhead evening irrigation.",
        potatoAphids: "Check undersides of young leaves; neem oil spray controls early colonies.",
        tomatoLateBlight: "Stake plants for airflow and avoid wetting foliage during irrigation.",
        leafCurlVirus: "Use yellow sticky traps for whiteflies and rogue severely curled seedlings early.",
        fruitBorer: "Set pheromone traps (5/acre) and inspect flower clusters for egg masses.",
        alternariaBlight: "Keep weed hosts clear around bunds and avoid dense canopy over-watering.",
        whiteRust: "Inspect leaf undersides for white pustules and maintain balanced potash nutrition.",
        mustardAphids: "Scout flowering twigs daily; spray neem-based formulation before colonies explode.",
        fallArmyworm: "Inspect whorl leaves for sawdust-like frass and apply whorl-directed biopesticides.",
        turcicumBlight: "Improve field drainage and avoid planting in waterlogged low pockets.",
        stemBorer: "Remove dead-hearts promptly and install pheromone traps for adult moths.",
        blisterBlight: "Maintain shade-tree lopping for morning sunlight and follow plucking rounds strictly.",
        redSpiderMite: "Watch upper leaf surfaces for bronzing during dry spells; conserve mite predators.",
        teaMosquitoBug: "Scout tender shoots in early morning and keep adjacent weed hosts trimmed.",
      },
      tasks: {
        scoutLowerLeaves: "Inspect lower leaves for early fungal or blight spots",
        clearDrainage: "Clear field drainage channels ahead of forecast rain",
        pauseFoliarSpray: "Pause chemical foliar spraying until winds & rain clear",
        morningSprayWindow: "Use calm morning window for scheduled foliar nutrition",
        irrigateMorning: "Schedule light morning irrigation to offset heat & ET₀",
        skipIrrigationRain: "Skip today's irrigation — forecast rain covers moisture need",
        checkTopDressing: "Review crop canopy for balanced nitrogen/potash top-dressing",
        monitorAphidsSticky: "Check yellow sticky traps & undersides for aphids/whiteflies",
        checkSoilMoisture: "Check root-zone soil moisture before next watering cycle",
        inspectHarvestReadiness: "Check grain/fruit maturity & moisture before harvest prep",
      },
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
      scanStep1: "Checking leaf clarity...",
      scanStep2: "Mapping lesions & color spectrum...",
      scanStep3: "Generating treatment plan...",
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
      cameraLiveTitle: "Live Leaf Camera",
      cameraLiveHint: "Center the crop leaf clearly inside the frame and tap Capture Photo.",
      capturePhotoBtn: "Capture Photo",
      switchCameraBtn: "Switch Camera",
      cancelCameraBtn: "Cancel",
      cameraUnavailableNotice: "Camera not available on this device",
      cameraDeniedNotice: "Camera permission denied — allow access in your browser site settings",
      cameraBusyNotice: "Camera is currently in use by another app",
      cameraOpeningBtn: "Opening camera...",
      shareReport: "Share Report",
      scanSavedToast: "Leaf scan saved to Cloudinary & Scan History",
      savedLocalFallbackToast: "Scan saved locally to Scan History (cloud sync warning: {reason})",
      scanDeletedToast: "Scan removed from history",
      filterAll: "All",
      filterHealthy: "Healthy",
      filterAttention: "Needs Attention",
      clarityGood: "Good Clarity",
      clarityLowLight: "Low Light — Move to brighter spot",
      clarityBlurry: "Slightly Blurry",
      cropHintLabel: "Crop Hint",
      affectedPartLabel: "Affected Part",
      hintAuto: "Auto-Detect",
      partLeaf: "Leaf",
      partStem: "Stem",
      partFruit: "Fruit",
      severityMeterLabel: "Affected Severity Gauge",
      compareLastScan: "Compare with Last Scan",
      hideCompare: "Hide Comparison",
      previousScanLabel: "Previous Scan",
      currentScanLabel: "Current Scan",
      severityImproved: "Severity improved vs. last scan",
      severityWorsened: "Severity worsened vs. last scan",
      severityUnchanged: "Severity unchanged vs. last scan",
      saveSummary: "Save Summary",
      newScanBtn: "New Scan",
      searchScansPlaceholder: "Search scans...",
      noSavedScansShort: "No saved scans yet",
      savedScansCount: "{count} saved scans",
      zoomInspectLabel: "Zoom / Inspect",
      cropAndPartLabel: "Crop & Part",
      pinScan: "Pin Scan",
      unpinScan: "Unpin",
      renameScan: "Rename",
      moreScanActions: "Scan options",
      showScanSidebar: "Open scan history",
      hideScanSidebar: "Collapse scan history",
      clearAllScansBtn: "Clear All",
      confirmClearAllScans: "Confirm Clear",
      lightboxHint: "Click outside or press Esc to close",
      needsAttentionBadge: "Needs Attention",
      askCopilotMenu: "Ask Agri Copilot",
      downloadReportMenu: "Download Report",
      reportDownloadedToast: "Leaf diagnostic report downloaded!",
      cameraCenterHint: "Center leaf in frame",
      cameraTorchToggle: "Toggle flash",
      cameraGalleryBtn: "Gallery",
      cameraRetakeBtn: "Retake",
      cameraUsePhotoBtn: "Use Photo",
      cameraReviewTitle: "Review Leaf Photo",
      cameraSquareCropBtn: "Square Crop",
      cameraFullFrameBtn: "Full Frame",
      sprayReadyGood: "Good to spray today — {wind} km/h wind, {rain}% rain",
      sprayReadyCaution: "Spray with caution — {wind} km/h wind, {rain}% rain",
      sprayReadyDelay: "Delay spraying — high rain ({rain}%) or wind ({wind} km/h)",
      sprayWeatherLoading: "Checking local weather for spray safety...",
      activeAgentLabel: "Active Agent",
      dosagePerLiterLabel: "Dosage / Liter",
      dosagePerAcreLabel: "Dosage / Acre",
      intervalLabel: "Application Interval",
      phiBadgeLabel: "PHI / Safety",
      printReportBtn: "Print",
      openCameraBtn: "Open Camera",
      uploadGalleryBtn: "Upload from Gallery",
      readySizeBadge: "{size} • Ready",
      qualitySharpOk: "Sharpness",
      qualitySharpBlur: "Blurry — Hold steady",
      qualityLightOk: "Lighting",
      qualityLightWarn: "Dark / Backlit",
      qualityLeafOk: "Leaf Detected",
      qualityLeafMissing: "No Foliage",
      fieldTrendTitle: "Field Health Trend (30d)",
      fieldTrendRecurring: "{disease} detected {count}× in last 30 days",
      fieldTrendClear: "Healthy pattern — no recurring outbreaks in last 30 days",
      trendImproving: "Improving",
      trendRecurring: "Recurring Alert",
      trendStable: "Monitoring",
      checklistTitle: "Treatment Action Checklist",
      checklistIsolate: "Isolate or mark affected patch",
      checklistFirstSpray: "Apply first recommended spray",
      checklistRescan5Days: "Re-scan treated leaves in 5 days",
      calcSprayDosageBtn: "Spray Dosage Calculator",
      logCostKhataBtn: "Log Cost to Khata",
      costLoggedKhataToast: "Treatment estimate added to Farm Khata",
      analyzeLeafNowBtn: "Analyze Leaf Now",
      partRoot: "Root",
      hintBrinjal: "Brinjal",
      spreadRiskLabel: "Spread Risk Score",
      riskLow: "Low Risk",
      riskElevated: "Elevated Risk",
      riskUrgent: "Urgent Action",
      rescanReminder: "Re-scan on {date} to verify recovery",
      sortNewest: "Newest",
      sortRisk: "Highest Risk",
      runAiDiagnosisArrow: "Run AI Diagnosis →",
      compareBeforeAfter: "Compare Before & After",
      cameraShortBtn: "Camera",
      galleryShortBtn: "Gallery",
      changePhotoBtn: "Change Photo",
      lowFoliageWarn: "Low/No Foliage Detected",
      lowFoliageHint: "Point camera closely at a crop leaf",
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
      levelLow: "Low",
      levelOptimal: "Optimal",
      levelHigh: "High",
      phZoneAcidic: "Acidic",
      phZoneNeutral: "Neutral",
      phZoneAlkaline: "Alkaline",
      syncedClimateTitle: "Synced Live Climate",
      humidityLabel: "Humidity",
      setActiveCropBtn: "Set as Active Crop →",
      activeCropSetToast: "{crop} set as your active dashboard crop",
      soilBalanceTitle: "N-P-K & pH Balance",
    },
    chat: {
      title: "Agri Copilot",
      shortTitle: "Copilot",
      historyHeading: "Chat History",
      subtitle:
        "Ask field questions using live farm weather, crop stage & soil context.",
      placeholder: "Ask Agri Copilot...",
      send: "Send",
      listening: "Listening... speak now",
      voiceNotSupported:
        "Voice input requires a Chromium/Edge/Safari browser with SpeechRecognition.",
      readAloud: "Listen",
      stopReading: "Stop",
      quickPromptsTitle: "Quick Copilot Prompts",
      clearChat: "Clear",
      newChat: "New Chat",
      translateChat: "Translate Chat",
      translating: "Translating...",
      translatedSuccess: "Chat translated to {lang}",
      readyTitle: "Agri Copilot Ready",
      readyDesc:
        "Choose a category card below, type a question, or tap the mic to speak in {lang}.",
      geminiAi: "Gemini AI",
      thinking: "Analyzing field context...",
      speakQuery: "Speak query",
      copyAnswer: "Copy",
      copiedToast: "Answer copied to clipboard",
      followUpsTitle: "Follow-up Questions",
      composerHint: "Enter to send • Shift+Enter for new line",
      catPestTitle: "Pest & Disease",
      catPestPrompt: "Early blight or pest symptoms on {crop} leaves — how do I identify and treat safely?",
      catFertilizerTitle: "Fertilizer & NPK",
      catFertilizerPrompt: "What balanced NPK dosage and foliar spray should I apply for {crop} right now?",
      catIrrigationTitle: "Irrigation & Weather",
      catIrrigationPrompt: "With {temp}°C and {rain}% rain chance, how should I schedule irrigation for {crop}?",
      catMandiTitle: "Mandi & Sell Timing",
      catMandiPrompt: "Should I sell {crop} immediately at nearby mandis or store for better returns?",
      followUp1: "Give exact organic dosage per acre for {crop}",
      followUp2: "What weather precautions should I take before spraying?",
      followUp3: "How does this affect harvest quality & storage life?",
      historyBtn: "History",
      historyTitle: "Chat History",
      noSavedChats: "No saved chats yet",
      clearAllHistory: "Clear All History",
      deleteChat: "Delete Chat",
      chatDeletedToast: "Chat deleted",
      undoBtn: "Undo",
      convertingChat: "Converting chat to {lang}...",
      messagesCount: "{count} msgs",
      chatLanguage: "Chat Language",
      searchChatsPlaceholder: "Search chats...",
      shareChat: "Share Chat",
      copyTranscript: "Copy Transcript",
      shareWhatsApp: "Share on WhatsApp",
      nativeShare: "Share via Device",
      transcriptCopiedToast: "Chat transcript copied to clipboard",
      todayGroup: "Today",
      prev7DaysGroup: "Previous 7 Days",
      earlierGroup: "Earlier",
      toggleHistoryPanel: "Toggle History Panel",
      clearAllBtn: "Clear All",
      confirmClearAll: "Confirm Clear",
      savedChatsCount: "{count} saved chats",
      shareReply: "Share",
      pinChat: "Pin Chat",
      unpinChat: "Unpin Chat",
      renameChat: "Rename",
      moreActions: "Chat options",
      saveRename: "Save",
      cancelRename: "Cancel",
      pinnedGroup: "Pinned",
      showSidebar: "Open chat sidebar",
      hideSidebar: "Collapse chat sidebar",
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
      unitQuintal: "₹ / Quintal",
      unitKg: "₹ / Kg",
      perQuintalShort: "qtl",
      perKgShort: "kg",
      approxPerKg: "≈ ₹{price}/kg",
      wholesaleFloorNote: "Converted per-kg figures reflect wholesale APMC floor rates before retail margin.",
      modalPriceKgInputLabel: "Modal Price (₹ / kg)",
      yieldKgInputLabel: "Yield (kg / Acre)",
      transportCostLabel: "Est. Transport & Mandi Cost (₹)",
      estYieldKgUnit: "kg",
      smartSuggestionsTitle: "Smart Profit Suggestions",
      bestMandiTitle: "Best Mandi Arbitrage Alert",
      bestMandiDesc: "Higher rate at {market} ({price}) — could add +{extra} before transport.",
      bestMandiOptimal: "This mandi currently offers the top rate among loaded {commodity} markets.",
      breakEvenTitle: "Break-Even Selling Price",
      breakEvenDesc: "Minimum rate needed to cover input & transport costs",
      coldStorageTipTitle: "Sell Now vs. Cold Storage Hold",
      coldStorageHoldDesc: "Modal price sits in the bottom 35% of today's {min}–{max} spread. Storing could capture better off-peak rates.",
      coldStorageSellDesc: "Current modal price sits in a strong spread zone — selling now locks solid returns.",
      findColdStorageCta: "Find Nearby Cold Storage →",
      marginTight: "Tight Margin",
      marginHealthy: "Healthy",
      marginStrong: "Strong",
      marginTipTight: "Keep transport & chemical costs lean or compare higher-paying mandis.",
      marginTipHealthy: "Balanced returns — monitor 7-day arrival trends before final dispatch.",
      marginTipStrong: "Strong net margin — lock partial sales now to hedge price dips.",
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
      sessionTitle: "Session & Security Activity",
      sessionStatusActive: "Active",
      signedInAtLabel: "Signed In",
      lastActiveLabel: "Last Active",
      deviceLabel: "Device & Browser",
      idlePolicyLabel: "Auto-Logout Policy",
      idlePolicyStandard: "2h idle or 12h max session",
      idlePolicyExtended: "24h idle or 7-day extended session",
      signOutAllBtn: "Sign Out All Devices",
      activeDurationLabel: "Active Duration",
      storageTabScans: "Saved Leaf Scans",
      storageTabChats: "Saved Agri Copilot Chats",
      syncCloudLocal: "Cloud + Local Synced",
      syncLocalOnly: "Saved Locally (Check Supabase Schema)",
      syncSyncing: "Syncing storage...",
      refreshSyncBtn: "Refresh Sync",
      viewFullReportBtn: "View Full Report",
      openChatBtn: "Open Chat",
      noSavedChatsMsg: "No saved Agri Copilot chats yet.",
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
      keepSignedIn: "Keep me signed in (up to 7 days)",
      loggedOutNotice: "You have been signed out.",
      signedOutAllNotice: "You have been signed out of all devices.",
      signedOutRemotelyNotice: "Your session was ended from another device. Please sign in again.",
      sessionExpiredNotice: "Your session expired due to inactivity. Please sign in again.",
      signOutModalTitle: "Sign out of SmartAgri AI?",
      signOutModalSubtitle: "Review your current session before ending access on this browser.",
      signOutConfirmBtn: "Sign Out",
      carouselMandiTitle: "Multi-Location Mandi & Variety Radar",
      carouselMandiDesc: "Live AGMARKNET variety spreads & arbitrage markets",
      carouselVisionTitle: "Dot-Ripple AI Leaf Vision",
      carouselVisionDesc: "Instant disease diagnosis & organic/chemical dosage",
      carouselWeatherTitle: "7-Day Agronomy & Cold Storage",
      carouselWeatherDesc: "Hourly spray windows & verified cold chain",
      invalidEmailHint: "Please enter a valid email address (e.g. name@domain.com).",
      pwStrengthWeak: "Weak",
      pwStrengthFair: "Fair",
      pwStrengthGood: "Good",
      pwStrengthStrong: "Strong",
      pwRuleChars: "8+ characters",
      pwRuleNumber: "Number",
      pwRuleSymbol: "Symbol",
      signOutAllDevicesBtn: "Sign Out All Devices",
      signingOutLabel: "Signing out...",
      activeForLabel: "Active for {duration}",
      lastActivityLabel: "Last activity",
      tabSignIn: "Sign In",
      tabCreateAccount: "Create Account",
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
      quickCitiesLabel: "Quick Hubs:",
      quickLiveGps: "Live GPS",
      quickCitySiliguri: "Siliguri",
      quickCityPatna: "Patna",
      quickCityKolkata: "Kolkata",
    },
    cropStage: {
      cardTitle: "Active Crop Stage",
      changeBtn: "Change Crop / Stage",
      advanceBtn: "Advance Stage",
      dayProgress: "Day {day} of {total}",
      harvestIn: "Harvest in {days} days",
      harvestReadyNow: "Ready for harvest",
      nextActionLabel: "Next Action",
      cropLabel: "Active Crop",
      stageLabel: "Growth Stage",
      sowingDateLabel: "Sowing Date (Optional)",
      clearDateBtn: "Use stage estimate",
      saveBtn: "Apply Crop Stage",
      cancelBtn: "Cancel",
      weatherIdeal: "Ideal weather for stage",
      weatherWatch: "Monitor wind / moisture",
      weatherProtect: "Protect crop from weather",
      updatedToast: "Active crop updated: {crop} • {stage}",
      crop_wheat: "Wheat",
      crop_rice: "Rice / Paddy",
      crop_potato: "Potato",
      crop_tomato: "Tomato",
      crop_mustard: "Mustard",
      crop_maize: "Maize",
      crop_tea: "Tea",
      stage_sowing: "Sowing",
      stage_germination: "Germination",
      stage_vegetative: "Vegetative",
      stage_flowering: "Flowering",
      stage_fruiting: "Fruiting / Grain Filling",
      stage_harvest: "Harvest Ready",
      action_sowing: "Keep topsoil lightly moist and apply basal P & K dose.",
      action_germination: "Check uniform sprouting and avoid standing water.",
      action_vegetative: "Apply split nitrogen top-dressing and scout leaves.",
      action_flowering: "Maintain even soil moisture; avoid harsh daytime sprays.",
      action_fruiting: "Support grain/fruit fill with potash and blight watch.",
      action_harvest: "Plan dry-window harvesting and check mandi storage rates.",
    },
    dosageCalc: {
      title: "Indian Land-Unit & Fertilizer / Seed Dosage Calculator",
      subtitle: "Exact Urea, DAP, MOP & seed rate in kg and 50 kg bags",
      cropLabel: "Crop",
      varietyLabel: "Variety",
      areaLabel: "Land Area",
      unitLabel: "Unit",
      unitAcre: "Acre",
      unitBigha: "Bigha",
      unitKatha: "Katha",
      unitHectare: "Hectare",
      bighaRegionLabel: "Bigha Preset",
      bighaWbAssam: "WB / Assam (~0.33 ac)",
      bighaBiharUp: "Bihar / UP (~0.62 ac)",
      bighaStandard: "Standard (0.40 ac)",
      ureaLabel: "Urea (46% N)",
      dapLabel: "DAP (18-46-0)",
      mopLabel: "MOP (60% K)",
      seedRateLabel: "Seed Rate",
      bagsUnit: "bags (50 kg)",
      splitScheduleTitle: "Recommended Split Schedule",
      basalLabel: "Basal",
      topDressLabel: "Top-Dressing",
      estCostLabel: "Est. Input Cost",
      sendToProfitBtn: "Send Cost to Profit Calculator",
      sentToProfitToast: "Estimated fertilizer cost loaded into Mandi Profit Calculator!",
    },
    khata: {
      title: "Farm Khata — Season Expense & Harvest Ledger",
      subtitle: "Track every input expense, harvest sale, ROI, and break-even cost per crop.",
      totalSpent: "Total Spent",
      totalRevenue: "Total Revenue",
      netProfit: "Net Profit",
      roiLabel: "Season ROI",
      breakEvenLabel: "Actual Break-Even",
      logSaleForBreakEven: "Log a harvest sale to calculate",
      spendingBreakdownTitle: "Category Spending Breakdown",
      quickAddTitle: "Quick Add Ledger Entry",
      addExpenseBtn: "Add Expense",
      addSaleBtn: "Add Harvest Sale",
      cropLabel: "Crop",
      categoryLabel: "Expense Category",
      quantityLabel: "Quantity",
      unitLabel: "Unit",
      rateLabel: "Rate (₹)",
      amountLabel: "Total Amount",
      dateLabel: "Date",
      noteLabel: "Optional Note",
      notePlaceholder: "e.g. 2 bags Urea, tractor hire, Siliguri mandi sale",
      ledgerTitle: "Season Transactions",
      allTab: "All",
      expensesTab: "Expenses",
      salesTab: "Sales",
      searchPlaceholder: "Search notes or crops...",
      allCropsFilter: "All Crops",
      emptyTitle: "No ledger entries yet",
      emptyDesc: "Log your first seed, fertilizer expense, or harvest sale to see real season net profit.",
      exportCsvBtn: "Export CSV",
      whatsappSummaryBtn: "WhatsApp Summary",
      logToKhataBtn: "Log to Farm Khata",
      loggedFromCalcToast: "Fertilizer cost logged to Farm Khata!",
      loggedFromMandiToast: "Harvest sale logged to Farm Khata!",
      entrySavedToast: "Entry saved to Farm Khata!",
      entryUpdatedToast: "Entry updated in Farm Khata!",
      entryDeletedToast: "Entry removed from Farm Khata.",
      csvDownloadedToast: "Farm Khata CSV exported!",
      invalidAmountError: "Please enter a valid amount greater than ₹0.",
      editEntryTitle: "Edit Ledger Entry",
      editEntryBtn: "Edit entry",
      saveChangesBtn: "Save Changes",
      cancelEditBtn: "Cancel",
      seasonAll: "All Seasons",
      seasonKharif: "Kharif (Jun–Oct)",
      seasonRabi: "Rabi (Nov–Mar)",
      seasonZaid: "Zaid (Apr–May)",
      cropBreakdownTitle: "Crop-Wise P&L Breakdown",
      spentShort: "Spent",
      revShort: "Rev",
      netShort: "Net",
      cat_seeds: "Seeds",
      cat_fertilizer: "Fertilizer",
      cat_pesticide: "Pesticide / Spray",
      cat_irrigation: "Irrigation",
      cat_labor: "Labor",
      cat_machinery: "Machinery / Fuel",
      cat_transport: "Transport / Mandi Fee",
      cat_storage: "Cold Storage",
      cat_other: "Other",
    },
  },
  hi: {
    appName: "AgriSmart AI",
    tagline: "स्मार्ट कृषि सहायक",
    nav: {
      dashboard: "डैशबोर्ड",
      scanner: "पत्ती स्कैनर",
      advisor: "फसल सलाहकार",
      chat: "कृषि को-पायलट",
      market: "मंडी और लाभ",
      khata: "फार्म खाता",
      storage: "कटाई-पश्चात और भंडारण",
      suggestions: "स्मार्ट सुझाव",
      history: "इतिहास और प्रोफ़ाइल",
      mobileHome: "होम",
      mobileScanner: "स्कैन",
      mobileMandi: "मंडी",
      mobileStorage: "भंडारण",
      mobileChat: "को-पायलट",
      mobileProfile: "प्रोफ़ाइल",
      mobileSuggestions: "सुझाव",
      mobileMore: "अधिक",
      moreToolsTitle: "अधिक टूल्स व खाता",
      moreSuggestionsDesc: "किस्म और अन्य मंडियों के भाव",
      moreKhataDesc: "सीज़न खर्च और फसल बिक्री बही",
      moreAdvisorDesc: "मिट्टी NPK और फसल योजना",
      moreStorageDesc: "नज़दीकी कोल्ड स्टोरेज और योजनाएं",
      moreDosageDesc: "एकड़ / बीघा यूरिया-डीएपी कैलकुलेटर",
      moreHistoryDesc: "सहेजे गए स्कैन, चैट और सत्र",
      quickPreferencesLabel: "त्वरित प्राथमिकताएं",
      groupCore: "मुख्य",
      groupIntelligence: "AI सलाह",
      groupMarketsOps: "मंडी और भंडारण",
    },
    suggestionsHub: {
      title: "स्मार्ट कृषि सुझाव केंद्र",
      subtitle: "आपके खेत के लिए लाइव मंडी बिक्री रणनीति, कोल्ड स्टोरेज और फसल देखभाल",
      tabAll: "सभी सुझाव",
      tabSell: "कहाँ बेचें (मंडी)",
      tabStore: "कहाँ स्टोर करें",
      tabField: "फसल और खेत देखभाल",
      bestMandiLabel: "सर्वश्रेष्ठ भुगतान मंडी",
      priceSpreadLabel: "न्यूनतम से अंतर",
      extraProfitLabel: "अनुमानित अतिरिक्त लाभ / एकड़",
      verdictSellNow: "अभी बेचें",
      verdictHoldWatch: "रोकें और देखें",
      verdictHoldStorage: "कोल्ड स्टोरेज में रखें",
      selloutChecklistTitle: "मंडी बिक्री रणनीति चेकलिस्ट",
      selloutTip1: "शीर्ष मॉडल बोली पाने के लिए तौल से पहले उपज की ग्रेडिंग और छंटाई करें।",
      selloutTip2: "मुख्य नीलामी बंद होने से पहले सुबह 6:00 – 8:30 बजे मंडी गेट पर पहुंचें।",
      selloutTip3: "परिवहन लागत ₹{threshold}/क्विंटल से कम रखें ताकि मंडी अंतर लाभदायक रहे।",
      selloutTip4: "ब्रेक-ईवन चेतावनी: ₹{breakEvenQtl}/क्विंटल (₹{breakEvenKg}/किग्रा) से नीचे न बेचें।",
      openProfitCalcCta: "लाभ कैलकुलेटर खोलें →",
      storageRecTitle: "कटाई-पश्चात भंडारण मार्गदर्शन",
      perishabilityLabel: "खराब होने की गति",
      spoilageRiskLabel: "खराब होने का जोखिम",
      riskLow: "कम",
      riskModerate: "मध्यम",
      riskHigh: "उच्च",
      idealTempLabel: "आदर्श तापमान",
      idealRhLabel: "लक्ष्य आर्द्रता",
      locateStorageCta: "नज़दीकी कोल्ड स्टोरेज खोजें →",
      storeHoldDesc: "अनुकूल मौसम या कम बाजार अंतर {crop} को तापमान-नियंत्रित भंडारण में रखने के पक्ष में है।",
      storeSellDesc: "{humidity}% आर्द्रता व {temp}°C तापमान से {crop} खराब होने का जोखिम बढ़ता है — प्री-कूल करें या जल्दी बेचें।",
      fieldCareTitle: "फसल और खेत देखभाल प्राथमिकताएं",
      fieldStageAction: "सक्रिय चरण कार्य",
      fieldSprayWindow: "छिड़काव व मौसम समय",
      fieldDiseaseCheck: "निवारक पत्ती स्वास्थ्य",
      openLeafScannerCta: "पत्ती स्कैनर खोलें →",
      openCropAdvisorCta: "फसल सलाहकार खोलें →",
      allInsightsHeading: "शीर्ष प्राथमिकता वाले सुझाव",
      cropSelectorLabel: "सुझावों के लिए फसल चुनें",
      syncedActiveBadge: "डैशबोर्ड सक्रिय फसल से सिंक",
      customCropBadge: "कस्टम फसल दृश्य",
      setDashboardCropBtn: "डैशबोर्ड सक्रिय फसल सेट करें",
      noLiveMandiNote: "{crop} के लिए आज लाइव APMC आवक उपलब्ध नहीं है — क्षेत्रीय बेंचमार्क और निकटतम बाजार सुझाव दिखाया जा रहा है।",
      shelfLifeLabel: "सुरक्षित भंडारण अवधि",
      crop_onion: "प्याज़",
      crop_pumpkin: "कद्दू",
      crop_bitter_gourd: "करेला",
      crop_jute: "जूट",
      crop_brinjal: "बैंगन",
      crop_banana: "केला",
      crop_ginger: "अदरक",
      crop_chilli: "मिर्च",
      searchCropInsightsPlaceholder: "कोई भी फसल खोजें या लिखें (जैसे बैंगन, अदरक, मिर्च)...",
      searchAndAddCrop: '+ "{crop}" को सुझावों के लिए जोड़ें',
      recentCropsLabel: "हालिया",
      allSupportedCropsLabel: "फसलें व लाइव मंडी जिंस",
      customCropInsightBadge: "क्षेत्रीय प्रोफ़ाइल",
      cropPlaceSearchPlaceholder: "आज़माएं: Potato from Panjipara, Siliguri में धान...",
      liveRateTitle: "लाइव मंडी भाव खोज",
      exactMandiMatch: "सटीक मंडी मिलान",
      districtApmcMatch: "नज़दीकी APMC (~{km} किमी)",
      stateRegionalMatch: "राज्य / क्षेत्रीय APMC",
      noLiveRateMatch: "आज लाइव APMC डेटा उपलब्ध नहीं",
      noLiveRateDesc: "AGMARKNET पर आज {place} के पास {crop} की कोई लाइव प्रविष्टि नहीं मिली। नज़दीकी उपलब्ध मंडियाँ नीचे देखें।",
      arrivalDateLabel: "आवक तिथि",
      minMaxRangeLabel: "न्यूनतम–अधिकतम अंतर",
      nearbyMandisTitle: "नज़दीकी मंडी तुलना",
      calculateProfitCta: "लाभ की गणना करें →",
      findColdStorageCta: "{place} के पास कोल्ड स्टोरेज →",
      askCopilotRateCta: "एग्री कोपायलट से पूछें →",
      rateLookupLoading: "लाइव AGMARKNET भाव जांचे जा रहे हैं...",
      awayKm: "{km} किमी दूर",
      varietyFilterLabel: "किस्म (Variety)",
      allVarieties: "सभी किस्में",
      discoverOtherTitle: "अन्य मंडियों में आज के भाव खोजें",
      sortBestNet: "सर्वोत्तम शुद्ध लाभ",
      sortHighestPrice: "अधिकतम भाव",
      sortNearest: "नज़दीकी",
      opportunityHighlight:
        "{crop} को {market} ({km}) में +₹{diffQtl}/क्विंटल (+₹{diffKg}/किग्रा) अधिक भाव मिल रहा है",
      mspBenchmarkLabel: "सरकारी MSP मानक",
      aboveMsp: "MSP से ऊपर",
      belowMsp: "MSP से नीचे",
      atMsp: "MSP के बराबर",
      transportAllowanceNote:
        "अनुमानित शुद्ध लाभ में मूल्य अंतर से ₹{rate}/किमी/क्विंटल परिवहन खर्च घटाया गया है।",
      estNetLabel: "अनुमानित शुद्ध",
      openDosageCalcPill: "खाद व बीज कैलकुलेटर",
      voiceListening: "सुन रहा है...",
      voiceSearchBtn: "बोलकर खोजें",
      varietyEstimateNote:
        "आज {variety} {crop} की लाइव आवक नहीं है — क्षेत्रीय किस्म अनुमान दिखाया जा रहा है।",
    },
    smartSuggestions: {
      title: "स्मार्ट सुझाव",
      subtitle: "आपके मौसम, फसल और मंडी भाव के आधार पर त्वरित प्राथमिकताएं",
      tabAll: "सभी प्राथमिकताएं",
      tabCropSpray: "फसल व स्प्रे",
      tabMandiProfit: "मंडी व लाभ",
      tabStorageHealth: "भंडारण व स्वास्थ्य",
      urgentBadge: "प्राथमिकता",
      rainSprayAlertTitle: "पत्ती छिड़काव रोकें — {rain}% वर्षा जोखिम",
      rainSprayAlertDesc: "{crop} खेत में दवा छिड़काव टालें और जल निकासी जांचें।",
      calmSprayTitle: "छिड़काव के लिए उत्तम समय खुला है",
      calmSprayDesc: "धीमी हवा ({wind} किमी/घंटा) और {rain}% वर्षा जोखिम — {crop} पोषण के लिए सुरक्षित।",
      cropStageTipTitle: "{crop}: {stage} चरण कार्य",
      cropStageTipDesc: "{action} (दिन {day} / {total})।",
      irrigationTipTitle: "ET₀ जल संतुलन: {et0} मिमी/दिन",
      irrigationTipDesc: "{temp}°C तापमान और {humidity}% नमी — आवश्यकता अनुसार सुबह सिंचाई करें।",
      mandiBestTitle: "शीर्ष मंडी भाव: {commodity} ₹{price}",
      mandiBestDesc: "{market} अभी सबसे ऊंचा भाव दे रहा है — परिवहन के बाद लाभ जांचें।",
      mandiSpreadHoldTitle: "{commodity} भाव तुलना करें या रोकें",
      mandiSpreadHoldDesc: "मॉडल भाव आज की ₹{min}–₹{max} सीमा के निचले हिस्से में है।",
      storageCheckTitle: "नज़दीकी कोल्ड स्टोरेज और e-NAM जांचें",
      storageCheckDesc: "खराब होने वाली उपज भेजने से पहले 75 किमी के भीतर कोल्ड स्टोरेज देखें।",
      latestScanFollowupTitle: "नवीनतम पत्ती जांच: {disease}",
      latestScanFollowupDesc: "{crop} पर पहचाना गया ({severity}) — उपचार या दोबारा जांच देखें।",
      noRecentScanTitle: "निवारक पत्ती स्वास्थ्य जांच करें",
      noRecentScanDesc: "फफूंद या कीट तनाव जल्दी पकड़ने के लिए दिन की रोशनी में पत्ती स्कैन करें।",
      ctaScanner: "पत्ती स्कैनर खोलें →",
      ctaMandi: "मंडी भाव देखें →",
      ctaStorage: "कोल्ड स्टोरेज खोजें →",
      ctaAdvisor: "फसल सलाहकार खोलें →",
      ctaCropStage: "फसल चरण बदलें →",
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
      offlineSnapshotBanner:
        "ऑफ़लाइन मोड — अंतिम सिंक किया गया मौसम, फसल चरण, भाव और स्कैन दिखाए जा रहे हैं",
      switchToLight: "लाइट मोड में बदलें",
      switchToDark: "डार्क मोड में बदलें",
      languageSwitched: "भाषा बदलकर {lang} कर दी गई है",
      acres: "एकड़",
      acreShort: "एकड़",
      quintals: "क्विंटल",
      quintalShort: "क्विंटल",
      dismiss: "सूचना बंद करें",
      farmerFallback: "किसान",
      themeSwitched: "{theme} सक्रिय किया गया",
      lightModeName: "लाइट मोड",
      darkModeName: "डार्क मोड",
      loadingWorkspace: "आपका फ़ार्म वर्कस्पेस सिंक हो रहा है...",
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
      askAiBtn: "कृषि को-पायलट से पूछें",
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
      pendingNpk: "NPK जांच शेष",
      analyzeSoilCta: "मिट्टी जांचें →",
      npkReadyTag: "NPK तैयार",
      rainRisk24h: "24 घंटे वर्षा जोखिम",
      highRainAlert: "भारी वर्षा चेतावनी",
      clearWindow: "साफ़ मौसम",
      allViewFilter: "सभी",
      sprayFocusFilter: "स्प्रे फोकस",
      optimalLabel: "उत्तम",
      optimalSprayWindow: "छिड़काव का उत्तम समय",
      cautionSprayWindow: "सावधानी रखें",
      avoidSprayWindow: "छिड़काव न करें",
      sprayVerdictLabel: "स्प्रे सलाह",
      expectedRainMm: "{mm} मिमी अनुमानित",
      dryWindow: "शुष्क मौसम",
      peakRainPrefix: "शीर्ष:",
      noRainPeaks: "आज बारिश का शिखर नहीं",
      dewPointShort: "ओस",
      gustsShort: "झोंका",
      watchWindow: "सतर्क रहें",
      clearSprayWindow: "छिड़काव के लिए साफ़",
    },
    sprayWindow: {
      title: "छिड़काव और खेत गतिविधि समय",
      subtitle: "रीयल-टाइम 24 घंटे का छिड़काव टेलीमेट्री और खेत तैयारी",
      pesticideTitle: "कीटनाशक / पत्ती छिड़काव",
      irrigationTitle: "सिंचाई और जल संतुलन",
      windDriftTitle: "हवा बहाव और वाष्पीकरण",
      fertilizerTitle: "उर्वरक और खेत प्रवेश",
      nextBestWindow: "अगला उत्तम समय",
      noWindow48h: "अगले 48 घंटे में शांत समय नहीं",
      et0Label: "ET₀",
      dewPointLabel: "ओस बिंदु",
      gustsLabel: "तेज़ झोंके",
      pauseIrrigation: "रोकें",
      lightIrrigation: "हल्की सिंचाई",
      irrigateRecommended: "सिंचाई करें",
      lowDrift: "कम बहाव",
      highDriftRisk: "तेज़ बहाव जोखिम",
      fastEvap: "तेज़ वाष्पीकरण",
      safeAccess: "सुरक्षित प्रवेश",
      runoffRisk: "बह जाने का जोखिम",
      safeFieldDesc:
        "टॉप-ड्रेसिंग, निराई-गुड़ाई और कृषि मशीनरी चलाने के लिए अनुकूल स्थिति।",
      runoffRiskDesc:
        "अधिक वर्षा की संभावना से दानेदार उर्वरक बह सकते हैं या मिट्टी दब सकती है।",
      irrigationPauseDesc:
        "वर्षा संभावना ({rain}%) फसल की पानी की मांग (ET₀ {et0} मिमी/दिन) पूरी करती है।",
      irrigationLightDesc:
        "मध्यम जल मांग (ET₀ {et0} मिमी/दिन)। सुबह हल्की सिंचाई करें।",
      irrigationIrrigateDesc:
        "उच्च वाष्पोत्सर्जन (ET₀ {et0} मिमी/दिन, {temp}°C)। जड़ों में सिंचाई करें।",
      windDriftSafeDesc:
        "हवा {wind} किमी/घंटा (झोंके {gust} किमी/घंटा) और {humidity}% नमी छिड़काव को लक्ष्य पर रखती है।",
      windDriftHighDesc:
        "{gust} किमी/घंटा तक हवा के झोंके दवा बहा सकते हैं। मोटे नोज़ल चुनें या प्रतीक्षा करें।",
      windDriftEvapDesc:
        "कम आर्द्रता ({humidity}%) से दवा पत्ती पर सूखने से पहले उड़ सकती है।",
      timelineTitle: "24 घंटे की स्प्रे टाइमलाइन",
      nowLabel: "अभी",
      selectedSlotTipOptimal:
        "शांत हवा और कम वर्षा जोखिम — पत्तियों द्वारा अवशोषण के लिए उत्तम समय।",
      selectedSlotTipCaution:
        "मध्यम हवा या नमी — नोज़ल नीचे रखें और केवल सुबह जल्दी स्प्रे करें।",
      selectedSlotTipAvoid:
        "बारिश या तेज़ झोंके — रासायनिक छिड़काव अभी टालें।",
    },
    forecast7d: {
      title: "7-दिवसीय मौसम और स्प्रे उपयुक्तता",
      subtitle: "लाइव 7-दिवसीय कृषि पूर्वानुमान • विवरण के लिए किसी भी दिन पर टैप करें",
      overviewTab: "सारांश",
      sprayFocusTab: "स्प्रे फोकस",
      tempRainTab: "तापमान और वर्षा",
      highLowLabel: "अधिकतम / न्यूनतम",
      rainAmountLabel: "वर्षा",
      uvIndexLabel: "UV सूचकांक",
      et0DayLabel: "ET₀",
      windLabel: "हवा",
      humidityLabel: "आर्द्रता",
      recommendedActionLabel: "खेत सलाह",
      actionOptimal: "पत्ती छिड़काव, निराई और टॉप-ड्रेसिंग के लिए उत्तम दिन।",
      actionCaution: "केवल शांत भोर के समय छिड़काव करें; हवा की दिशा पर ध्यान दें।",
      actionAvoid: "छिड़काव और उर्वरक टालें; खेत की जल निकासी साफ़ रखें।",
    },
    pestRadar: {
      radarTitle: "कीट एवं रोग जोखिम रडार",
      radarSubtitle: "{crop} ({stage}) के लिए लाइव मौसम-आधारित जोखिम",
      checklistTitle: "स्मार्ट दैनिक खेत कार्य सूची",
      completedLabel: "{done} / {total} पूर्ण",
      addTaskPlaceholder: "नया कस्टम कार्य जोड़ें...",
      addTaskButton: "जोड़ें",
      latestScanLabel: "नवीनतम पत्ती स्कैन",
      noScanYet: "अभी तक कोई पत्ती स्कैन सहेजा नहीं गया",
      scanLeafNow: "अभी पत्ती स्कैन करें →",
      healthyBadge: "स्वस्थ",
      preventionTipLabel: "रोकथाम उपाय",
      riskLow: "कम",
      riskModerate: "मध्यम",
      riskHigh: "उच्च",
      triggers: {
        highHumidityRain: "उच्च आर्द्रता + वर्षा से फफूंद संक्रमण तेजी से फैलता है",
        warmHumidCanopy: "गर्म और नम फसल छत्र रोगजनकों को बढ़ावा देता है",
        warmDryStress: "गर्म शुष्क मौसम रस चूसने वाले कीटों का दबाव बढ़ाता है",
        coolDew: "ठंडी रातें और ओस ब्लाइट व रस्ट बीजाणु बढ़ाती हैं",
        stageVulnerability: "वर्तमान फसल अवस्था संक्रमण के प्रति संवेदनशील है",
        mildConditions: "मौसम सामान्य है — नियमित खेत निरीक्षण जारी रखें",
      },
      threats: {
        leafBlast: "लीफ ब्लास्ट (झोंका रोग)",
        bacterialBlight: "बैक्टीरियल लीफ ब्लाइट",
        brownPlantHopper: "भूरा फुदका (BPH)",
        yellowRust: "पीला रतुआ (Yellow Rust)",
        powderyMildew: "चूर्णिल आसिता (Powdery Mildew)",
        wheatAphids: "गेहूं माहू (Aphids)",
        lateBlight: "पछेती झुलसा (Late Blight)",
        earlyBlight: "अगेती झुलसा (Early Blight)",
        potatoAphids: "आलू माहू",
        tomatoLateBlight: "टमाटर पछेती झुलसा",
        leafCurlVirus: "पर्ण कुंचन वायरस (सफेद मक्खी)",
        fruitBorer: "फल छेदक इल्ली",
        alternariaBlight: "अल्टरनेरिया झुलसा",
        whiteRust: "सफेद रतुआ (White Rust)",
        mustardAphids: "सरसों माहू (चेपा)",
        fallArmyworm: "फॉल आर्मीवर्म",
        turcicumBlight: "टर्सिकम पत्ती झुलसा",
        stemBorer: "मक्का तना छेदक",
        blisterBlight: "ब्लिस्टर ब्लाइट",
        redSpiderMite: "लाल मकड़ी (Red Spider Mite)",
        teaMosquitoBug: "टी मॉस्किटो बग",
      },
      tips: {
        leafBlast: "अधिक यूरिया डालने से बचें और खेत में जल निकासी बनाए रखें।",
        bacterialBlight: "खेत में लगातार पानी न भरें; धब्बे बढ़ने पर ही विशेषज्ञ सलाह से कॉपर छिड़काव करें।",
        brownPlantHopper: "पौधों के निचले हिस्से की साप्ताहिक जांच करें; प्रकोप होने पर 2-3 दिन पानी निकाल दें।",
        yellowRust: "सुबह की रोशनी में ऊपरी पत्तियों पर पीली धारियां जांचें; शुरुआती हिस्सों को अलग करें।",
        powderyMildew: "हवा का प्रवाह बढ़ाएं और केवल शांत सुबह में घुलनशील गंधक का उपयोग करें।",
        wheatAphids: "पीले चिपचिपे ट्रैप लगाएं और मित्र कीट लेडीबर्ड बीटल को बचाएं।",
        lateBlight: "मेड़ों की निकासी ठीक रखें और लगातार नमी से पहले निवारक सुरक्षा अपनाएं।",
        earlyBlight: "नीचे की संक्रमित पत्तियां हटाएं और शाम को ऊपर से सिंचाई न करें।",
        potatoAphids: "नई पत्तियों के निचले हिस्से की जांच करें; शुरुआती प्रकोप पर नीम तेल का छिड़काव करें।",
        tomatoLateBlight: "हवा के लिए पौधों को सहारा दें और सिंचाई में पत्तियां गीली होने से बचें।",
        leafCurlVirus: "सफेद मक्खी के लिए पीले स्टिकी ट्रैप लगाएं और गंभीर पौधे समय पर निकालें।",
        fruitBorer: "फेरोमोन ट्रैप (5/एकड़) लगाएं और फूलों के गुच्छों में अंडों की जांच करें।",
        alternariaBlight: "मेड़ों के पास खरपतवार साफ रखें और अधिक सिंचाई से बचें।",
        whiteRust: "पत्तियों के नीचे सफेद फफोले जांचें और संतुलित पोटाश पोषण बनाए रखें।",
        mustardAphids: "फूल वाली टहनियों की रोज जांच करें; कॉलोनी बढ़ने से पहले नीम-आधारित स्प्रे करें।",
        fallArmyworm: "गभा (whorl) पत्तियों में बुरादे जैसे निशान जांचें और जैविक नियंत्रण अपनाएं।",
        turcicumBlight: "खेत की जल निकासी सुधारें और जलभराव वाले निचले हिस्सों से बचें।",
        stemBorer: "सूखे डेड-हार्ट तुरंत हटाएं और पतंगों के लिए फेरोमोन ट्रैप लगाएं।",
        blisterBlight: "सुबह की धूप के लिए छाया वृक्षों की छंटाई रखें और तुड़ाई चक्र का पालन करें।",
        redSpiderMite: "शुष्क मौसम में पत्तियों पर तांबे जैसा रंग जांचें; प्राकृतिक शिकारी कीट बचाएं।",
        teaMosquitoBug: "सुबह जल्दी कोमल कोंपलों का निरीक्षण करें और आसपास के खरपतवार काट दें।",
      },
      tasks: {
        scoutLowerLeaves: "निचली पत्तियों पर शुरुआती फफूंद या झुलसा धब्बों की जांच करें",
        clearDrainage: "संभावित बारिश से पहले खेत की जल निकासी नालियां साफ करें",
        pauseFoliarSpray: "तेज़ हवा व बारिश थमने तक रासायनिक पत्ती छिड़काव रोकें",
        morningSprayWindow: "निर्धारित पत्ती पोषण के लिए शांत सुबह का उपयोग करें",
        irrigateMorning: "गर्मी व ET₀ कम करने के लिए सुबह हल्की सिंचाई करें",
        skipIrrigationRain: "आज सिंचाई टालें — संभावित वर्षा से नमी पूरी होगी",
        checkTopDressing: "संतुलित नाइट्रोजन/पोटाश टॉप-ड्रेसिंग के लिए फसल की जांच करें",
        monitorAphidsSticky: "माहू/सफेद मक्खी के लिए पीले स्टिकी ट्रैप व पत्तियों के नीचे जांचें",
        checkSoilMoisture: "अगली सिंचाई से पहले जड़ क्षेत्र की नमी जांचें",
        inspectHarvestReadiness: "कटाई तैयारी से पहले दाने/फल की परिपक्वता व नमी जांचें",
      },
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
      scanStep1: "पत्ती की स्पष्टता जांची जा रही है...",
      scanStep2: "धब्बों व रंग स्पेक्ट्रम का मानचित्रण...",
      scanStep3: "उपचार योजना तैयार हो रही है...",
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
      cameraLiveTitle: "लाइव पत्ती कैमरा",
      cameraLiveHint: "फसल की पत्ती को फ्रेम के बीच में रखें और फ़ोटो कैप्चर करें।",
      capturePhotoBtn: "फ़ोटो कैप्चर करें",
      switchCameraBtn: "कैमरा बदलें",
      cancelCameraBtn: "रद्द करें",
      cameraUnavailableNotice: "इस डिवाइस पर कैमरा उपलब्ध नहीं है",
      cameraDeniedNotice: "कैमरा अनुमति अस्वीकृत — ब्राउज़र साइट सेटिंग्स में अनुमति दें",
      cameraBusyNotice: "कैमरा अभी किसी अन्य ऐप द्वारा उपयोग में है",
      cameraOpeningBtn: "कैमरा खुल रहा है...",
      shareReport: "रिपोर्ट साझा करें",
      scanSavedToast: "पत्ती स्कैन Cloudinary और स्कैन इतिहास में सहेजा गया",
      savedLocalFallbackToast: "स्कैन इतिहास में स्थानीय रूप से सहेजा गया (क्लाउड चेतावनी: {reason})",
      scanDeletedToast: "स्कैन इतिहास से हटाया गया",
      filterAll: "सभी",
      filterHealthy: "स्वस्थ",
      filterAttention: "ध्यान दें",
      clarityGood: "अच्छी स्पष्टता",
      clarityLowLight: "कम रोशनी — अधिक उजाले में जाएं",
      clarityBlurry: "थोड़ा धुंधला",
      cropHintLabel: "फसल संकेत",
      affectedPartLabel: "प्रभावित भाग",
      hintAuto: "स्वतः पहचान",
      partLeaf: "पत्ती",
      partStem: "तना",
      partFruit: "फल",
      severityMeterLabel: "प्रभावित गंभीरता स्तर",
      compareLastScan: "पिछले स्कैन से तुलना करें",
      hideCompare: "तुलना छिपाएं",
      previousScanLabel: "पिछला स्कैन",
      currentScanLabel: "वर्तमान स्कैन",
      severityImproved: "पिछले स्कैन की तुलना में सुधार हुआ",
      severityWorsened: "पिछले स्कैन की तुलना में गंभीरता बढ़ी",
      severityUnchanged: "पिछले स्कैन जैसी ही स्थिति",
      saveSummary: "सारांश सहेजें",
      newScanBtn: "नया स्कैन",
      searchScansPlaceholder: "स्कैन खोजें...",
      noSavedScansShort: "अभी कोई सहेजा गया स्कैन नहीं",
      savedScansCount: "{count} सहेजे गए स्कैन",
      zoomInspectLabel: "ज़ूम / जांचें",
      cropAndPartLabel: "फसल व भाग",
      pinScan: "पिन करें",
      unpinScan: "पिन हटाएं",
      renameScan: "नाम बदलें",
      moreScanActions: "स्कैन विकल्प",
      showScanSidebar: "स्कैन इतिहास खोलें",
      hideScanSidebar: "स्कैन इतिहास समेटें",
      clearAllScansBtn: "सभी हटाएं",
      confirmClearAllScans: "पुष्टि करें",
      lightboxHint: "बंद करने के लिए बाहर क्लिक करें या Esc दबाएं",
      needsAttentionBadge: "ध्यान दें",
      askCopilotMenu: "कृषि को-पायलट से पूछें",
      downloadReportMenu: "रिपोर्ट डाउनलोड करें",
      reportDownloadedToast: "पत्ती जांच रिपोर्ट डाउनलोड हो गई!",
      cameraCenterHint: "पत्ती को फ्रेम के बीच में रखें",
      cameraTorchToggle: "फ्लैश चालू/बंद करें",
      cameraGalleryBtn: "गैलरी",
      cameraRetakeBtn: "फिर से लें",
      cameraUsePhotoBtn: "फ़ोटो उपयोग करें",
      cameraReviewTitle: "पत्ती की फ़ोटो जांचें",
      cameraSquareCropBtn: "चौकोर क्रॉप",
      cameraFullFrameBtn: "पूरा फ्रेम",
      sprayReadyGood: "आज छिड़काव के लिए उपयुक्त — हवा {wind} किमी/घंटा, बारिश {rain}%",
      sprayReadyCaution: "सावधानी से छिड़काव करें — हवा {wind} किमी/घंटा, बारिश {rain}%",
      sprayReadyDelay: "छिड़काव टालें — तेज़ बारिश ({rain}%) या हवा ({wind} किमी/घंटा)",
      sprayWeatherLoading: "छिड़काव सुरक्षा के लिए स्थानीय मौसम जांच रहा है...",
      activeAgentLabel: "सक्रिय तत्व",
      dosagePerLiterLabel: "मात्रा / लीटर",
      dosagePerAcreLabel: "मात्रा / एकड़",
      intervalLabel: "छिड़काव अंतराल",
      phiBadgeLabel: "सुरक्षा / PHI",
      printReportBtn: "प्रिंट",
      openCameraBtn: "कैमरा खोलें",
      uploadGalleryBtn: "गैलरी से अपलोड करें",
      readySizeBadge: "{size} • तैयार",
      qualitySharpOk: "स्पष्टता",
      qualitySharpBlur: "धुंधला — स्थिर पकड़ें",
      qualityLightOk: "रोशनी",
      qualityLightWarn: "अंधेरा / तेज चमक",
      qualityLeafOk: "पत्ती पहचानी गई",
      qualityLeafMissing: "पत्ती नहीं दिखी",
      fieldTrendTitle: "खेत स्वास्थ्य रुझान (30 दिन)",
      fieldTrendRecurring: "पिछले 30 दिनों में {disease} {count}× बार मिला",
      fieldTrendClear: "स्वस्थ पैटर्न — पिछले 30 दिनों में कोई दोहराव नहीं",
      trendImproving: "सुधार हो रहा है",
      trendRecurring: "बार-बार चेतावनी",
      trendStable: "निगरानी जारी",
      checklistTitle: "उपचार कार्य सूची",
      checklistIsolate: "प्रभावित हिस्से को चिह्नित/अलग करें",
      checklistFirstSpray: "सुझाया गया पहला छिड़काव करें",
      checklistRescan5Days: "5 दिन बाद फिर से पत्ती स्कैन करें",
      calcSprayDosageBtn: "छिड़काव मात्रा कैलकुलेटर",
      logCostKhataBtn: "खर्च खाता में जोड़ें",
      costLoggedKhataToast: "उपचार खर्च फ़ार्म खाता में सहेजा गया",
      analyzeLeafNowBtn: "अभी पत्ती जांचें",
      partRoot: "जड़",
      hintBrinjal: "बैंगन",
      spreadRiskLabel: "फैलाव जोखिम स्कोर",
      riskLow: "कम जोखिम",
      riskElevated: "बढ़ा हुआ जोखिम",
      riskUrgent: "तुरंत कार्रवाई",
      rescanReminder: "सुधार की पुष्टि के लिए {date} को फिर स्कैन करें",
      sortNewest: "नवीनतम",
      sortRisk: "उच्च जोखिम",
      runAiDiagnosisArrow: "AI जांच चलाएं →",
      compareBeforeAfter: "पहले व बाद की तुलना",
      cameraShortBtn: "कैमरा",
      galleryShortBtn: "गैलरी",
      changePhotoBtn: "फ़ोटो बदलें",
      lowFoliageWarn: "पत्ती कम या नहीं दिखी",
      lowFoliageHint: "कैमरा फसल की पत्ती के पास ले जाएं",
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
      levelLow: "कम",
      levelOptimal: "आदर्श",
      levelHigh: "उच्च",
      phZoneAcidic: "अम्लीय",
      phZoneNeutral: "उदासीन",
      phZoneAlkaline: "क्षारीय",
      syncedClimateTitle: "सिंक किया गया लाइव मौसम",
      humidityLabel: "आर्द्रता",
      setActiveCropBtn: "सक्रिय फसल के रूप में सेट करें →",
      activeCropSetToast: "{crop} को आपकी सक्रिय डैशबोर्ड फसल के रूप में सेट किया गया",
      soilBalanceTitle: "N-P-K और pH संतुलन",
    },
    chat: {
      title: "कृषि को-पायलट",
      shortTitle: "कोपायलट",
      historyHeading: "चैट इतिहास",
      subtitle:
        "खेत के लाइव मौसम, फसल चरण और मिट्टी के संदर्भ में सवाल पूछें।",
      placeholder: "Agri Copilot से पूछें...",
      send: "भेजें",
      listening: "सुन रहे हैं... अभी बोलें",
      voiceNotSupported:
        "वॉयस इनपुट के लिए Chrome या Edge ब्राउज़र उपयोग करें।",
      readAloud: "सुनें",
      stopReading: "रोकें",
      quickPromptsTitle: "त्वरित प्रश्न",
      clearChat: "साफ़ करें",
      newChat: "नई चैट",
      translateChat: "चैट अनुवाद करें",
      translating: "अनुवाद हो रहा है...",
      translatedSuccess: "चैट का {lang} में अनुवाद हो गया",
      readyTitle: "कृषि को-पायलट तैयार है",
      readyDesc:
        "नीचे दिया कोई विषय कार्ड चुनें, सवाल लिखें या {lang} में बोलने के लिए माइक दबाएं।",
      geminiAi: "Gemini AI",
      thinking: "खेत के डेटा का विश्लेषण हो रहा है...",
      speakQuery: "बोलकर पूछें",
      copyAnswer: "कॉपी करें",
      copiedToast: "उत्तर क्लिपबोर्ड पर कॉपी हो गया",
      followUpsTitle: "आगे के सुझावित प्रश्न",
      composerHint: "भेजने के लिए Enter • नई पंक्ति के लिए Shift+Enter",
      catPestTitle: "कीट एवं रोग",
      catPestPrompt: "{crop} की पत्तियों पर धब्बे या कीट के लक्षण दिखने पर सुरक्षित पहचान और उपचार कैसे करें?",
      catFertilizerTitle: "उर्वरक एवं NPK",
      catFertilizerPrompt: "अभी {crop} के लिए संतुलित NPK मात्रा और पर्णीय छिड़काव क्या होना चाहिए?",
      catIrrigationTitle: "सिंचाई एवं मौसम",
      catIrrigationPrompt: "{temp}°C तापमान और {rain}% बारिश की संभावना में {crop} की सिंचाई कैसे करें?",
      catMandiTitle: "मंडी एवं बिक्री समय",
      catMandiPrompt: "क्या मुझे नज़दीकी मंडी में {crop} अभी बेचनी चाहिए या बेहतर दाम के लिए स्टोर करें?",
      followUp1: "{crop} के लिए प्रति एकड़ सटीक जैविक मात्रा बताएं",
      followUp2: "छिड़काव से पहले मौसम की कौन-सी सावधानियाँ रखें?",
      followUp3: "इसका उपज गुणवत्ता और भंडारण अवधि पर क्या असर होगा?",
      historyBtn: "इतिहास",
      historyTitle: "चैट इतिहास",
      noSavedChats: "अभी कोई सहेजी गई चैट नहीं",
      clearAllHistory: "सारा इतिहास साफ़ करें",
      deleteChat: "चैट हटाएं",
      chatDeletedToast: "चैट हटाई गई",
      undoBtn: "पूर्ववत करें",
      convertingChat: "चैट को {lang} में बदला जा रहा है...",
      messagesCount: "{count} संदेश",
      chatLanguage: "चैट भाषा",
      searchChatsPlaceholder: "चैट खोजें...",
      shareChat: "चैट साझा करें",
      copyTranscript: "पूरी चैट कॉपी करें",
      shareWhatsApp: "WhatsApp पर भेजें",
      nativeShare: "डिवाइस से साझा करें",
      transcriptCopiedToast: "चैट ट्रांसक्रिप्ट क्लिपबोर्ड पर कॉपी हो गई",
      todayGroup: "आज",
      prev7DaysGroup: "पिछले 7 दिन",
      earlierGroup: "पहले",
      toggleHistoryPanel: "इतिहास पैनल खोलें/बंद करें",
      clearAllBtn: "सभी हटाएं",
      confirmClearAll: "पुष्टि करें",
      savedChatsCount: "{count} सहेजी गई चैट",
      shareReply: "साझा करें",
      pinChat: "चैट पिन करें",
      unpinChat: "पिन हटाएं",
      renameChat: "नाम बदलें",
      moreActions: "चैट विकल्प",
      saveRename: "सहेजें",
      cancelRename: "रद्द करें",
      pinnedGroup: "पिन की गई",
      showSidebar: "चैट इतिहास साइडबार खोलें",
      hideSidebar: "चैट इतिहास साइडबार समेटें",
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
      unitQuintal: "₹ / क्विंटल",
      unitKg: "₹ / किग्रा",
      perQuintalShort: "क्विंटल",
      perKgShort: "किग्रा",
      approxPerKg: "≈ ₹{price}/किग्रा",
      wholesaleFloorNote: "प्रति किलोग्राम दरें खुदरा मार्जिन से पहले थोक APMC आधार भाव दर्शाती हैं।",
      modalPriceKgInputLabel: "मॉडल भाव (₹ / किग्रा)",
      yieldKgInputLabel: "उपज (किग्रा / एकड़)",
      transportCostLabel: "अनुमानित परिवहन व मंडी खर्च (₹)",
      estYieldKgUnit: "किग्रा",
      smartSuggestionsTitle: "स्मार्ट लाभ सुझाव",
      bestMandiTitle: "सर्वश्रेष्ठ मंडी भाव अलर्ट",
      bestMandiDesc: "{market} पर ऊंचा भाव ({price}) — परिवहन से पहले +{extra} अतिरिक्त मिल सकते हैं।",
      bestMandiOptimal: "लोड किए गए {commodity} बाजारों में यह मंडी अभी शीर्ष भाव दे रही है।",
      breakEvenTitle: "ब्रेक-ईवन बिक्री मूल्य",
      breakEvenDesc: "इनपुट और परिवहन लागत निकालने के लिए न्यूनतम दर",
      coldStorageTipTitle: "अभी बेचें बनाम कोल्ड स्टोरेज",
      coldStorageHoldDesc: "मॉडल भाव आज की {min}–{max} सीमा के निचले 35% में है। भंडारण से बेहतर भाव मिल सकता है।",
      coldStorageSellDesc: "वर्तमान मॉडल भाव मजबूत क्षेत्र में है — अभी बेचने पर अच्छा लाभ सुरक्षित होगा।",
      findColdStorageCta: "नज़दीकी कोल्ड स्टोरेज खोजें →",
      marginTight: "कम मार्जिन",
      marginHealthy: "संतुलित",
      marginStrong: "मजबूत",
      marginTipTight: "परिवहन व दवा लागत सीमित रखें या ऊंचे भाव वाली मंडी से तुलना करें।",
      marginTipHealthy: "संतुलित रिटर्न — अंतिम बिक्री से पहले 7-दिन का ट्रेंड देखें।",
      marginTipStrong: "मजबूत शुद्ध मार्जिन — गिरावट से बचने के लिए आंशिक बिक्री अभी तय करें।",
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
      sessionTitle: "सत्र और सुरक्षा गतिविधि",
      sessionStatusActive: "सक्रिय",
      signedInAtLabel: "साइन इन समय",
      lastActiveLabel: "अंतिम सक्रियता",
      deviceLabel: "डिवाइस व ब्राउज़र",
      idlePolicyLabel: "ऑटो-लॉगआउट नीति",
      idlePolicyStandard: "2 घंटे निष्क्रियता या 12 घंटे अधिकतम सत्र",
      idlePolicyExtended: "24 घंटे निष्क्रियता या 7-दिन का विस्तारित सत्र",
      signOutAllBtn: "सभी डिवाइस से साइन आउट करें",
      activeDurationLabel: "सक्रिय अवधि",
      storageTabScans: "सहेजे गए पत्ती स्कैन",
      storageTabChats: "सहेजी गई एग्री कोपायलट चैट",
      syncCloudLocal: "क्लाउड + लोकल सिंक",
      syncLocalOnly: "स्थानीय रूप से सहेजा गया (Supabase स्कीमा जांचें)",
      syncSyncing: "स्टोरेज सिंक हो रहा है...",
      refreshSyncBtn: "सिंक रीफ्रेश",
      viewFullReportBtn: "पूरी रिपोर्ट देखें",
      openChatBtn: "चैट खोलें",
      noSavedChatsMsg: "अभी कोई सहेजी गई एग्री कोपायलट चैट नहीं है।",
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
      keepSignedIn: "मुझे साइन इन रखें (7 दिनों तक)",
      loggedOutNotice: "आप साइन आउट हो गए हैं।",
      signedOutAllNotice: "आपको सभी डिवाइस से साइन आउट कर दिया गया है।",
      signedOutRemotelyNotice: "आपका सत्र किसी अन्य डिवाइस से समाप्त कर दिया गया है। कृपया पुनः साइन इन करें।",
      sessionExpiredNotice: "निष्क्रियता के कारण आपका सत्र समाप्त हो गया। कृपया पुनः साइन इन करें।",
      signOutModalTitle: "SmartAgri AI से साइन आउट करें?",
      signOutModalSubtitle: "इस ब्राउज़र पर सत्र समाप्त करने से पहले अपनी वर्तमान स्थिति देखें।",
      signOutConfirmBtn: "साइन आउट करें",
      carouselMandiTitle: "बहु-मंडी एवं किस्म भाव रडार",
      carouselMandiDesc: "लाइव AGMARKNET किस्म अंतर और बेहतर मंडी तुलना",
      carouselVisionTitle: "डॉट-रिपल AI पत्ती जांच",
      carouselVisionDesc: "तुरंत रोग पहचान और जैविक व रासायनिक उपचार",
      carouselWeatherTitle: "7-दिवसीय कृषि मौसम व कोल्ड स्टोरेज",
      carouselWeatherDesc: "स्प्रे विंडो और नज़दीकी कोल्ड स्टोरेज मार्गदर्शन",
      invalidEmailHint: "कृपया सही ईमेल पता दर्ज करें (जैसे name@domain.com)।",
      pwStrengthWeak: "कमज़ोर",
      pwStrengthFair: "सामान्य",
      pwStrengthGood: "अच्छा",
      pwStrengthStrong: "मज़बूत",
      pwRuleChars: "8+ अक्षर",
      pwRuleNumber: "संख्या",
      pwRuleSymbol: "विशेष चिह्न",
      signOutAllDevicesBtn: "सभी डिवाइस से साइन आउट करें",
      signingOutLabel: "साइन आउट हो रहा है...",
      activeForLabel: "{duration} से सक्रिय",
      lastActivityLabel: "अंतिम गतिविधि",
      tabSignIn: "साइन इन",
      tabCreateAccount: "खाता बनाएं",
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
      quickCitiesLabel: "प्रमुख केंद्र:",
      quickLiveGps: "लाइव GPS",
      quickCitySiliguri: "सिलीगुड़ी",
      quickCityPatna: "पटना",
      quickCityKolkata: "कोलकाता",
    },
    cropStage: {
      cardTitle: "सक्रिय फसल चरण",
      changeBtn: "फसल / चरण बदलें",
      advanceBtn: "अगला चरण",
      dayProgress: "दिन {day} / {total}",
      harvestIn: "कटाई में {days} दिन शेष",
      harvestReadyNow: "कटाई के लिए तैयार",
      nextActionLabel: "अगला कार्य",
      cropLabel: "सक्रिय फसल",
      stageLabel: "विकास चरण",
      sowingDateLabel: "बुवाई की तारीख (वैकल्पिक)",
      clearDateBtn: "चरण अनुमान उपयोग करें",
      saveBtn: "फसल चरण लागू करें",
      cancelBtn: "रद्द करें",
      weatherIdeal: "चरण के लिए अनुकूल मौसम",
      weatherWatch: "नमी और हवा पर ध्यान दें",
      weatherProtect: "मौसम से फसल की रक्षा करें",
      updatedToast: "सक्रिय फसल अपडेट: {crop} • {stage}",
      crop_wheat: "गेहूँ",
      crop_rice: "धान / चावल",
      crop_potato: "आलू",
      crop_tomato: "टमाटर",
      crop_mustard: "सरसों",
      crop_maize: "मक्का",
      crop_tea: "चाय",
      stage_sowing: "बुवाई",
      stage_germination: "अंकुरण",
      stage_vegetative: "वानस्पतिक वृद्धि",
      stage_flowering: "फूल आना",
      stage_fruiting: "दाना / फल बनना",
      stage_harvest: "कटाई के लिए तैयार",
      action_sowing: "ऊपरी मिट्टी में हल्की नमी रखें और बेसल फास्फोरस-पोटाश दें।",
      action_germination: "समान अंकुरण जांचें और खेत में जलभराव न होने दें।",
      action_vegetative: "नाइट्रोजन की टॉप-ड्रेसिंग करें और पत्तियों की निगरानी रखें।",
      action_flowering: "नियमित सिंचाई बनाए रखें; तेज धूप में छिड़काव टालें।",
      action_fruiting: "दाने व फल भरने के लिए पोटाश दें और झुलसा रोग जांचें।",
      action_harvest: "सूखे मौसम में कटाई करें और नज़दीकी मंडी व कोल्ड स्टोरेज देखें।",
    },
    dosageCalc: {
      title: "भारतीय भूमि-इकाई व खाद / बीज मात्रा कैलकुलेटर",
      subtitle: "यूरिया, डीएपी, एमओपी और बीज की सटीक मात्रा किग्रा व 50 किग्रा बोरी में",
      cropLabel: "फसल",
      varietyLabel: "किस्म",
      areaLabel: "क्षेत्रफल",
      unitLabel: "इकाई",
      unitAcre: "एकड़",
      unitBigha: "बीघा",
      unitKatha: "कठ्ठा",
      unitHectare: "हेक्टेयर",
      bighaRegionLabel: "बीघा मानक",
      bighaWbAssam: "बंगाल / असम (~0.33 एकड़)",
      bighaBiharUp: "बिहार / यूपी (~0.62 एकड़)",
      bighaStandard: "मानक (0.40 एकड़)",
      ureaLabel: "यूरिया (46% N)",
      dapLabel: "डीएपी (18-46-0)",
      mopLabel: "एमओपी (60% K)",
      seedRateLabel: "बीज दर",
      bagsUnit: "बोरी (50 किग्रा)",
      splitScheduleTitle: "अनुशंसित खाद समय-सारणी",
      basalLabel: "बुवाई/रोपाई (Basal)",
      topDressLabel: "टॉप-ड्रेसिंग",
      estCostLabel: "अनुमानित खाद खर्च",
      sendToProfitBtn: "लाभ कैलकुलेटर में भेजें",
      sentToProfitToast: "अनुमानित खाद खर्च मंडी लाभ कैलकुलेटर में जोड़ दिया गया है!",
    },
    khata: {
      title: "फार्म खाता — सीज़न खर्च और उपज बही",
      subtitle: "हर फसल के लिए बीज, खाद खर्च, उपज बिक्री, ROI और ब्रेक-ईवन लागत का हिसाब रखें।",
      totalSpent: "कुल खर्च",
      totalRevenue: "कुल आय",
      netProfit: "शुद्ध लाभ",
      roiLabel: "सीज़न ROI",
      breakEvenLabel: "वास्तविक ब्रेक-ईवन",
      logSaleForBreakEven: "गणना के लिए बिक्री दर्ज करें",
      spendingBreakdownTitle: "श्रेणी अनुसार खर्च विवरण",
      quickAddTitle: "नई प्रविष्टि जोड़ें",
      addExpenseBtn: "खर्च जोड़ें",
      addSaleBtn: "फसल बिक्री जोड़ें",
      cropLabel: "फसल",
      categoryLabel: "खर्च श्रेणी",
      quantityLabel: "मात्रा",
      unitLabel: "इकाई",
      rateLabel: "दर (₹)",
      amountLabel: "कुल राशि",
      dateLabel: "तिथि",
      noteLabel: "टिप्पणी (वैकल्पिक)",
      notePlaceholder: "जैसे 2 बोरी यूरिया, ट्रैक्टर किराया, मंडी बिक्री",
      ledgerTitle: "सीज़न लेन-देन बही",
      allTab: "सभी",
      expensesTab: "खर्च",
      salesTab: "बिक्री",
      searchPlaceholder: "नोट या फसल खोजें...",
      allCropsFilter: "सभी फसलें",
      emptyTitle: "अभी कोई प्रविष्टि नहीं है",
      emptyDesc: "सीज़न का शुद्ध लाभ देखने के लिए अपना पहला खर्च या फसल बिक्री दर्ज करें।",
      exportCsvBtn: "CSV डाउनलोड",
      whatsappSummaryBtn: "WhatsApp सारांश",
      logToKhataBtn: "फार्म खाता में दर्ज करें",
      loggedFromCalcToast: "खाद लागत फार्म खाता में दर्ज हो गई!",
      loggedFromMandiToast: "फसल बिक्री फार्म खाता में दर्ज हो गई!",
      entrySavedToast: "फार्म खाता में प्रविष्टि सहेजी गई!",
      entryUpdatedToast: "फार्म खाता की प्रविष्टि अपडेट की गई!",
      entryDeletedToast: "फार्म खाता से प्रविष्टि हटाई गई।",
      csvDownloadedToast: "फार्म खाता CSV डाउनलोड हो गई!",
      invalidAmountError: "कृपया ₹0 से अधिक सही राशि दर्ज करें।",
      editEntryTitle: "खाता प्रविष्टि संपादित करें",
      editEntryBtn: "संपादित करें",
      saveChangesBtn: "बदलाव सहेजें",
      cancelEditBtn: "रद्द करें",
      seasonAll: "सभी मौसम",
      seasonKharif: "खरीफ (जून–अक्टू)",
      seasonRabi: "रबी (नवं–मार्च)",
      seasonZaid: "जायद (अप्रै–मई)",
      cropBreakdownTitle: "फसल-वार लाभ और हानि",
      spentShort: "खर्च",
      revShort: "आय",
      netShort: "शुद्ध",
      cat_seeds: "बीज",
      cat_fertilizer: "उर्वरक / खाद",
      cat_pesticide: "कीटनाशक / स्प्रे",
      cat_irrigation: "सिंचाई",
      cat_labor: "मजदूरी",
      cat_machinery: "मशीनरी / ईंधन",
      cat_transport: "परिवहन / मंडी शुल्क",
      cat_storage: "कोल्ड स्टोरेज",
      cat_other: "अन्य",
    },
  },
  bn: {
    appName: "AgriSmart AI",
    tagline: "স্মার্ট কৃষি সহায়ক",
    nav: {
      dashboard: "ড্যাশবোর্ড",
      scanner: "পাতা স্ক্যানার",
      advisor: "ফসল পরামর্শ",
      chat: "কৃষি কো-পাইলট",
      market: "মান্ডি ও লাভ",
      khata: "ফার্ম খাতা",
      storage: "ফসল-পরবর্তী ও হিমঘর",
      suggestions: "স্মার্ট পরামর্শ",
      history: "ইতিহাস ও প্রোফাইল",
      mobileHome: "হোম",
      mobileScanner: "স্ক্যান",
      mobileMandi: "মান্ডি",
      mobileStorage: "হিমঘর",
      mobileChat: "কো-পাইলট",
      mobileProfile: "প্রোফাইল",
      mobileSuggestions: "পরামর্শ",
      mobileMore: "আরও",
      moreToolsTitle: "আরও টুলস ও অ্যাকাউন্ট",
      moreSuggestionsDesc: "জাত ও বিভিন্ন বাজারের দর",
      moreKhataDesc: "মৌসুমের খরচ ও ফসল বিক্রির খাতা",
      moreAdvisorDesc: "মাটির NPK ও ফসল পরিকল্পনা",
      moreStorageDesc: "নিকটস্থ হিমঘর ও সরকারি প্রকল্প",
      moreDosageDesc: "একর / বিঘা ইউরিয়া-ডিএপি ক্যালকুলেটর",
      moreHistoryDesc: "সংরক্ষিত স্ক্যান, চ্যাট ও সেশন",
      quickPreferencesLabel: "দ্রুত পছন্দসমূহ",
      groupCore: "মূল অংশ",
      groupIntelligence: "AI পরামর্শ",
      groupMarketsOps: "বাজার ও সংরক্ষণ",
    },
    suggestionsHub: {
      title: "স্মার্ট কৃষি পরামর্শ কেন্দ্র",
      subtitle: "আপনার খামারের জন্য লাইভ মান্ডি বিক্রয় কৌশল, হিমঘর নির্দেশিকা ও ফসলের যত্ন",
      tabAll: "সব পরামর্শ",
      tabSell: "কোথায় বিক্রি করবেন",
      tabStore: "কোথায় সংরক্ষণ করবেন",
      tabField: "ফসল ও মাঠের যত্ন",
      bestMandiLabel: "সর্বোচ্চ দরের মান্ডি",
      priceSpreadLabel: "সর্বনিম্ন থেকে পার্থক্য",
      extraProfitLabel: "সম্ভাব্য অতিরিক্ত লাভ / একর",
      verdictSellNow: "এখনই বিক্রি করুন",
      verdictHoldWatch: "অপেক্ষা ও নজর রাখুন",
      verdictHoldStorage: "হিমঘরে রাখুন",
      selloutChecklistTitle: "বাজার বিক্রয় কৌশল তালিকা",
      selloutTip1: "সর্বোচ্চ মডাল দর পেতে ওজনের আগে ফসল গ্রেডিং ও বাছাই করুন।",
      selloutTip2: "নিলাম শেষ হওয়ার আগে সকাল ৬:০০ – ৮:৩০টার মধ্যে মান্ডি গেটে পৌঁছানোর চেষ্টা করুন।",
      selloutTip3: "পরিবহন খরচ ₹{threshold}/কুইন্টালের নিচে রাখুন যাতে অন্য মান্ডিতে লাভ থাকে।",
      selloutTip4: "ব্রেক-ইভেন সতর্কতা: ₹{breakEvenQtl}/কুইন্টাল (₹{breakEvenKg}/কেজি)-এর নিচে বিক্রি করবেন না।",
      openProfitCalcCta: "লাভ ক্যালকুলেটর খুলুন →",
      storageRecTitle: "ফসল-পরবর্তী সংরক্ষণ নির্দেশিকা",
      perishabilityLabel: "নষ্ট হওয়ার প্রবণতা",
      spoilageRiskLabel: "পচনের ঝুঁকি",
      riskLow: "কম",
      riskModerate: "মাঝারি",
      riskHigh: "উচ্চ",
      idealTempLabel: "আদর্শ তাপমাত্রা",
      idealRhLabel: "লক্ষ্য আর্দ্রতা",
      locateStorageCta: "নিকটস্থ হিমঘর খুঁজুন →",
      storeHoldDesc: "শীতল আবহাওয়া বা কম বাজার দর {crop} হিমঘরে সংরক্ষণের পক্ষে অনুকূল।",
      storeSellDesc: "{humidity}% আর্দ্রতা ও {temp}°C তাপমাত্রায় {crop} নষ্ট হওয়ার ঝুঁকি বাড়ে — দ্রুত প্রি-কুল করুন বা বিক্রি করুন।",
      fieldCareTitle: "ফসল ও মাঠের যত্নের অগ্রাধিকার",
      fieldStageAction: "সক্রিয় ধাপের করণীয়",
      fieldSprayWindow: "স্প্রে ও আবহাওয়ার সময়",
      fieldDiseaseCheck: "প্রতিরোধমূলক পাতার স্বাস্থ্য",
      openLeafScannerCta: "লিফ স্ক্যানার খুলুন →",
      openCropAdvisorCta: "ক্রপ অ্যাডভাইজার খুলুন →",
      allInsightsHeading: "শীর্ষ অগ্রাধিকারের পরামর্শ",
      cropSelectorLabel: "পরামর্শের জন্য ফসল বাছুন",
      syncedActiveBadge: "ড্যাশবোর্ড সক্রিয় ফসলের সাথে সিঙ্ক",
      customCropBadge: "কাস্টম ফসল দৃশ্য",
      setDashboardCropBtn: "ড্যাশবোর্ড সক্রিয় ফসল সেট করুন",
      noLiveMandiNote: "আজ {crop}-এর লাইভ APMC দর লোড হয়নি — আঞ্চলিক মানদণ্ড ও নিকটতম বাজার তথ্য দেখানো হচ্ছে।",
      shelfLifeLabel: "নিরাপদ সংরক্ষণ সময়",
      crop_onion: "পেঁয়াজ",
      crop_pumpkin: "কুমড়ো",
      crop_bitter_gourd: "করলা",
      crop_jute: "পাট",
      crop_brinjal: "বেগুন",
      crop_banana: "কলা",
      crop_ginger: "আদা",
      crop_chilli: "মরিচ",
      searchCropInsightsPlaceholder: "যেকোনো ফসল খুঁজুন বা লিখুন (যেমন বেগুন, আদা, মরিচ)...",
      searchAndAddCrop: '+ "{crop}" পরামর্শের জন্য যোগ করুন',
      recentCropsLabel: "সাম্প্রতিক",
      allSupportedCropsLabel: "ফসল ও লাইভ মান্ডি পণ্য",
      customCropInsightBadge: "আঞ্চলিক প্রোফাইল",
      cropPlaceSearchPlaceholder: "লিখুন: Potato from Panjipara, Siliguri-তে ধান...",
      liveRateTitle: "লাইভ মান্ডি দর অনুসন্ধান",
      exactMandiMatch: "সঠিক মান্ডি মিল",
      districtApmcMatch: "নিকটতম APMC (~{km} কিমি)",
      stateRegionalMatch: "রাজ্য / আঞ্চলিক APMC",
      noLiveRateMatch: "আজ লাইভ APMC তথ্য নেই",
      noLiveRateDesc: "আজ {place}-এর কাছে {crop}-এর জন্য AGMARKNET-এ কোনো লাইভ দর পাওয়া যায়নি। নিকটবর্তী বাজারগুলো নিচে দেখানো হলো।",
      arrivalDateLabel: "আগমনের তারিখ",
      minMaxRangeLabel: "সর্বনিম্ন–সর্বোচ্চ পরিসর",
      nearbyMandisTitle: "নিকটবর্তী মান্ডি তুলনা",
      calculateProfitCta: "লাভ হিসাব করুন →",
      findColdStorageCta: "{place}-এর কাছে হিমঘর →",
      askCopilotRateCta: "এগ্রি কোপাইলটকে জিজ্ঞাসা করুন →",
      rateLookupLoading: "লাইভ AGMARKNET দর যাচাই হচ্ছে...",
      awayKm: "{km} কিমি দূরে",
      varietyFilterLabel: "জাত (Variety)",
      allVarieties: "সব জাত",
      discoverOtherTitle: "অন্যান্য বাজারের দর জানুন",
      sortBestNet: "সেরা নিট লাভ",
      sortHighestPrice: "সর্বোচ্চ দাম",
      sortNearest: "নিকটতম",
      opportunityHighlight:
        "{crop} ফসলে {market} ({km})-এ +₹{diffQtl}/কুইন্টাল (+₹{diffKg}/কেজি) বেশি দাম চলছে",
      mspBenchmarkLabel: "সরকারি MSP মানদণ্ড",
      aboveMsp: "MSP-এর উপরে",
      belowMsp: "MSP-এর নিচে",
      atMsp: "MSP সমান",
      transportAllowanceNote:
        "আনুমানিক নিট লাভে দামের পার্থক্য থেকে ₹{rate}/কিমি/কুইন্টাল পরিবহন খরচ বাদ দেওয়া হয়েছে।",
      estNetLabel: "আনুমানিক নিট",
      openDosageCalcPill: "সার ও বীজ ক্যালকুলেটর",
      voiceListening: "শোনা হচ্ছে...",
      voiceSearchBtn: "ভয়েস সার্চ",
      varietyEstimateNote:
        "আজ {variety} {crop}-এর লাইভ আমদানি নেই — আঞ্চলিক জাতের আনুমানিক দর দেখানো হচ্ছে।",
    },
    smartSuggestions: {
      title: "স্মার্ট পরামর্শ",
      subtitle: "আবহাওয়া, ফসল ও মান্ডি দরের উপর ভিত্তি করে অগ্রাধিকারমূলক করণীয়",
      tabAll: "সব অগ্রাধিকার",
      tabCropSpray: "ফসল ও স্প্রে",
      tabMandiProfit: "মান্ডি ও লাভ",
      tabStorageHealth: "সংরক্ষণ ও স্বাস্থ্য",
      urgentBadge: "অগ্রাধিকার",
      rainSprayAlertTitle: "পাতায় স্প্রে স্থগিত রাখুন — {rain}% বৃষ্টির ঝুঁকি",
      rainSprayAlertDesc: "{crop} জমিতে স্প্রে এড়িয়ে চলুন এবং জল নিকাশী পরীক্ষা করুন।",
      calmSprayTitle: "স্প্রে করার সেরা সময় খোলা আছে",
      calmSprayDesc: "কম বাতাস ({wind} কিমি/ঘণ্টা) ও {rain}% বৃষ্টির ঝুঁকি — {crop}-এ স্প্রে নিরাপদ।",
      cropStageTipTitle: "{crop}: {stage} ধাপের করণীয়",
      cropStageTipDesc: "{action} (দিন {day} / {total})।",
      irrigationTipTitle: "ET₀ জলের ভারসাম্য: {et0} মিমি/দিন",
      irrigationTipDesc: "{temp}°C ও {humidity}% আর্দ্রতা — শুষ্ক হলে সকালে হালকা সেচ দিন।",
      mandiBestTitle: "সেরা মান্ডি দর: {commodity} ₹{price}",
      mandiBestDesc: "{market} বর্তমানে সর্বোচ্চ দর দিচ্ছে — পরিবহন খরচ বাদে লাভ যাচাই করুন।",
      mandiSpreadHoldTitle: "{commodity} দর তুলনা করুন বা সংরক্ষণ করুন",
      mandiSpreadHoldDesc: "মডাল দর আজকের ₹{min}–₹{max} পরিসরের নিচের দিকে রয়েছে।",
      storageCheckTitle: "নিকটস্থ কোল্ড স্টোরেজ ও e-NAM দেখুন",
      storageCheckDesc: "পচনশীল ফসল পাঠানোর আগে ৭৫ কিমির মধ্যে কোল্ড স্টোরেজ যাচাই করুন।",
      latestScanFollowupTitle: "সর্বশেষ পাতা স্ক্যান: {disease}",
      latestScanFollowupDesc: "{crop}-এ শনাক্ত ({severity}) — জৈব/রাসায়নিক পরামর্শ দেখুন।",
      noRecentScanTitle: "প্রতিরোধমূলক পাতার স্বাস্থ্য পরীক্ষা করুন",
      noRecentScanDesc: "ছত্রাক বা পোকার আক্রমণ দ্রুত ধরতে দিনের আলোয় পাতার ছবি তুলুন।",
      ctaScanner: "লিফ স্ক্যানার খুলুন →",
      ctaMandi: "মান্ডি দেখুন →",
      ctaStorage: "কোল্ড স্টোরেজ খুঁজুন →",
      ctaAdvisor: "ক্রপ অ্যাডভাইজার খুলুন →",
      ctaCropStage: "ফসলের ধাপ বদলান →",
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
      offlineSnapshotBanner:
        "অফলাইন মোড — শেষ সিঙ্ক করা আবহাওয়া, ফসলের ধাপ, দর ও সংরক্ষিত স্ক্যান দেখানো হচ্ছে",
      switchToLight: "লাইট মোডে যান",
      switchToDark: "ডার্ক মোডে যান",
      languageSwitched: "ভাষা পরিবর্তন করে {lang} করা হয়েছে",
      acres: "একর",
      acreShort: "একর",
      quintals: "কুইন্টাল",
      quintalShort: "কুইন্টাল",
      dismiss: "বিজ্ঞপ্তি বন্ধ করুন",
      farmerFallback: "কৃষক",
      themeSwitched: "{theme} চালু হয়েছে",
      lightModeName: "লাইট মোড",
      darkModeName: "ডার্ক মোড",
      loadingWorkspace: "আপনার ফার্ম ওয়ার্কস্পেস সিঙ্ক হচ্ছে...",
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
      askAiBtn: "কৃষি কো-পাইলটকে জিজ্ঞাসা",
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
      pendingNpk: "NPK পরীক্ষা বাকি",
      analyzeSoilCta: "মাটি পরীক্ষা →",
      npkReadyTag: "NPK প্রস্তুত",
      rainRisk24h: "২৪ ঘণ্টার বৃষ্টির ঝুঁকি",
      highRainAlert: "উচ্চ বৃষ্টির সতর্কতা",
      clearWindow: "পরিষ্কার আবহাওয়া",
      allViewFilter: "সব",
      sprayFocusFilter: "স্প্রে ফোকাস",
      optimalLabel: "উপযুক্ত",
      optimalSprayWindow: "স্প্রে করার সেরা সময়",
      cautionSprayWindow: "সতর্কতা",
      avoidSprayWindow: "স্প্রে এড়িয়ে চলুন",
      sprayVerdictLabel: "স্প্রে পরামর্শ",
      expectedRainMm: "{mm} মিমি সম্ভাব্য",
      dryWindow: "শুষ্ক আবহাওয়া",
      peakRainPrefix: "সর্বোচ্চ:",
      noRainPeaks: "আজ বৃষ্টির তীব্রতা নেই",
      dewPointShort: "শিশির",
      gustsShort: "দমকা",
      watchWindow: "নজর রাখুন",
      clearSprayWindow: "স্প্রের উপযুক্ত সময়",
    },
    sprayWindow: {
      title: "স্প্রে এবং মাঠের কাজের সময়সূচী",
      subtitle: "রিয়েল-টাইম ২৪ ঘণ্টার স্প্রে টেলিমেট্রি এবং মাঠের প্রস্তুতি",
      pesticideTitle: "কীটনাশক / পাতায় স্প্রে",
      irrigationTitle: "সেচ এবং জলের ভারসাম্য",
      windDriftTitle: "বাতাসের প্রবাহ ও বাষ্পীভবন",
      fertilizerTitle: "সার প্রয়োগ ও মাঠ প্রবেশ",
      nextBestWindow: "পরবর্তী সেরা সময়",
      noWindow48h: "আগামী ৪৮ ঘণ্টায় শান্ত সময় নেই",
      et0Label: "ET₀",
      dewPointLabel: "শিশিরাঙ্ক",
      gustsLabel: "দমকা হাওয়া",
      pauseIrrigation: "বন্ধ রাখুন",
      lightIrrigation: "হালকা সেচ",
      irrigateRecommended: "সেচ দিন",
      lowDrift: "কম প্রবাহ",
      highDriftRisk: "উচ্চ প্রবাহ ঝুঁকি",
      fastEvap: "দ্রুত বাষ্পীভবন",
      safeAccess: "নিরাপদ প্রবেশ",
      runoffRisk: "ভেসে যাওয়ার ঝুঁকি",
      safeFieldDesc:
        "টপ-ড্রেসিং, আগাছা পরিষ্কার এবং যন্ত্রপাতি চালানোর জন্য অনুকূল আবহাওয়া।",
      runoffRiskDesc:
        "বৃষ্টির উচ্চ ঝুঁকিতে দানা সার ভেসে যেতে পারে বা ভেজা মাটি শক্ত হতে পারে।",
      irrigationPauseDesc:
        "বৃষ্টির সম্ভাবনা ({rain}%) ফসলের দৈনিক জলের চাহিদা (ET₀ {et0} মিমি/দিন) পূরণ করে।",
      irrigationLightDesc:
        "মাঝারি জলের চাহিদা (ET₀ {et0} মিমি/দিন)। সকালে হালকা সেচ দিন।",
      irrigationIrrigateDesc:
        "উচ্চ বাষ্পীভবন (ET₀ {et0} মিমি/দিন, {temp}°C)। গোড়ায় গভীর সেচ দিন।",
      windDriftSafeDesc:
        "বাতাস {wind} কিমি/ঘণ্টা (দমকা {gust} কিমি/ঘণ্টা) এবং {humidity}% আর্দ্রতা স্প্রে লক্ষ্যে রাখে।",
      windDriftHighDesc:
        "{gust} কিমি/ঘণ্টা পর্যন্ত দমকা হাওয়া স্প্রে ভাসিয়ে নিতে পারে। মোটা নজল ব্যবহার করুন বা অপেক্ষা করুন।",
      windDriftEvapDesc:
        "কম আর্দ্রতা ({humidity}%) থাকায় পাতায় শোষণের আগেই স্প্রে শুকিয়ে যেতে পারে।",
      timelineTitle: "২৪ ঘণ্টার স্প্রে টাইমলাইন",
      nowLabel: "এখন",
      selectedSlotTipOptimal:
        "শান্ত বাতাস ও বৃষ্টির কম ঝুঁকি — পাতায় স্প্রে শোষণের সেরা সময়।",
      selectedSlotTipCaution:
        "মাঝারি বাতাস বা আর্দ্রতা — নজল নিচু রাখুন এবং খুব সকালে স্প্রে করুন।",
      selectedSlotTipAvoid:
        "বৃষ্টির ঝুঁকি বা দমকা হাওয়া — রাসায়নিক স্প্রে এখন স্থগিত রাখুন।",
    },
    forecast7d: {
      title: "৭-দিনের আবহাওয়া ও স্প্রে উপযোগিতা",
      subtitle: "লাইভ ৭-দিনের কৃষি পূর্বাভাস • বিস্তারিত দেখতে যেকোনো দিনে ট্যাপ করুন",
      overviewTab: "সারসংক্ষেপ",
      sprayFocusTab: "স্প্রে ফোকাস",
      tempRainTab: "তাপমাত্রা ও বৃষ্টি",
      highLowLabel: "সর্বোচ্চ / সর্বনিম্ন",
      rainAmountLabel: "বৃষ্টি",
      uvIndexLabel: "UV সূচক",
      et0DayLabel: "ET₀",
      windLabel: "বাতাস",
      humidityLabel: "আর্দ্রতা",
      recommendedActionLabel: "মাঠের করণীয়",
      actionOptimal: "পাতায় স্প্রে, আগাছা দমন ও সার প্রয়োগের আদর্শ দিন।",
      actionCaution: "শুধু ভোরের শান্ত সময়ে স্প্রে করুন; বাতাসের দিক লক্ষ্য রাখুন।",
      actionAvoid: "স্প্রে ও সার স্থগিত রাখুন; জমির নিকাশী নালা পরিষ্কার করুন।",
    },
    pestRadar: {
      radarTitle: "পোকামাকড় ও রোগ ঝুঁকি রাডার",
      radarSubtitle: "{crop} ({stage})-এর জন্য আবহাওয়া-ভিত্তিক লাইভ ঝুঁকি",
      checklistTitle: "স্মার্ট দৈনিক মাঠের কাজের তালিকা",
      completedLabel: "{done} / {total} সম্পন্ন",
      addTaskPlaceholder: "কাস্টম কাজ যোগ করুন...",
      addTaskButton: "যোগ করুন",
      latestScanLabel: "সর্বশেষ পাতা স্ক্যান",
      noScanYet: "এখনো কোনো পাতা স্ক্যান সংরক্ষিত নেই",
      scanLeafNow: "এখনই পাতা স্ক্যান করুন →",
      healthyBadge: "সুস্থ",
      preventionTipLabel: "প্রতিরোধ পরামর্শ",
      riskLow: "কম",
      riskModerate: "মাঝারি",
      riskHigh: "উচ্চ",
      triggers: {
        highHumidityRain: "উচ্চ আর্দ্রতা + বৃষ্টি ছত্রাকজনিত রোগ ছড়ানোর ঝুঁকি বাড়ায়",
        warmHumidCanopy: "উষ্ণ ও আর্দ্র পরিবেশে রোগজীবাণু দ্রুত বংশবৃদ্ধি করে",
        warmDryStress: "উষ্ণ শুষ্ক আবহাওয়ায় রস-শোষক পোকার আক্রমণ বাড়ে",
        coolDew: "ঠান্ডা রাত ও শিশির ব্লাইট এবং মরিচা রোগ বাড়ায়",
        stageVulnerability: "ফসলের বর্তমান পর্যায়টি আক্রমণের জন্য সংবেদনশীল",
        mildConditions: "আবহাওয়া অনুকূল আছে — নিয়মিত মাঠ পর্যবেক্ষণ চালিয়ে যান",
      },
      threats: {
        leafBlast: "লিফ ব্লাস্ট (ঝলসা রোগ)",
        bacterialBlight: "ব্যাকটেরিয়াল লিফ ব্লাইট",
        brownPlantHopper: "বাদামী গাছফড়িং (BPH)",
        yellowRust: "হলুদ মরিচা রোগ (Yellow Rust)",
        powderyMildew: "পাউডারি মিলডিউ",
        wheatAphids: "গমের জাব পোকা",
        lateBlight: "নাবি ধসা (Late Blight)",
        earlyBlight: "আগাম ধসা (Early Blight)",
        potatoAphids: "আলুর জাব পোকা",
        tomatoLateBlight: "টমেটোর নাবি ধসা",
        leafCurlVirus: "পাতা কোঁকড়ানো ভাইরাস (সাদা মাছি)",
        fruitBorer: "ফল ছিদ্রকারী পোকা",
        alternariaBlight: "অল্টারনারিয়া ব্লাইট",
        whiteRust: "সাদা মরিচা রোগ",
        mustardAphids: "সরিষার জাব পোকা",
        fallArmyworm: "ফল আর্মিওয়ার্ম",
        turcicumBlight: "টার্সিকাম লিফ ব্লাইট",
        stemBorer: "ভুট্টার মাজরা পোকা",
        blisterBlight: "ব্লিস্টার ব্লাইট",
        redSpiderMite: "লাল মাকড় (Red Spider Mite)",
        teaMosquitoBug: "চা মশক পোকা",
      },
      tips: {
        leafBlast: "অতিরিক্ত ইউরিয়া প্রয়োগ এড়িয়ে চলুন এবং জমিতে জল নিকাশী ঠিক রাখুন।",
        bacterialBlight: "একটানা জল জমিয়ে রাখবেন না; দাগ ছড়ালে পরামর্শ অনুযায়ী ব্যবস্থা নিন।",
        brownPlantHopper: "প্রতি সপ্তাহে গাছের গোড়া পরীক্ষা করুন; পোকা দেখলে ২-৩ দিন জল সরিয়ে দিন।",
        yellowRust: "সকালের আলোয় উপরের পাতায় হলুদ দাগ দেখুন; আক্রান্ত অংশ আলাদা করুন।",
        powderyMildew: "বাতাস চলাচল বাড়ান এবং শুধু শান্ত সকালে গন্ধক ব্যবহার করুন।",
        wheatAphids: "হলুদ আঠালো ফাঁদ বসান এবং উপকারী লেডিবার্ড পোকা রক্ষা করুন।",
        lateBlight: "জমির আলের নিকাশী ঠিক রাখুন এবং দীর্ঘ আর্দ্র আবহাওয়ার আগে প্রতিরোধী ব্যবস্থা নিন।",
        earlyBlight: "নিচের আক্রান্ত পাতা সরিয়ে ফেলুন এবং সন্ধ্যায় উপর থেকে সেচ দেবেন না।",
        potatoAphids: "কচি পাতার নিচের দিক পরীক্ষা করুন; প্রাথমিক অবস্থায় নিম তেল স্প্রে করুন।",
        tomatoLateBlight: "বাতাস চলাচলের জন্য খুঁটি দিন এবং সেচের সময় পাতা ভেজানো এড়িয়ে চলুন।",
        leafCurlVirus: "সাদা মাছির জন্য হলুদ স্টিকি ফাঁদ ব্যবহার করুন ও আক্রান্ত চারা তুলে ফেলুন।",
        fruitBorer: "ফেরোমন ফাঁদ (একর প্রতি ৫টি) বসান এবং ফুলের গুচ্ছ পরীক্ষা করুন।",
        alternariaBlight: "জমির আলের আগাছা পরিষ্কার রাখুন এবং অতিরিক্ত সেচ এড়িয়ে চলুন।",
        whiteRust: "পাতার নিচে সাদা ফোসকা দেখুন এবং সুষম পটাশ সার বজায় রাখুন।",
        mustardAphids: "প্রতিদিন ফুলের ডগা পরীক্ষা করুন; পোকা বাড়ার আগেই নিম-ভিত্তিক স্প্রে করুন।",
        fallArmyworm: "গাছের মাজায় কাঠের গুঁড়োর মতো চিহ্ন দেখুন এবং জৈব নিয়ন্ত্রণ প্রয়োগ করুন।",
        turcicumBlight: "জমির জল নিকাশী উন্নত করুন এবং নিচু জলাবদ্ধ অংশ এড়িয়ে চলুন।",
        stemBorer: "শুকনো ডেড-হার্ট দ্রুত সরিয়ে ফেলুন এবং মথ ধরতে ফেরোমন ফাঁদ বসান।",
        blisterBlight: "সকালের রোদের জন্য ছায়া গাছ ছাঁটাই করুন এবং পাতা তোলার চক্র মেনে চলুন।",
        redSpiderMite: "শুষ্ক দিনে পাতায় তামাটে রঙ লক্ষ্য করুন; প্রাকৃতিক শিকারী পোকা রক্ষা করুন।",
        teaMosquitoBug: "খুব সকালে কচি ডগা পর্যবেক্ষণ করুন এবং আশেপাশের আগাছা কেটে ফেলুন।",
      },
      tasks: {
        scoutLowerLeaves: "নিচের পাতায় প্রাথমিক ছত্রাক বা ব্লাইটের দাগ পরীক্ষা করুন",
        clearDrainage: "আসন্ন বৃষ্টির আগে জমির জল নিকাশী নালা পরিষ্কার করুন",
        pauseFoliarSpray: "দমকা হাওয়া ও বৃষ্টি থামা পর্যন্ত রাসায়নিক স্প্রে বন্ধ রাখুন",
        morningSprayWindow: "নির্ধারিত পাতায় পুষ্টি স্প্রে করার জন্য শান্ত সকাল ব্যবহার করুন",
        irrigateMorning: "তাপ ও ET₀ কমাতে সকালে হালকা সেচের ব্যবস্থা করুন",
        skipIrrigationRain: "আজ সেচ বন্ধ রাখুন — বৃষ্টির পূর্বাভাসে আর্দ্রতা পূর্ণ হবে",
        checkTopDressing: "সুষম নাইট্রোজেন/পটাশ টপ-ড্রেসিংয়ের জন্য ফসল পরীক্ষা করুন",
        monitorAphidsSticky: "জাব পোকা ও সাদা মাছির জন্য হলুদ স্টিকি ফাঁদ ও পাতার নিচ দেখুন",
        checkSoilMoisture: "পরবর্তী সেচের আগে শিকড় অঞ্চলের মাটির আর্দ্রতা যাচাই করুন",
        inspectHarvestReadiness: "ফসল কাটার আগে দানা/ফলের পরিপক্কতা ও আর্দ্রতা পরীক্ষা করুন",
      },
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
      scanStep1: "পাতার স্বচ্ছতা পরীক্ষা করা হচ্ছে...",
      scanStep2: "দাগ ও রঙের স্পেকট্রাম বিশ্লেষণ...",
      scanStep3: "চিকিৎসা পরিকল্পনা তৈরি হচ্ছে...",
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
      cameraLiveTitle: "লাইভ পাতা ক্যামেরা",
      cameraLiveHint: "ফ্রেমের মাঝে ফসলের পাতা পরিষ্কারভাবে ধরে ছবি তুলুন।",
      capturePhotoBtn: "ছবি তুলুন",
      switchCameraBtn: "ক্যামেরা বদলান",
      cancelCameraBtn: "বাতিল",
      cameraUnavailableNotice: "এই ডিভাইসে ক্যামেরা উপলব্ধ নয়",
      cameraDeniedNotice: "ক্যামেরার অনুমতি মেলেনি — ব্রাউজার সাইট সেটিংসে অনুমতি দিন",
      cameraBusyNotice: "ক্যামেরা বর্তমানে অন্য একটি অ্যাপে ব্যবহৃত হচ্ছে",
      cameraOpeningBtn: "ক্যামেরা খোলা হচ্ছে...",
      shareReport: "রিপোর্ট শেয়ার করুন",
      scanSavedToast: "পাতার স্ক্যান Cloudinary ও স্ক্যান ইতিহাসে সংরক্ষিত হয়েছে",
      savedLocalFallbackToast: "স্ক্যান ইতিহাসে স্থানীয়ভাবে সংরক্ষিত হয়েছে (ক্লাউড সতর্কতা: {reason})",
      scanDeletedToast: "স্ক্যান ইতিহাস থেকে মুছে ফেলা হয়েছে",
      filterAll: "সব",
      filterHealthy: "সুস্থ",
      filterAttention: "যত্ন প্রয়োজন",
      clarityGood: "পরিষ্কার ছবি",
      clarityLowLight: "আলো কম — উজ্জ্বল জায়গায় যান",
      clarityBlurry: "সামান্য ঝাপসা",
      cropHintLabel: "ফসলের ইঙ্গিত",
      affectedPartLabel: "আক্রান্ত অংশ",
      hintAuto: "স্বয়ংক্রিয়",
      partLeaf: "পাতা",
      partStem: "কাণ্ড",
      partFruit: "ফল",
      severityMeterLabel: "আক্রান্ত তীব্রতা মিটার",
      compareLastScan: "পূর্বের স্ক্যানের সাথে তুলনা",
      hideCompare: "তুলনা লুকান",
      previousScanLabel: "পূর্বের স্ক্যান",
      currentScanLabel: "বর্তমান স্ক্যান",
      severityImproved: "পূর্বের স্ক্যানের চেয়ে অবস্থার উন্নতি হয়েছে",
      severityWorsened: "পূর্বের স্ক্যানের চেয়ে তীব্রতা বেড়েছে",
      severityUnchanged: "পূর্বের স্ক্যানের মতোই অবস্থা",
      saveSummary: "সারসংক্ষেপ সংরক্ষণ",
      newScanBtn: "নতুন স্ক্যান",
      searchScansPlaceholder: "স্ক্যান খুঁজুন...",
      noSavedScansShort: "এখনো কোনো সংরক্ষিত স্ক্যান নেই",
      savedScansCount: "{count}টি সংরক্ষিত স্ক্যান",
      zoomInspectLabel: "জুম / দেখুন",
      cropAndPartLabel: "ফসল ও অংশ",
      pinScan: "পিন করুন",
      unpinScan: "আনপিন",
      renameScan: "নাম বদলান",
      moreScanActions: "স্ক্যান বিকল্প",
      showScanSidebar: "স্ক্যান ইতিহাস খুলুন",
      hideScanSidebar: "স্ক্যান ইতিহাস ছোট করুন",
      clearAllScansBtn: "সব মুছুন",
      confirmClearAllScans: "নিশ্চিত করুন",
      lightboxHint: "বন্ধ করতে বাইরে ক্লিক করুন বা Esc চাপুন",
      needsAttentionBadge: "যত্ন প্রয়োজন",
      askCopilotMenu: "এগ্রি কো-পাইলটকে জিজ্ঞাসা করুন",
      downloadReportMenu: "রিপোর্ট ডাউনলোড করুন",
      reportDownloadedToast: "পাতার রোগ নির্ণয় রিপোর্ট ডাউনলোড হয়েছে!",
      cameraCenterHint: "পাতাটি ফ্রেমের মাঝখানে রাখুন",
      cameraTorchToggle: "ফ্ল্যাশ চালু/বন্ধ করুন",
      cameraGalleryBtn: "গ্যালারি",
      cameraRetakeBtn: "আবার তুলুন",
      cameraUsePhotoBtn: "ছবি ব্যবহার করুন",
      cameraReviewTitle: "পাতার ছবি দেখুন",
      cameraSquareCropBtn: "বর্গাকার ক্রপ",
      cameraFullFrameBtn: "সম্পূর্ণ ফ্রেম",
      sprayReadyGood: "আজ স্প্রে করার জন্য উপযুক্ত — বাতাস {wind} কিমি/ঘণ্টা, বৃষ্টি {rain}%",
      sprayReadyCaution: "সতর্কতার সাথে স্প্রে করুন — বাতাস {wind} কিমি/ঘণ্টা, বৃষ্টি {rain}%",
      sprayReadyDelay: "স্প্রে পিছিয়ে দিন — বেশি বৃষ্টি ({rain}%) বা বাতাস ({wind} কিমি/ঘণ্টা)",
      sprayWeatherLoading: "স্প্রে নিরাপত্তার জন্য স্থানীয় আবহাওয়া দেখা হচ্ছে...",
      activeAgentLabel: "সক্রিয় উপাদান",
      dosagePerLiterLabel: "মাত্রা / লিটার",
      dosagePerAcreLabel: "মাত্রা / একর",
      intervalLabel: "প্রয়োগের ব্যবধান",
      phiBadgeLabel: "সুরক্ষা / PHI",
      printReportBtn: "প্রিন্ট",
      openCameraBtn: "ক্যামেরা খুলুন",
      uploadGalleryBtn: "গ্যালারি থেকে আপলোড",
      readySizeBadge: "{size} • প্রস্তুত",
      qualitySharpOk: "স্বচ্ছতা",
      qualitySharpBlur: "ঝাপসা — হাত স্থির রাখুন",
      qualityLightOk: "আলো",
      qualityLightWarn: "অন্ধকার / অতিরিক্ত আলো",
      qualityLeafOk: "পাতা শনাক্ত হয়েছে",
      qualityLeafMissing: "পাতা দেখা যাচ্ছে না",
      fieldTrendTitle: "খামার স্বাস্থ্য প্রবণতা (৩০ দিন)",
      fieldTrendRecurring: "গত ৩০ দিনে {disease} {count}× বার দেখা গেছে",
      fieldTrendClear: "সুস্থ ধারা — গত ৩০ দিনে কোনো পুনরাবৃত্তি নেই",
      trendImproving: "উন্নতি হচ্ছে",
      trendRecurring: "পুনরাবৃত্তি সতর্কতা",
      trendStable: "পর্যবেক্ষণ চলছে",
      checklistTitle: "চিকিৎসা কর্মতালিকা",
      checklistIsolate: "আক্রান্ত অংশ চিহ্নিত বা আলাদা করুন",
      checklistFirstSpray: "প্রথম নির্ধারিত স্প্রে প্রয়োগ করুন",
      checklistRescan5Days: "৫ দিন পর পাতা পুনরায় স্ক্যান করুন",
      calcSprayDosageBtn: "স্প্রে মাত্রা ক্যালকুলেটর",
      logCostKhataBtn: "খরচ খাতায় যোগ করুন",
      costLoggedKhataToast: "চিকিৎসা খরচ ফার্ম খাতায় যোগ হয়েছে",
      analyzeLeafNowBtn: "এখনই পাতা পরীক্ষা করুন",
      partRoot: "শিকড়",
      hintBrinjal: "বেগুন",
      spreadRiskLabel: "ছড়ানোর ঝুঁকি স্কোর",
      riskLow: "কম ঝুঁকি",
      riskElevated: "বাড়তি ঝুঁকি",
      riskUrgent: "জরুরি ব্যবস্থা",
      rescanReminder: "সুস্থতা যাচাই করতে {date} তারিখে আবার স্ক্যান করুন",
      sortNewest: "সর্বশেষ",
      sortRisk: "সর্বোচ্চ ঝুঁকি",
      runAiDiagnosisArrow: "AI পরীক্ষা চালান →",
      compareBeforeAfter: "আগে ও পরে তুলনা",
      cameraShortBtn: "ক্যামেরা",
      galleryShortBtn: "গ্যালারি",
      changePhotoBtn: "ছবি বদলান",
      lowFoliageWarn: "পাতা কম বা দেখা যাচ্ছে না",
      lowFoliageHint: "ক্যামেরাটি ফসলের পাতার কাছে ধরুন",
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
      levelLow: "কম",
      levelOptimal: "আদর্শ",
      levelHigh: "বেশি",
      phZoneAcidic: "অম্লীয়",
      phZoneNeutral: "নিরপেক্ষ",
      phZoneAlkaline: "ক্ষারীয়",
      syncedClimateTitle: "সিঙ্ক করা লাইভ আবহাওয়া",
      humidityLabel: "আর্দ্রতা",
      setActiveCropBtn: "সক্রিয় ফসল হিসেবে সেট করুন →",
      activeCropSetToast: "{crop} আপনার ড্যাশবোর্ডের সক্রিয় ফসল হিসেবে সেট হয়েছে",
      soilBalanceTitle: "N-P-K ও pH ভারসাম্য",
    },
    chat: {
      title: "কৃষি কো-পাইলট",
      shortTitle: "কোপাইলট",
      historyHeading: "চ্যাটের ইতিহাস",
      subtitle:
        "লাইভ আবহাওয়া, ফসলের ধাপ ও মাটির তথ্যের ভিত্তিতে প্রশ্ন করুন।",
      placeholder: "Agri Copilot-কে জিজ্ঞাসা করুন...",
      send: "পাঠান",
      listening: "শুনছি... এখন বলুন",
      voiceNotSupported:
        "ভয়েস ইনপুটের জন্য Chrome বা Edge ব্রাউজার ব্যবহার করুন।",
      readAloud: "শুনুন",
      stopReading: "থামান",
      quickPromptsTitle: "দ্রুত প্রশ্ন",
      clearChat: "মুছুন",
      newChat: "নতুন চ্যাট",
      translateChat: "চ্যাট অনুবাদ করুন",
      translating: "অনুবাদ হচ্ছে...",
      translatedSuccess: "চ্যাট {lang} ভাষায় অনুবাদ হয়েছে",
      readyTitle: "কৃষি কো-পাইলট প্রস্তুত",
      readyDesc:
        "নিচের যেকোনো বিষয় কার্ড বাছুন, প্রশ্ন লিখুন বা {lang} ভাষায় বলতে মাইক বোতামে চাপ দিন।",
      geminiAi: "Gemini AI",
      thinking: "মাঠের তথ্য বিশ্লেষণ করা হচ্ছে...",
      speakQuery: "কথা বলে প্রশ্ন করুন",
      copyAnswer: "কপি",
      copiedToast: "উত্তর ক্লিপবোর্ডে কপি হয়েছে",
      followUpsTitle: "পরবর্তী সম্ভাব্য প্রশ্ন",
      composerHint: "পাঠাতে Enter • নতুন লাইনে Shift+Enter",
      catPestTitle: "রোগ ও পোকামাকড়",
      catPestPrompt: "{crop} গাছে রোগ বা পোকামাকড়ের লক্ষণ দেখা দিলে কীভাবে নিরাপদ চিকিৎসা করব?",
      catFertilizerTitle: "সার ও NPK",
      catFertilizerPrompt: "এখন {crop}-এর জন্য সঠিক NPK মাত্রা ও পাতার স্প্রে কী হওয়া উচিত?",
      catIrrigationTitle: "সেচ ও আবহাওয়া",
      catIrrigationPrompt: "{temp}°C তাপমাত্রা ও {rain}% বৃষ্টির সম্ভাবনায় {crop}-এর সেচ কীভাবে দেব?",
      catMandiTitle: "মান্ডি ও বিক্রির সময়",
      catMandiPrompt: "নিকটস্থ মান্ডিতে {crop} এখনই বিক্রি করা ভালো হবে নাকি সংরক্ষণ করা উচিত?",
      followUp1: "{crop}-এর জন্য প্রতি একরে সঠিক জৈব মাত্রা জানান",
      followUp2: "স্প্রে করার আগে আবহাওয়ার কী কী সতর্কতা মানা উচিত?",
      followUp3: "এতে ফসলের গুণমান ও সংরক্ষণ সময়সীমায় কী প্রভাব পড়বে?",
      historyBtn: "ইতিহাস",
      historyTitle: "চ্যাট ইতিহাস",
      noSavedChats: "এখনও কোনো সংরক্ষিত চ্যাট নেই",
      clearAllHistory: "সব ইতিহাস মুছুন",
      deleteChat: "চ্যাট মুছুন",
      chatDeletedToast: "চ্যাট মুছে ফেলা হয়েছে",
      undoBtn: "ফিরিয়ে আনুন",
      convertingChat: "চ্যাট {lang}-এ রূপান্তর হচ্ছে...",
      messagesCount: "{count}টি বার্তা",
      chatLanguage: "চ্যাটের ভাষা",
      searchChatsPlaceholder: "চ্যাট খুঁজুন...",
      shareChat: "চ্যাট শেয়ার করুন",
      copyTranscript: "সম্পূর্ণ চ্যাট কপি করুন",
      shareWhatsApp: "WhatsApp-এ পাঠান",
      nativeShare: "ডিভাইস থেকে শেয়ার করুন",
      transcriptCopiedToast: "চ্যাট ট্রান্সক্রিপ্ট ক্লিপবোর্ডে কপি হয়েছে",
      todayGroup: "আজ",
      prev7DaysGroup: "গত ৭ দিন",
      earlierGroup: "আগে",
      toggleHistoryPanel: "ইতিহাস প্যানেল খুলুন/বন্ধ করুন",
      clearAllBtn: "সব মুছুন",
      confirmClearAll: "নিশ্চিত করুন",
      savedChatsCount: "{count}টি সংরক্ষিত চ্যাট",
      shareReply: "শেয়ার",
      pinChat: "চ্যাট পিন করুন",
      unpinChat: "আনপিন করুন",
      renameChat: "নাম পরিবর্তন",
      moreActions: "চ্যাট বিকল্প",
      saveRename: "সংরক্ষণ",
      cancelRename: "বাতিল",
      pinnedGroup: "পিন করা",
      showSidebar: "চ্যাট সাইডবার খুলুন",
      hideSidebar: "চ্যাট সাইডবার ছোট করুন",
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
      unitQuintal: "₹ / কুইন্টাল",
      unitKg: "₹ / কেজি",
      perQuintalShort: "কুইন্টাল",
      perKgShort: "কেজি",
      approxPerKg: "≈ ₹{price}/কেজি",
      wholesaleFloorNote: "প্রতি কেজি হিসাব খুচরা মার্জিন ছাড়া পাইকারি APMC ন্যূনতম দর নির্দেশ করে।",
      modalPriceKgInputLabel: "মডাল দর (₹ / কেজি)",
      yieldKgInputLabel: "ফলন (কেজি / একর)",
      transportCostLabel: "সম্ভাব্য পরিবহন ও মান্ডি খরচ (₹)",
      estYieldKgUnit: "কেজি",
      smartSuggestionsTitle: "স্মার্ট লাভের পরামর্শ",
      bestMandiTitle: "সেরা মান্ডি দর সতর্কতা",
      bestMandiDesc: "{market}-এ বেশি দর ({price}) — পরিবহনের আগে +{extra} অতিরিক্ত আয় হতে পারে।",
      bestMandiOptimal: "তালিকাভুক্ত {commodity} বাজারগুলোর মধ্যে এই মান্ডি বর্তমানে সর্বোচ্চ দর দিচ্ছে।",
      breakEvenTitle: "ব্রেক-ইভেন বিক্রয় দর",
      breakEvenDesc: "চাষ ও পরিবহন খরচ তুলতে ন্যূনতম বিক্রয় দর",
      coldStorageTipTitle: "এখন বিক্রি বনাম কোল্ড স্টোরেজ",
      coldStorageHoldDesc: "মডাল দর আজকের {min}–{max} পরিসরের নিচের ৩৫%-এ আছে। সংরক্ষণ করলে বেশি দাম মিলতে পারে।",
      coldStorageSellDesc: "বর্তমান মডাল দর শক্তিশালী অবস্থানে আছে — এখন বিক্রি করলে ভালো লাভ নিশ্চিত হবে।",
      findColdStorageCta: "কাছাকাছি কোল্ড স্টোরেজ খুঁজুন →",
      marginTight: "কম মার্জিন",
      marginHealthy: "স্বাস্থ্যকর",
      marginStrong: "শক্তিশালী",
      marginTipTight: "পরিবহন ও সার খরচ কম রাখুন বা বেশি দামের মান্ডিতে যাচাই করুন।",
      marginTipHealthy: "ভারসাম্যপূর্ণ আয় — চূড়ান্ত বিক্রির আগে ৭-দিনের দর ট্রেন্ড দেখুন।",
      marginTipStrong: "উচ্চ নিট লাভ — দর পতন এড়াতে আংশিক ফসল এখনই বিক্রি করতে পারেন।",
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
      sessionTitle: "সেশন ও নিরাপত্তা কার্যকলাপ",
      sessionStatusActive: "সক্রিয়",
      signedInAtLabel: "সাইন ইন সময়",
      lastActiveLabel: "সর্বশেষ সক্রিয়",
      deviceLabel: "ডিভাইস ও ব্রাউজার",
      idlePolicyLabel: "অটো-লগআউট নীতি",
      idlePolicyStandard: "২ ঘণ্টা নিষ্ক্রিয়তা বা সর্বোচ্চ ১২ ঘণ্টা সেশন",
      idlePolicyExtended: "২৪ ঘণ্টা নিষ্ক্রিয়তা বা ৭ দিনের সেশন",
      signOutAllBtn: "সব ডিভাইস থেকে সাইন আউট করুন",
      activeDurationLabel: "সক্রিয় সময়কাল",
      storageTabScans: "সংরক্ষিত পাতার স্ক্যান",
      storageTabChats: "সংরক্ষিত এগ্রি কোপাইলট চ্যাট",
      syncCloudLocal: "ক্লাউড + লোকাল সিঙ্ক",
      syncLocalOnly: "স্থানীয়ভাবে সংরক্ষিত (Supabase স্কিমা দেখুন)",
      syncSyncing: "স্টোরেজ সিঙ্ক হচ্ছে...",
      refreshSyncBtn: "সিঙ্ক রিফ্রেশ",
      viewFullReportBtn: "সম্পূর্ণ রিপোর্ট দেখুন",
      openChatBtn: "চ্যাট খুলুন",
      noSavedChatsMsg: "এখনো কোনো সংরক্ষিত এগ্রি কোপাইলট চ্যাট নেই।",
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
      keepSignedIn: "আমাকে সাইন ইন রাখুন (৭ দিন পর্যন্ত)",
      loggedOutNotice: "আপনি সাইন আউট হয়েছেন।",
      signedOutAllNotice: "আপনাকে সব ডিভাইস থেকে সাইন আউট করা হয়েছে।",
      signedOutRemotelyNotice: "অন্য একটি ডিভাইস থেকে আপনার সেশন শেষ করা হয়েছে। অনুগ্রহ করে আবার সাইন ইন করুন।",
      sessionExpiredNotice: "নিষ্ক্রিয়তার কারণে আপনার সেশন শেষ হয়েছে। অনুগ্রহ করে আবার সাইন ইন করুন।",
      signOutModalTitle: "SmartAgri AI থেকে সাইন আউট করবেন?",
      signOutModalSubtitle: "এই ব্রাউজারে সেশন শেষ করার আগে আপনার বর্তমান তথ্য দেখুন।",
      signOutConfirmBtn: "সাইন আউট",
      carouselMandiTitle: "বহু-মান্ডি ও জাত দর রাডার",
      carouselMandiDesc: "লাইভ AGMARKNET জাতের দর ও লাভজনক বাজার তুলনা",
      carouselVisionTitle: "ডট-রিপল AI পাতা স্ক্যান",
      carouselVisionDesc: "তাৎক্ষণিক রোগ নির্ণয় ও জৈব-রাসায়নিক মাত্রা",
      carouselWeatherTitle: "৭-দিনের কৃষি আবহাওয়া ও হিমঘর",
      carouselWeatherDesc: "স্প্রে করার সেরা সময় ও কাছাকাছি হিমঘর",
      invalidEmailHint: "অনুগ্রহ করে সঠিক ইমেল লিখুন (যেমন name@domain.com)।",
      pwStrengthWeak: "দুর্বল",
      pwStrengthFair: "মাঝারি",
      pwStrengthGood: "ভালো",
      pwStrengthStrong: "শক্তিশালী",
      pwRuleChars: "৮+ অক্ষর",
      pwRuleNumber: "সংখ্যা",
      pwRuleSymbol: "বিশেষ চিহ্ন",
      signOutAllDevicesBtn: "সব ডিভাইস থেকে সাইন আউট করুন",
      signingOutLabel: "সাইন আউট হচ্ছে...",
      activeForLabel: "{duration} ধরে সক্রিয়",
      lastActivityLabel: "সর্বশেষ কার্যকলাপ",
      tabSignIn: "সাইন ইন",
      tabCreateAccount: "অ্যাকাউন্ট তৈরি",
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
      quickCitiesLabel: "দ্রুত কেন্দ্র:",
      quickLiveGps: "লাইভ GPS",
      quickCitySiliguri: "শিলিগুড়ি",
      quickCityPatna: "পাটনা",
      quickCityKolkata: "কলকাতা",
    },
    cropStage: {
      cardTitle: "সক্রিয় ফসলের পর্যায়",
      changeBtn: "ফসল / পর্যায় বদলান",
      advanceBtn: "পরবর্তী পর্যায়",
      dayProgress: "দিন {day} / {total}",
      harvestIn: "ফসল কাটতে {days} দিন বাকি",
      harvestReadyNow: "ফসল কাটার জন্য প্রস্তুত",
      nextActionLabel: "পরবর্তী করণীয়",
      cropLabel: "সক্রিয় ফসল",
      stageLabel: "বৃদ্ধির পর্যায়",
      sowingDateLabel: "বপনের তারিখ (ঐচ্ছিক)",
      clearDateBtn: "পর্যায় অনুমান ব্যবহার করুন",
      saveBtn: "ফসলের পর্যায় সংরক্ষণ",
      cancelBtn: "বাতিল",
      weatherIdeal: "পর্যায়ের জন্য উপযুক্ত আবহাওয়া",
      weatherWatch: "আর্দ্রতা ও বাতাসে নজর রাখুন",
      weatherProtect: "আবহাওয়া থেকে ফসল রক্ষা করুন",
      updatedToast: "সক্রিয় ফসল আপডেট: {crop} • {stage}",
      crop_wheat: "গম",
      crop_rice: "ধান",
      crop_potato: "আলু",
      crop_tomato: "টমেটো",
      crop_mustard: "সরিষা",
      crop_maize: "ভুট্টা",
      crop_tea: "চা",
      stage_sowing: "বপন",
      stage_germination: "অঙ্কুরোদগম",
      stage_vegetative: "অঙ্গজ বৃদ্ধি",
      stage_flowering: "ফুল আসা",
      stage_fruiting: "দানা / ফল গঠন",
      stage_harvest: "ফসল কাটার উপযোগী",
      action_sowing: "মাটির উপরিভাগে হালকা আর্দ্রতা রাখুন ও বেসাল সার দিন।",
      action_germination: "সুষম অঙ্কুরোদগম পরীক্ষা করুন এবং জল জমতে দেবেন না।",
      action_vegetative: "নাইট্রোজেন উপরিপ্রয়োগ করুন এবং পাতার রোগ পর্যবেক্ষণ করুন।",
      action_flowering: "সুষম সেচ বজায় রাখুন; কড়া রোদে স্প্রে এড়িয়ে চলুন।",
      action_fruiting: "দানা ও ফল পুষ্টির জন্য পটাশ দিন এবং ব্লাইট পরীক্ষা করুন।",
      action_harvest: "শুকনো আবহাওয়ায় ফসল কাটুন ও মান্ডি-হিমঘর দর দেখুন।",
    },
    dosageCalc: {
      title: "জমি পরিমাপ ও সার / বীজের সঠিক মাত্রা ক্যালকুলেটর",
      subtitle: "ইউরিয়া, ডিএপি, এমওপি ও বীজের পরিমাণ কেজি এবং ৫০ কেজি বস্তায়",
      cropLabel: "ফসল",
      varietyLabel: "জাত",
      areaLabel: "জমির পরিমাণ",
      unitLabel: "একক",
      unitAcre: "একর",
      unitBigha: "বিঘা",
      unitKatha: "কাঠা",
      unitHectare: "হেক্টর",
      bighaRegionLabel: "বিঘা মাপ",
      bighaWbAssam: "পশ্চিমবঙ্গ / অসম (~০.৩৩ একর)",
      bighaBiharUp: "বিহার / ইউপি (~০.৬২ একর)",
      bighaStandard: "স্ট্যান্ডার্ড (০.৪০ একর)",
      ureaLabel: "ইউরিয়া (46% N)",
      dapLabel: "ডিএপি (18-46-0)",
      mopLabel: "এমওপি (60% K)",
      seedRateLabel: "বীজের হার",
      bagsUnit: "বস্তা (৫০ কেজি)",
      splitScheduleTitle: "প্রয়োগের সময়সূচি",
      basalLabel: "মূল সার (Basal)",
      topDressLabel: "উপরি প্রয়োগ",
      estCostLabel: "আনুমানিক সার খরচ",
      sendToProfitBtn: "লাভ ক্যালকুলেটরে পাঠান",
      sentToProfitToast: "আনুমানিক সার খরচ মান্ডি লাভ ক্যালকুলেটরে যুক্ত হয়েছে!",
    },
    khata: {
      title: "ফার্ম খাতা — মৌসুমের খরচ ও ফসল বিক্রির খাতা",
      subtitle: "প্রতিটি ফসলের চাষের খরচ, ফসল বিক্রি, ROI এবং আসল ব্রেক-ইভেন দর হিসাব রাখুন।",
      totalSpent: "মোট খরচ",
      totalRevenue: "মোট আয়",
      netProfit: "নিট লাভ",
      roiLabel: "মৌসুমি ROI",
      breakEvenLabel: "আসল ব্রেক-ইভেন",
      logSaleForBreakEven: "হিসাব করতে ফসল বিক্রি লিখুন",
      spendingBreakdownTitle: "খাত অনুযায়ী খরচের বিভাজন",
      quickAddTitle: "নতুন হিসাব যোগ করুন",
      addExpenseBtn: "খরচ যোগ করুন",
      addSaleBtn: "ফসল বিক্রি যোগ করুন",
      cropLabel: "ফসল",
      categoryLabel: "খরচের খাত",
      quantityLabel: "পরিমাণ",
      unitLabel: "একক",
      rateLabel: "দর (₹)",
      amountLabel: "মোট টাকা",
      dateLabel: "তারিখ",
      noteLabel: "নোট (ঐচ্ছিক)",
      notePlaceholder: "যেমন ২ বস্তা ইউরিয়া, ট্র্যাক্টর ভাড়া, মান্ডিতে বিক্রি",
      ledgerTitle: "মৌসুমের লেনদেন খাতা",
      allTab: "সব",
      expensesTab: "খরচ",
      salesTab: "বিক্রি",
      searchPlaceholder: "নোট বা ফসল খুঁজুন...",
      allCropsFilter: "সব ফসল",
      emptyTitle: "এখনো কোনো হিসাব লেখা হয়নি",
      emptyDesc: "মৌসুমের আসল নিট লাভ দেখতে আপনার প্রথম বীজ, সার খরচ বা ফসল বিক্রি যোগ করুন।",
      exportCsvBtn: "CSV ডাউনলোড",
      whatsappSummaryBtn: "WhatsApp সারসংক্ষেপ",
      logToKhataBtn: "ফার্ম খাতায় লিখুন",
      loggedFromCalcToast: "সারের খরচ ফার্ম খাতায় লেখা হয়েছে!",
      loggedFromMandiToast: "ফসল বিক্রি ফার্ম খাতায় লেখা হয়েছে!",
      entrySavedToast: "ফার্ম খাতায় হিসাব সংরক্ষিত হয়েছে!",
      entryUpdatedToast: "ফার্ম খাতার হিসাব আপডেট করা হয়েছে!",
      entryDeletedToast: "ফার্ম খাতা থেকে হিসাব মুছে ফেলা হয়েছে।",
      csvDownloadedToast: "ফার্ম খাতা CSV ডাউনলোড হয়েছে!",
      invalidAmountError: "অনুগ্রহ করে ₹০-এর বেশি সঠিক পরিমাণ লিখুন।",
      editEntryTitle: "খাতার হিসাব সম্পাদনা",
      editEntryBtn: "সম্পাদনা",
      saveChangesBtn: "পরিবর্তন সংরক্ষণ",
      cancelEditBtn: "বাতিল",
      seasonAll: "সব মৌসুম",
      seasonKharif: "খরিফ (জুন–অক্টো)",
      seasonRabi: "রবি (নভে–মার্চ)",
      seasonZaid: "জায়েদ (এপ্রি–মে)",
      cropBreakdownTitle: "ফসলভিত্তিক লাভ-ক্ষতির হিসাব",
      spentShort: "খরচ",
      revShort: "আয়",
      netShort: "নিট",
      cat_seeds: "বীজ",
      cat_fertilizer: "সার",
      cat_pesticide: "কীটনাশক / স্প্রে",
      cat_irrigation: "সেচ",
      cat_labor: "মজুরি",
      cat_machinery: "যন্ত্রপাতি / জ্বালানি",
      cat_transport: "পরিবহন / মান্ডি ফি",
      cat_storage: "হিমঘর",
      cat_other: "অন্যান্য",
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

export function translateFor(
  key: string,
  language: Language,
  vars?: Record<string, string | number>
): string {
  const activeDict = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const resolved =
    lookupPath(activeDict, key) ?? lookupPath(TRANSLATIONS.en, key) ?? key;
  return interpolate(resolved, vars);
}

/**
 * Returns an object that works both as `t("section.key", vars)` (with English
 * fallback if a key is missing) and as `t.section.key`.
 */
export function createTranslator(language: Language): TranslationHelper {
  const activeDict = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const fn = (key: string, vars?: Record<string, string | number>): string =>
    translateFor(key, language, vars);
  return Object.assign(fn, activeDict) as TranslationHelper;
}

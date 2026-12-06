import { AppLanguage } from '../types';

export interface TranslationStrings {
  appTagline: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  beProductive: string;
  quickTools: string;
  favouriteTools: string;
  allCategories: string;
  utilitiesReady: string;
  showAllTools: string;
  back: string;
  backToAllTools: string;
  settings: string;
  home: string;
  tools: string;
  favourite: string;
  more: string;
  noMatchingTools: string;
  resetView: string;
  // Filter groups
  groupAll: string;
  groupMoney: string;
  groupDaily: string;
  groupHealth: string;
  groupStudentMobile: string;
  groupGames: string;
  // Settings modal
  settingsTitle: string;
  changeTheme: string;
  lightTheme: string;
  darkTheme: string;
  changeLanguage: string;
  displayName: string;
  preferredCurrency: string;
  monthlyBudgetLimit: string;
  alarmAudio: string;
  alarmAudioDesc: string;
  ownerDetails: string;
  ownerLabel: string;
  ownerRole: string;
  exportJson: string;
  resetData: string;
  confirmReset: string;
  cancel: string;
  savePreferences: string;
}

const DICTIONARY: Record<AppLanguage, TranslationStrings> = {
  en: {
    appTagline: 'Your Everyday Assistant',
    heroSubtitle: 'Groceries, birthday alarms, personal budget, camera gallery, games & daily tools in one calm workspace.',
    searchPlaceholder: 'Search any tool, game, grocery, birthday, or expense...',
    goodMorning: 'Good Morning!',
    goodAfternoon: 'Good Afternoon!',
    goodEvening: 'Good Evening!',
    beProductive: 'Be Productive Today',
    quickTools: 'Quick Tools',
    favouriteTools: 'Favourite Tools',
    allCategories: 'All Categories',
    utilitiesReady: 'utilities ready',
    showAllTools: 'Show all tools',
    back: 'Back',
    backToAllTools: 'Back to All Tools',
    settings: 'Settings',
    home: 'Home',
    tools: 'Tools',
    favourite: 'Favourite',
    more: 'More',
    noMatchingTools: 'No matching tools found',
    resetView: 'Reset view',
    groupAll: 'All',
    groupMoney: 'Money',
    groupDaily: 'Daily',
    groupHealth: 'Health',
    groupStudentMobile: 'Student & Mobile',
    groupGames: 'Games',
    settingsTitle: 'Daily Buddy Settings',
    changeTheme: 'Change Theme',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    changeLanguage: 'Change Language',
    displayName: 'Display Greeting Name',
    preferredCurrency: 'Preferred Currency',
    monthlyBudgetLimit: 'Monthly Budget Limit',
    alarmAudio: 'Birthday Alarm Audio',
    alarmAudioDesc: 'Play melody chimes when a birthday alarm rings.',
    ownerDetails: 'Owner Details',
    ownerLabel: 'Owner',
    ownerRole: 'App Creator & Owner · Daily Buddy',
    exportJson: 'Export JSON',
    resetData: 'Reset Data',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    savePreferences: 'Save Preferences',
  },
  hi: {
    appTagline: 'आपका रोज़ाना का सहायक',
    heroSubtitle: 'किराना सूची, जन्मदिन अलार्म, बजट, कैमरा गैलरी, गेम्स और रोज़ के सभी टूल्स एक जगह।',
    searchPlaceholder: 'कोई भी टूल, गेम, किराना या खर्च खोजें...',
    goodMorning: 'सुप्रभात!',
    goodAfternoon: 'नमस्कार!',
    goodEvening: 'शुभ संध्या!',
    beProductive: 'आज का दिन उपयोगी बनाएं',
    quickTools: 'क्विक टूल्स',
    favouriteTools: 'पसंदीदा टूल्स',
    allCategories: 'सभी श्रेणियां',
    utilitiesReady: 'टूल्स तैयार',
    showAllTools: 'सभी टूल्स देखें',
    back: 'वापस',
    backToAllTools: 'सभी टूल्स पर वापस जाएं',
    settings: 'सेटिंग्स',
    home: 'होम',
    tools: 'टूल्स',
    favourite: 'पसंदीदा',
    more: 'अधिक',
    noMatchingTools: 'कोई टूल नहीं मिला',
    resetView: 'रीसेट करें',
    groupAll: 'सभी',
    groupMoney: 'पैसे',
    groupDaily: 'रोज़ाना',
    groupHealth: 'स्वास्थ्य',
    groupStudentMobile: 'छात्र और मोबाइल',
    groupGames: 'गेम्स',
    settingsTitle: 'डेली बडी सेटिंग्स',
    changeTheme: 'थीम बदलें',
    lightTheme: 'लाइट',
    darkTheme: 'डार्क',
    changeLanguage: 'भाषा बदलें',
    displayName: 'आपका नाम',
    preferredCurrency: 'मुद्रा चुनें',
    monthlyBudgetLimit: 'मासिक बजट सीमा',
    alarmAudio: 'जन्मदिन अलार्म ध्वनि',
    alarmAudioDesc: 'जन्मदिन अलार्म बजने पर मधुर धुन चलाएं।',
    ownerDetails: 'ओनर विवरण',
    ownerLabel: 'ओनर',
    ownerRole: 'ऐप क्रिएटर और ओनर · डेली बडी',
    exportJson: 'बैकअप डाउनलोड',
    resetData: 'डेटा रीसेट करें',
    confirmReset: 'पक्का रीसेट करें',
    cancel: 'रद्द करें',
    savePreferences: 'सेव करें',
  },
  hinglish: {
    appTagline: 'Aapka Everyday Assistant',
    heroSubtitle: 'Grocery list, birthday alarm, budget, camera gallery, games aur roz ke tools ek saath.',
    searchPlaceholder: 'Koi bhi tool, game, grocery, ya expense search karein...',
    goodMorning: 'Good Morning!',
    goodAfternoon: 'Good Afternoon!',
    goodEvening: 'Good Evening!',
    beProductive: 'Aaj Productive Rahein',
    quickTools: 'Quick Tools',
    favouriteTools: 'Favourite Tools',
    allCategories: 'Sabhi Categories',
    utilitiesReady: 'tools ready',
    showAllTools: 'Sab tools dekhein',
    back: 'Back',
    backToAllTools: 'Sabhi Tools par Wapas',
    settings: 'Settings',
    home: 'Home',
    tools: 'Tools',
    favourite: 'Favourite',
    more: 'More',
    noMatchingTools: 'Koi matching tool nahi mila',
    resetView: 'Reset karein',
    groupAll: 'Sabhi',
    groupMoney: 'Money',
    groupDaily: 'Daily',
    groupHealth: 'Health',
    groupStudentMobile: 'Student & Mobile',
    groupGames: 'Games',
    settingsTitle: 'Daily Buddy Settings',
    changeTheme: 'Theme Badlein',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    changeLanguage: 'Language Badlein',
    displayName: 'Aapka Naam',
    preferredCurrency: 'Currency Chunein',
    monthlyBudgetLimit: 'Monthly Budget Limit',
    alarmAudio: 'Birthday Alarm Sound',
    alarmAudioDesc: 'Birthday alarm bajne par chime play karein.',
    ownerDetails: 'Owner Details',
    ownerLabel: 'Owner',
    ownerRole: 'App Creator & Owner · Daily Buddy',
    exportJson: 'Backup JSON',
    resetData: 'Reset Data',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    savePreferences: 'Save Karein',
  },
};

export function getTranslations(lang: AppLanguage): TranslationStrings {
  return DICTIONARY[lang] ?? DICTIONARY.en;
}

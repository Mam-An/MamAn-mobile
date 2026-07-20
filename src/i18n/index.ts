import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import vi from '../locales/vi.json';
import en from '../locales/en.json';

export const LANGUAGE_STORAGE_KEY = '@garden_language';
export type SupportedLanguage = 'vi' | 'en';

const initI18n = async () => {
  let savedLang: SupportedLanguage = 'vi';
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'en' || stored === 'vi') {
      savedLang = stored;
    }
  } catch {}

  await i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v4',
      resources: {
        vi: { translation: vi },
        en: { translation: en },
      },
      lng: savedLang,
      fallbackLng: 'vi',
      interpolation: {
        escapeValue: false,
      },
    });
};

initI18n();

export default i18n;

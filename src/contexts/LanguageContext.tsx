import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n, { LANGUAGE_STORAGE_KEY, SupportedLanguage } from '../i18n';
import dayjs from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/vi';

type LanguageContextType = {
  language: SupportedLanguage;
  toggleLanguage: () => Promise<void>;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  isEnglish: boolean;
};

const LanguageContext = createContext<LanguageContextType>({
  language: 'vi',
  toggleLanguage: async () => {},
  setLanguage: async () => {},
  isEnglish: false,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLang] = useState<SupportedLanguage>(
    (i18n.language as SupportedLanguage) ?? 'vi'
  );

  const setLanguage = useCallback(async (lang: SupportedLanguage) => {
    await i18n.changeLanguage(lang);
    dayjs.locale(lang);
    setLang(lang);
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {}
  }, []);

  const toggleLanguage = useCallback(async () => {
    const next: SupportedLanguage = language === 'vi' ? 'en' : 'vi';
    await setLanguage(next);
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider
      value={{ language, toggleLanguage, setLanguage, isEnglish: language === 'en' }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

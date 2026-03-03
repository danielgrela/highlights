import i18n from '@/services/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

const STORAGE_KEY = 'user-language';

interface LanguageContextType {
  locale: string;
  setLocale: (lang: string) => void;
  t: (key: string, options?: object) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  setLocale: (lang: string) => {},
  t: (key: string) => key,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocaleState] = useState<string>(i18n.locale);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const storedLang = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedLang) {
          i18n.locale = storedLang;
          setLocaleState(storedLang);
        } else {
          setLocaleState(i18n.locale); 
        }
      } catch (error) {
        console.error('Error loading language', error);
      } finally {
        setLoading(false);
      }
    };
    loadLanguage();
  }, []);
  const setLocale = async (lang: string) => {
    i18n.locale = lang;
    setLocaleState(lang);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      console.error('Error saving language', error);
    }
  };
  if (loading) {
    return (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator size="large" />
        </View>
    );
  }

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: (key, opts) => i18n.t(key, opts) }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
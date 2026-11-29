import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import es from './es.json';
import hi from './hi.json';

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi }, es: { translation: es } },
  lng: 'en',
  fallbackLng: 'en',
  // Resources are bundled, so initialise synchronously for server rendering and tests.
  initAsync: false,
  interpolation: { escapeValue: false }, // React already escapes output.
});

export default i18n;

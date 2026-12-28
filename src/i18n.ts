
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: 'Welcome to IMPACTLY',
      dashboard: 'Dashboard',
      activities: 'Activities',
      evidence: 'Evidence',
      reports: 'Reports',
      settings: 'Settings'
    }
  },
  kk: {
    translation: {
      welcome: 'IMPACTLY жүйесіне қош келдіңіз',
      dashboard: 'Басты бет',
      activities: 'Әрекеттер',
      evidence: 'Дәлелдер',
      reports: 'Есептер',
      settings: 'Баптаулар'
    }
  },
  ru: {
    translation: {
      welcome: 'Добро пожаловать в IMPACTLY',
      dashboard: 'Главная',
      activities: 'Активности',
      evidence: 'Доказательства',
      reports: 'Отчёты',
      settings: 'Настройки'
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export default i18n;

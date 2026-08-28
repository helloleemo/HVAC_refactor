import i18n from 'i18next';
import HttpApi from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

i18n
    .use(HttpApi)
    .use(initReactI18next)
    .init({
        lng: localStorage.getItem('language') || 'en-US',
        fallbackLng: 'en-US',
        supportedLngs: ["en-US", "zh-TW", "zh-CN", "th-TH", "ja-JP", "vi-VN"],

        // namespace
        ns: ["sidebar", "basicSettings"],
        defaultNS: "sidebar",

        backend: {
            loadPath: "/locales/{{lng}}/{{ns}}.json",
        },

        interpolation: {
            escapeValue: false,
        },
        debug: false,
        react: {
            useSuspense: false,
        },
    });

export default i18n;

import i18next from 'i18next';
import * as yup from 'yup';
import ru from './locales/ru.json';

i18next.init({
  lng: 'ru',
  resources: {
    ru,
  },
});

yup.setLocale({
  mixed: {
    required: () => i18next.t('errors.required'),
  },
  string: {
    url: () => i18next.t('errors.url'),
  },
});

export default i18next;

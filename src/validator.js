import i18next from './i18n.js';

import * as yup from 'yup';

export default (feeds) =>
  yup
    .string()
    .required()
    .url()
    .test(
      'unique',
      () => i18next.t('errors.duplicate'),
      (value) => !feeds.includes(value)
    );

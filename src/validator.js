import * as yup from 'yup';

export default (feeds) =>
  yup
    .string()
    .required('Не должно быть пустым')
    .url('Ссылка должна быть валидным URL')
    .test(
      'unique',
      'RSS уже существует',
      (value) => !feeds.includes(value)
    );
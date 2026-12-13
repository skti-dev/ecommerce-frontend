import CryptoJS from 'crypto-js';

export const crypt = (text) => {
  const key = import.meta.env.VITE_CRYPT_KEY;
  if (!key) return '';

  const encrypted = CryptoJS.AES.encrypt(text, key).toString();
  return encrypted;
};

export const decrypt = (text) => {
  const key = import.meta.env.VITE_CRYPT_KEY;
  if (!key) return '';

  const decrypted = CryptoJS.AES.decrypt(text, key).toString(CryptoJS.enc.Utf8);
  return decrypted;
};

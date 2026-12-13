import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { parseCurrencyString } from '@/constants/utils';

export const usePixStore = defineStore('pixState', () => {
  const pixCode = ref('');
  const pixQrCode = ref('');
  const hasError = ref(false);
  const loadingPix = ref(true);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const getPix = async (amount) => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingPix.value = true;

      const url = `${API_URL}/pix`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: parseCurrencyString(amount) }),
      });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingPix.value = false;
        isRunning = false;
        pixCode.value = '';
        pixQrCode.value = '';
        hasError.value = true;
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data || !data.code) {
            hasError.value = true;
            isRunning = false;
            loadingPix.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;

          pixCode.value = data.code;
          if (data.qrCode) pixQrCode.value = data.qrCode;
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error get pix (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error get pix (2): `, err);
    } finally {
      loadingPix.value = false;
      isRunning = false;
    }
  };

  return {
    getPix,
    pixCode,
    pixQrCode,
    hasError,
    loadingPix,
    isRequestOngoing,
  };
});

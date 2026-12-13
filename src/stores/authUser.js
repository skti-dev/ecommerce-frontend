import { API_URL } from '@/constants/variables';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAuthUserStore = defineStore('authUserState', () => {
  const token = ref(null);
  const hasError = ref(false);
  const loadingUser = ref(true);
  const isRequestOngoing = ref(false);

  const limit = ref(5);
  const retriveCount = ref(0);

  let isRunning = false;

  const tryAgain = async (cb) => {
    if (retriveCount.value > limit.value) {
      loadingUser.value = false;
      isRunning = false;
      return;
    }
    retriveCount.value++;
    setTimeout(async () => {
      await cb();
    }, 1000);
  };

  const initAnonymousUser = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingUser.value = true;

      const currentMachineId = localStorage.getItem('machineId');

      const data = {};
      if (currentMachineId) {
        data.machineId = currentMachineId;
      }

      const url = `${API_URL}/auth/anonymous-${!currentMachineId ? 'create' : 'login'}`;
      const responseOptions = {
        method: 'POST',
      };
      if (Object.keys(data).length > 0) {
        responseOptions.body = JSON.stringify(data);
        responseOptions.headers = {
          'Content-Type': 'application/json',
        };
      }
      const response = await fetch(url, responseOptions);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingUser.value = false;
        isRunning = false;
        hasError.value = true;
        tryAgain(initAnonymousUser);
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data) {
            hasError.value = true;
            loadingUser.value = false;
            isRunning = false;
            tryAgain(initAnonymousUser);
            return;
          }
          if (hasError.value) hasError.value = false;

          token.value = data.token;
          if (data.machineId) localStorage.setItem('machineId', data.machineId);
        })
        .catch((err) => {
          loadingUser.value = false;
          hasError.value = true;
          isRunning = false;
          tryAgain(initAnonymousUser);
          console.error(`Error initAnonymousUser (1): `, err);
        });
    } catch (err) {
      loadingUser.value = false;
      isRunning = false;
      tryAgain(initAnonymousUser);
      hasError.value = true;
      console.error(`Error initAnonymousUser (2): `, err);
    }
  };

  return {
    token,
    hasError,
    loadingUser,
    isRequestOngoing,
    initAnonymousUser,
    retriveCount,
    limit,
  };
});

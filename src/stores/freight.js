import { ref, computed } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { useInformationStore } from './information';
import { replaceCep } from '@/constants/utils';
import { API_URL } from '@/constants/variables';
import { useCartStore } from './cart';
import { toast } from 'vue3-toastify';

export const useFreightStore = defineStore('freightState', () => {
  const isFreightListOpen = ref(false);
  const freightList = ref([]);
  const hasFreightError = ref(false);
  const isFreightLoading = ref(false);
  const errorCount = ref(0);
  const selectedFreight = ref(null);
  const userGoGetIt = ref(false);
  const userGoGetItFreight = {
    id: 'userGoGetIt',
    name: 'Retirada no local',
    price: '0.00',
    delivery_range: 'Retirada imediata',
  };

  const toggleIsFreightListOpen = (force) => {
    isFreightListOpen.value = force ?? !isFreightListOpen.value;
  };

  const toggleUserGoGetIt = (force) => {
    localStorage.setItem('userGoGetIt', force ?? !userGoGetIt.value);
    userGoGetIt.value = force ?? !userGoGetIt.value;

    if (userGoGetIt.value) {
      selectedFreight.value = userGoGetItFreight;

      if (freightList.value.length) {
        freightList.value = [];
      }
    }

    if (!userGoGetIt.value) {
      selectedFreight.value = null;
    }
  };

  const setSelectedFreight = (freight) => {
    selectedFreight.value = freight;
  };

  const cartStore = useCartStore();
  const { cart } = storeToRefs(cartStore);

  const informationStore = useInformationStore();
  const { rawInformation } = storeToRefs(informationStore);

  const sortByPrice = (a, b) => {
    const priceA = parseFloat(a.price);
    const priceB = parseFloat(b.price);

    if (priceA < priceB) return -1;
    if (priceA > priceB) return 1;
    return 0;
  };

  const calculateFreight = async (cep) => {
    if (isFreightLoading.value) return;

    try {
      isFreightLoading.value = true;
      hasFreightError.value = false;

      if (localStorage.getItem('userGoGetIt') === 'true') {
        localStorage.setItem('userGoGetIt', false);
      }

      const body = {
        from: { postal_code: replaceCep(rawInformation.value.address.zipCode) },
        to: { postal_code: replaceCep(cep) },
        products: cart.value.map((item) => {
          return {
            id: item.id,
            width: parseInt(item.dimensions.width),
            height: parseInt(item.dimensions.height),
            length: parseInt(item.dimensions.length),
            weight: parseFloat(item.dimensions.weight / 1000),
            insurance_value: 0,
            quantity: parseInt(item.quantity),
          };
        }),
      };

      const url = `${API_URL}/freight`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      const formattedData = data
        .filter((freight) => !freight.error)
        .map((freight) => {
          return {
            ...freight,
            formattedPrice: `R$ ${parseFloat(freight.price)
              .toFixed(2)
              .replace('.', ',')}`,
          };
        });
      if (formattedData.length === 0) {
        toast.error(
          'Não foi possível calcular o frete, verifique se o CEP está correto'
        );
        return;
      }
      freightList.value = [...formattedData.sort(sortByPrice)];
      errorCount.value = 0;
    } catch (err) {
      console.error(err);
      errorCount.value += 1;
      toast.error('Erro ao calcular o frete');
      if (freightList.value.length) freightList.value = [];
      hasFreightError.value = true;
    } finally {
      isFreightLoading.value = false;
    }
  };

  const freightValue = computed(() => {
    if (!selectedFreight.value) return 0;
    return selectedFreight.value.price;
  });

  return {
    freightValue,
    calculateFreight,
    freightList,
    hasFreightError,
    isFreightLoading,
    isFreightListOpen,
    toggleIsFreightListOpen,
    errorCount,
    selectedFreight,
    setSelectedFreight,
    toggleUserGoGetIt,
    userGoGetIt,
    userGoGetItFreight,
  };
});

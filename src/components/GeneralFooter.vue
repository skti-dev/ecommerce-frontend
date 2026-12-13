<template>
  <n-layout-footer
    bordered
    :style="`padding: 20px; margin-top: 20px;${fixed && fixedStyle}`"
  >
    <n-flex :justify="isAdmin ? 'end' : 'space-between'">
      <GeneralSocialMediaIcons v-if="!isAdmin" />
      <p>{{ `${information.brandName || ''} ${dictionary.footerTitle}` }}</p>
    </n-flex>
    <GeneralCategories
      v-if="!isAdmin && hasCategories"
      :contentStyle="'margin-top: 10px'"
    />
    <n-flex
      style="margin-top: 10px"
      justify="space-between"
      align="center"
      :wrap="true"
      v-if="information.address && !isAdmin"
    >
      <n-flex vertical>
        <n-h2 style="margin: 0"> {{ dictionary.addressTitle }} </n-h2>
        <ul>
          <li
            v-text="
              `${information.address.street} ${information.address.number}`
            "
          ></li>
          <li v-text="information.address.neighborhood"></li>
          <li v-text="`${information.address.complement}`"></li>
          <li
            v-text="`${information.address.city} ${information.address.state}`"
          ></li>
        </ul>
      </n-flex>
      <iframe
        v-if="information.address && !loadingCoords && !hasCoordsError"
        width="600"
        height="450"
        style="border: 0"
        loading="lazy"
        allowfullscreen
        referrerpolicy="no-referrer-when-downgrade"
        :src="`https://www.google.com/maps/embed/v1/place?key=${mapsKey}&q=${lat},${long}`"
        :title="`${information.address.street} ${information.address.number}`"
      >
      </iframe>
    </n-flex>
  </n-layout-footer>
</template>

<script>
import { defineComponent, watch, ref } from 'vue';
import { useInformationStore } from '@/stores/information';
import { storeToRefs } from 'pinia';
import { NLayoutFooter, NFlex, NH2 } from 'naive-ui';
import GeneralSocialMediaIcons from './GeneralSocialMediaIcons.vue';
import GeneralCategories from './GeneralCategories.vue';
import { useDictionaryStore } from '@/stores/dictionary';

export default defineComponent({
  props: {
    isAdmin: {
      type: Boolean,
      default: false,
    },
    hasCategories: {
      type: Boolean,
      default: true,
    },
    fixed: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const fixedStyle = props.fixed
      ? 'position: fixed; bottom: 0; width: 100%'
      : '';

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);
    const mapsKey = import.meta.env.VITE_MAPS_API_KEY;
    const lat = ref(0);
    const long = ref(0);
    const loadingCoords = ref(true);
    const hasCoordsError = ref(false);

    const getCoordinates = (address) => {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${mapsKey}`;

      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          if (data.status === 'OK') {
            const latitude = data.results[0].geometry.location.lat;
            const longitude = data.results[0].geometry.location.lng;
            lat.value = latitude;
            long.value = longitude;
          } else {
            console.warn(
              'Geocode was not successful for the following reason: ' +
                data.status
            );
            throw new Error(data.error_message || 'Unknown error');
          }
        })
        .catch((error) => {
          console.error('Error:', error);
          hasCoordsError.value = true;
        })
        .finally(() => (loadingCoords.value = false));
    };

    watch(information, async () => {
      if (
        information.value.address?.street &&
        loadingCoords.value &&
        !props.isAdmin
      )
        getCoordinates(information.value.address.street);
    });

    return {
      dictionary: dictionary.value.components.GeneralFooter,
      information,
      mapsKey,
      lat,
      long,
      loadingCoords,
      hasCoordsError,
      fixedStyle,
    };
  },
  components: {
    NLayoutFooter,
    NFlex,
    GeneralSocialMediaIcons,
    GeneralCategories,
    NH2,
  },
});
</script>

<template>
  <div
    :class="`ui-blocker ${theme === themes.light ? 'light-loader' : 'dark-loader'}`"
  >
    <Icon :size="40" :class="`${!fatalError ? 'ui-loader' : ''}`">
      <Dragon />
    </Icon>
    <Transition name="fade">
      <n-flex vertical class="ui-floating-button" v-if="showRetryButton && !fatalError">
        <n-button
          @click="retry()"
          type="error"
          secondary
          aria-label="Tentar novamente"
        >
          <template #icon>
            <Icon>
              <ServerDns />
            </Icon>
          </template>
          Tentar novamente
        </n-button>
        <n-flex vertical :size="[0, 0]" align="center">
          <n-p style="margin: 0">Recomenda-se tentar de novo.</n-p>
          <n-p style="margin: 0">🛰️ Lentidão detectada.</n-p>
        </n-flex>
      </n-flex>
      <n-flex vertical class="ui-floating-button" v-else-if="fatalError">
        <n-button
          @click="retry()"
          type="error"
          secondary
          aria-label="Recarregar a página"
        >
          <template #icon>
            <Icon>
              <ServerDns />
            </Icon>
          </template>
          Recarregar a página
        </n-button>
        <n-flex vertical :size="[0, 0]" align="center">
          <n-p style="margin: 0">❌ Erro fatal detectado.</n-p>
          <n-p style="margin: 0">Por favor, tente recarregar a página.</n-p>
        </n-flex>
      </n-flex>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 150ms ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script>
import { defineComponent, ref, onMounted, watch } from 'vue';
import { Dragon } from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { NButton, NFlex, NP } from 'naive-ui';
import { ServerDns } from '@vicons/carbon';
import { useAuthUserStore } from '@/stores/authUser';

export default defineComponent({
  setup() {
    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const authUserStore = useAuthUserStore();
    const { limit, retriveCount } = storeToRefs(authUserStore)
    const fatalError = ref(false)

    const showRetryButton = ref(false);

    onMounted(() => {
      setTimeout(() => {
        showRetryButton.value = true;
      }, 5000);
    });

    watch(() => retriveCount.value, () => {
      if (retriveCount.value > limit.value) {
        fatalError.value = true;
        if(localStorage.getItem('machineId')) localStorage.removeItem('machineId')
      }
    });

    const retry = () => {
      window.location.reload();
    };

    return {
      fatalError,
      themes,
      theme,
      showRetryButton,
      retry,
    };
  },
  components: {
    Dragon,
    Icon,
    NButton,
    ServerDns,
    NFlex,
    NP,
  },
});
</script>

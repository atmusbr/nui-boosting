<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
// Componentes
import Active from "@components/Active.vue";
import Pending from "@components/Pending.vue";
// Ícones
import Check from "@icons/Check.vue";
import Logo from "@icons/Logo.vue";
import NoSignal from "@icons/NoSignal.vue";

const settings = useSettingsStore();
const classes = ["D", "C", "B", "A", "S", "S+"];

// Payload de Open = [experience, levels]
useNuiEvent("Open", (payload) => {
  const [experience, levels] = payload;
  settings.experience = experience;
  settings.levels = levels;
  settings.requestPending();
  settings.display = true;
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  if (settings.display) settings.close();
});

onMounted(() => {
  settings.loadTheme();
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="settings.display"
      class="flex items-center h-full p-16"
      :class="{ 'bg-default': settings.shadow }"
      :style="settings.styles"
    >
      <div
        v-if="settings.shadow"
        class="absolute top-0 left-0 w-full h-full z-0 pointer-events-none opacity-50"
      >
        <Logo
          class="absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5"
          :class="[settings.grayscale ? 'text-white' : 'text-main']"
        />
        <div
          class="absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40"
          :class="[
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
        <Logo
          class="absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]"
          :class="[settings.grayscale ? 'text-white opacity-50' : 'text-main']"
        />
        <div
          class="absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20"
          :class="[
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]"
        ></div>
      </div>
      <div class="relative h-full flex flex-col items-stretch gap-8 w-96">
        <h1 class="font-extrabold text-4xl">BOOSTING</h1>
        <div class="space-y-6">
          <p class="text-xl">Classes</p>
          <div class="w-full flex items-center justify-between">
            <div
              v-for="(item, index) in classes"
              :key="index"
              class="relative mt-5 group"
            >
              <p
                class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 font-semibold"
              >
                {{ item }}
              </p>
              <div
                class="relative rounded-full border-[0.125rem] w-6 h-6 min-w-6 min-h-6 flex items-center justify-center"
                :class="[
                  index + 1 <= settings.experienceLevel.level
                    ? settings.grayscale
                      ? ' bg-white text-black border-white'
                      : 'bg-main text-mainText border-main'
                    : 'border-white/20 ',
                ]"
              >
                <div
                  v-if="index + 1 > 1"
                  class="absolute top-1/2 right-full mr-[0.4375rem] -translate-y-1/2 w-9 h-0.5 group-first:bg-transparent bg-white/20 overflow-hidden"
                >
                  <div
                    v-if="index <= settings.experienceLevel.level"
                    class="h-full"
                    :class="[settings.grayscale ? ' bg-white' : 'bg-main']"
                    :style="{
                      width:
                        index + 1 <= settings.experienceLevel.level
                          ? 100
                          : ((settings.experience -
                              settings.experienceLevel.current) /
                              (settings.experienceLevel.next -
                                settings.experienceLevel.current)) *
                              100 +
                            '%',
                    }"
                  ></div>
                </div>
                <Check
                  v-if="index + 1 <= settings.experienceLevel.level"
                  class="w-3 h-3"
                />
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="settings.hasActive"
          class="space-y-4 flex flex-col items-stretch overflow-hidden max-h-[calc(100vh-80%)]"
        >
          <p class="text-xl">Contrato Ativo</p>
          <div class="h-32 min-h-32">
            <div
              v-if="settings.searching.active"
              class="h-full flex flex-col items-center justify-center gap-6 font-semibold"
            >
              <div
                class="relative mx-auto w-10 before:content-[''] before:block before:pt-[100%]"
              >
                <svg
                  class="absolute top-0 left-0 bottom-0 right-0 w-full h-full origin-center m-auto animate-rotate"
                  viewBox="25 25 50 50"
                >
                  <circle
                    class="animate-dash"
                    :class="[
                      settings.grayscale ? 'stroke-white/30' : 'stroke-main',
                    ]"
                    cx="50"
                    cy="50"
                    r="20"
                    fill="none"
                    stroke-width="3"
                    stroke-miterlimit="10"
                    stroke="currentColor"
                    stroke-dasharray="1, 200"
                    stroke-dashoffset="0"
                    stroke-linecap="round"
                  />
                </svg>
              </div>
              <p>Procurando contrato...</p>
            </div>
            <Active v-else />
          </div>
        </div>
        <div
          class="flex-1 space-y-4 flex flex-col items-stretch overflow-hidden"
        >
          <p class="text-xl">Contratos Pendentes</p>
          <div
            v-if="settings.searching.pendings"
            class="flex-1 flex flex-col items-center justify-center gap-6 font-semibold"
          >
            <div
              class="relative mx-auto w-10 before:content-[''] before:block before:pt-[100%]"
            >
              <svg
                class="absolute top-0 left-0 bottom-0 right-0 w-full h-full origin-center m-auto animate-rotate"
                viewBox="25 25 50 50"
              >
                <circle
                  class="animate-dash"
                  :class="[
                    settings.grayscale ? 'stroke-white/30' : 'stroke-main',
                  ]"
                  cx="50"
                  cy="50"
                  r="20"
                  fill="none"
                  stroke-width="3"
                  stroke-miterlimit="10"
                  stroke="currentColor"
                  stroke-dasharray="1, 200"
                  stroke-dashoffset="0"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <p>Procurando contratos...</p>
          </div>
          <template v-else>
            <div
              v-if="settings.pendings.length <= 0"
              class="flex-1 flex flex-col items-center justify-center gap-4 text-white/30"
            >
              <NoSignal class="w-6 h-6" />
              <p>Nenhum contrato disponível!</p>
            </div>
            <div
              v-else
              class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-4"
            >
              <Pending
                v-for="(item, index) in settings.pendings"
                :number="item.Number"
                :vehicle="item.Vehicle"
                :value="item.Value"
                :mode="item.Class"
                :scratch="item.Scratch"
                :key="index"
              />
            </div>
          </template>
          <button
            class="rounded p-3 transition-colors"
            :class="[
              settings.grayscale
                ? 'bg-white text-black hover:bg-neutral-300 disabled:bg-white/30 disabled:text-black/75'
                : 'bg-main text-mainText hover:bg-mainHover disabled:bg-main/30 disabled:text-white/50',
            ]"
            @click="settings.requestPending"
            :disabled="settings.searching.pendings"
          >
            PROCURAR CONTRATOS
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

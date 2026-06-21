<script setup>
import { useSettingsStore } from "@stores/settings";
// Ícones
import Clock from "@icons/Clock.vue";

const settings = useSettingsStore();

const pad = (n) => (n < 10 ? "0" + n : n);
const format = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${pad(m)}:${pad(s)}`;
};
</script>

<template>
  <div
    class="rounded bg-from/40 p-7 h-full flex flex-col justify-center gap-4 relative"
  >
    <div class="flex items-center gap-2 text-sm">
      <div
        class="py-1.5 px-3 rounded tracking-widest font-semibold"
        :class="[
          settings.grayscale ? 'bg-white text-black' : 'bg-main text-mainText',
        ]"
      >
        #{{ settings.active.Number }}
      </div>
      <div
        class="py-1.5 px-3 rounded tracking-widest font-semibold bg-white/10 text-white/50 truncate"
      >
        {{ settings.active.Vehicle }}
      </div>
    </div>
    <div class="flex items-center gap-2 text-sm text-white/50">
      <Clock class="w-4 h-4" />
      <p>{{ format(settings.progress) }}</p>
    </div>
    <div
      class="absolute bottom-0 left-0 w-full h-1.5 bg-white/5 overflow-hidden"
    >
      <div
        class="h-full"
        :class="[settings.grayscale ? 'bg-white' : 'bg-main text-mainText']"
        :style="{ width: settings.percentage + '%' }"
      ></div>
    </div>
  </div>
</template>

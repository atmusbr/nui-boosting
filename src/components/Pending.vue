<script setup>
import { ref, watch } from "vue";
import { useSettingsStore } from "@stores/settings";
import { formatNumber as format } from "@utils/formatNumber";
// Componentes
import InputPassport from "@components/InputPassport.vue";
// Ícones
import Check from "@icons/Check.vue";
import Close from "@icons/Close.vue";
import Transfer from "@icons/Transfer.vue";

const props = defineProps({
  number: {},
  vehicle: {},
  value: {},
  mode: {},
  scratch: {},
});

const settings = useSettingsStore();
const confirming = ref(false);
const transferring = ref(false);

const className = () => {
  switch (props.mode) {
    case 6:
      return "S+";
    case 5:
      return "S";
    case 4:
      return "A";
    case 3:
      return "B";
    case 2:
      return "C";
    case 1:
      return "D";
    default:
      return "Não definida";
  }
};

const disableTransfer = () => (transferring.value = false);

watch(
  () => settings.display,
  (value) => {
    if (value) confirming.value = false;
  },
);
</script>

<template>
  <div class="rounded bg-from/40 p-7 flex items-center justify-between gap-4">
    <div class="overflow-hidden">
      <p class="font-semibold truncate">{{ vehicle }}</p>
      <p v-if="confirming" class="mt-4 text-white/50 text-sm">
        Deseja iniciar o contrato efetuando o pagamento de
        <span class="text-white">{{ format(value) }}</span> Platinas?
      </p>
      <template v-else>
        <p class="mt-4 text-white/50 text-sm truncate">
          Valor:
          <span class="text-white">{{ format(value) }} Platinas</span>
        </p>
        <p class="text-white/50 text-sm truncate">
          Classe: <span class="text-white">{{ className() }}</span>
        </p>
      </template>
    </div>
    <div class="flex items-center gap-2">
      <template v-if="confirming">
        <button
          class="w-7 h-7 min-w-7 min-h-7 max-w-7 max-h-7 rounded bg-green-500/10 transition-colors hover:bg-green-500/30 text-green-500 flex items-center justify-center"
          @click="settings.accept(number)"
        >
          <Check class="w-4 h-4" />
        </button>
        <button
          class="w-7 h-7 min-w-7 min-h-7 max-w-7 max-h-7 rounded bg-red-500/10 transition-colors hover:bg-red-500/30 text-red-500 flex items-center justify-center"
          @click="confirming = false"
        >
          <Close class="w-4 h-4" />
        </button>
      </template>
      <div v-else class="flex flex-col items-end gap-2">
        <div class="flex items-center gap-2">
          <InputPassport
            v-if="transferring"
            :number="number"
            @disable-transfer="disableTransfer"
          />
          <button
            v-else
            class="w-7 h-7 min-w-7 min-h-7 max-w-7 max-h-7 rounded bg-yellow-400/10 transition-colors hover:bg-yellow-400/30 text-yellow-400 flex items-center justify-center"
            @click="transferring = true"
          >
            <Transfer class="w-3.5 h-3.5" />
          </button>
          <button
            v-if="!settings.hasActive"
            class="w-7 h-7 min-w-7 min-h-7 max-w-7 max-h-7 rounded bg-green-500/10 transition-colors hover:bg-green-500/30 text-green-500 flex items-center justify-center"
            @click="confirming = true"
          >
            <Check class="w-4 h-4" />
          </button>
          <button
            class="w-7 h-7 min-w-7 min-h-7 max-w-7 max-h-7 rounded bg-red-500/10 transition-colors hover:bg-red-500/30 text-red-500 flex items-center justify-center"
            @click="settings.decline(number)"
          >
            <Close class="w-4 h-4" />
          </button>
        </div>
        <button
          v-if="scratch"
          class="h-7 min-h-7 max-h-7 px-[1.375rem] rounded bg-white/10 transition-colors hover:bg-white/20 flex items-center justify-center text-sm"
          @click="settings.scratch(number)"
        >
          RASPAR
        </button>
      </div>
    </div>
  </div>
</template>

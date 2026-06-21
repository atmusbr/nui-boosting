<script setup>
import { ref, onMounted } from "vue";
import { vMaska } from "maska/vue";
import { useSettingsStore } from "@stores/settings";

const props = defineProps({
  number: {},
});
const emit = defineEmits(["disableTransfer"]);

const settings = useSettingsStore();
const input = ref(null);
const value = ref("");

const onBlur = () => emit("disableTransfer");
const onEnter = () => {
  if (value.value) settings.transfer(props.number, value.value);
};

onMounted(() => input.value.focus());
</script>

<template>
  <input
    ref="input"
    type="text"
    class="w-16 h-7 min-w-7 min-h-7 max-h-7 rounded px-1 bg-yellow-400/10 text-yellow-400 text-center"
    v-maska
    data-maska="0"
    data-maska-tokens="0:\d:multiple"
    @blur="onBlur"
    @keypress.enter="onEnter"
    v-model="value"
  />
</template>

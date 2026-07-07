import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";
import useColors from "@utils/useColors";

const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;

const resourceName = () =>
  typeof GetParentResourceName === "function"
    ? GetParentResourceName()
    : "nui-fallback";

// Achata o objeto de tema em variáveis CSS planas (--main, --from, ...).
function flatten(obj, prefix = "") {
  const out = {};
  for (const key in obj) {
    if (!obj.hasOwnProperty(key)) continue;
    const name = prefix ? `${prefix}-${key}` : `--${key}`;
    if (typeof obj[key] === "object")
      Object.assign(out, flatten(obj[key], name));
    else out[name] = obj[key];
  }
  return out;
}

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    levels: [],
    experience: 0,
    active: {},
    pendings: [],
    searching: { active: false, pendings: false },
    progress: 0,
    interval: null
  }),

  getters: {
    experienceLevel() {
      let level = 0;
      let current = 0;
      for (const value of this.levels) {
        if (this.experience >= value) {
          current = value;
          level++;
        }
      }
      return {
        level,
        current,
        next:
          level + 1 > this.levels.length
            ? this.levels[this.levels.length - 1]
            : this.levels[level],
      };
    },
    percentage() {
      if (!this.hasActive) return 0;
      const p = (this.progress / this.active.Timer) * 100;
      return p > 100 ? 100 : p < 0 ? 0 : p;
    },
    hasActive() {
      return !(!this.active || !this.active.Vehicle);
    },
  },

  actions: {
    updateTimer() {
      if (this.progress <= 0) {
        clearInterval(this.interval);
        this.interval = null;
        this.active = {};
      }
      this.progress--;
    },
    startProgress() {
      clearInterval(this.interval);
      this.interval = setInterval(this.updateTimer, 1000);
    },
    async requestActive() {
      this.searching.active = true;
      const data = await fetchNui("Active");
      if (data) {
        this.active = data;
        this.progress = data.Timer;
        this.startProgress();
        this.searching.active = false;
      }
    },
    async requestPending() {
      this.searching.pendings = true;
      const data = await fetchNui("Pending");
      if (data)
        setTimeout(() => {
          this.pendings = data;
          this.searching.pendings = false;
        }, 500);
    },
    async accept(number) {
      const ok = await fetchNui("Accept", { Number: parseInt(number) });
      if (ok) {
        const index = this.pendings.findIndex((p) => p.Number == number);
        if (index > -1) {
          this.pendings.splice(index, 1);
          this.requestActive();
        }
      }
    },
    async decline(number) {
      const ok = await fetchNui("Decline", { Number: parseInt(number) });
      if (ok) {
        const index = this.pendings.findIndex((p) => p.Number == number);
        if (index > -1) this.pendings.splice(index, 1);
      }
    },
    async scratch(number) {
      const ok = await fetchNui("Scratch", { Number: parseInt(number) });
      if (ok) {
        const index = this.pendings.findIndex((p) => p.Number == number);
        if (index > -1) this.pendings.splice(index, 1);
      }
    },
    async transfer(number, passport) {
      const ok = await fetchNui("Transfer", {
        Number: number,
        Passport: parseInt(passport),
      });
      if (ok) {
        const index = this.pendings.findIndex((p) => p.Number == number);
        if (index > -1) this.pendings.splice(index, 1);
      }
    },
    close() {
      fetchNui("Close");
      this.display = false;
    },
  },
});

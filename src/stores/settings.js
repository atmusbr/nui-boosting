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
    interval: null,
    grayscale: false,
    currency: "$",
    shadow: true,
    theme: {
      main: "120 38 255",
      mainText: "255 255 255",
      mainHover: "96 30 204",
      from: "8 2 18",
      to: "14 3 31",
    },
  }),

  getters: {
    styles() {
      return flatten(this.theme);
    },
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
    async loadTheme() {
      const data = await fetchNui("Theme", {}, "vrp");
      if (!data) return;

      this.shadow = data.shadow;
      this.currency = data.currency;

      const baseFrom = rgbToHsl(18, 4, 2);
      const baseTo = rgbToHsl(31, 6, 3);
      const rn = resourceName();

      let main = hexToRgb(data.main);
      if (data.scripts?.[rn]?.main) {
        const scriptMain = hexToRgb(data.scripts[rn].main);
        if (scriptMain) main = scriptMain;
      }
      if (main) {
        const hsl = rgbToHsl(main.r, main.g, main.b);
        const from = hslToRgb(
          hsl.h,
          hsl.s === 0 ? hsl.s : baseFrom.s,
          baseFrom.l,
        );
        const to = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : baseTo.s, baseTo.l);
        const hover = darkenColor(main.r, main.g, main.b, 20);
        if (hsl.s === 0) this.grayscale = true;
        this.theme.main = `${main.r} ${main.g} ${main.b}`;
        this.theme.mainHover = `${hover.r} ${hover.g} ${hover.b}`;
        this.theme.from = `${from.r} ${from.g} ${from.b}`;
        this.theme.to = `${to.r} ${to.g} ${to.b}`;
      }

      let mainText = hexToRgb(data.mainText);
      if (data.scripts?.[rn]?.mainText) {
        const scriptText = hexToRgb(data.scripts[rn].mainText);
        if (scriptText) mainText = scriptText;
      }
      if (mainText)
        this.theme.mainText = `${mainText.r} ${mainText.g} ${mainText.b}`;
    },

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

// Lo-fi palette, named by role. Shared hex values with the legacy web app's tailwind.config.js.
// CommonJS so tailwind.config.js can require it; app code imports it directly.
module.exports = {
  bg: {
    base: '#121019',
    raised: '#1c1a2b',
    overlay: '#262435',
  },
  accent: {
    soft: '#c0b0d8',
    DEFAULT: '#9a82c0',
    strong: '#7c64a6',
  },
  warm: {
    soft: '#ecc88e',
    DEFAULT: '#d4a85c',
  },
  // Destructive actions and error messages (design §3). 6.71:1 on bg.base by the WCAG formula.
  danger: '#d9827a',
  text: {
    muted: '#68607e',
    secondary: '#a59cb8',
    primary: '#e6def2',
  },
};

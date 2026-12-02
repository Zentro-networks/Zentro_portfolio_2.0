const preset = require('../../packages/ui/tailwind.preset.cjs');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
    '../../packages/renderer/src/**/*.{ts,tsx}',
    '../../packages/three-d/src/**/*.{ts,tsx}',
  ],
};

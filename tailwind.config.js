/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // System Palette
        core: {
          bg: "#0B0E14", // Main app background (pure depth)
          surface: "#161A22", // Component cards, text modules, and widgets
          elevation: "#202632", // Hover states, dropdowns, and modal dialogs
          stroke: "#2A3241", // Grid lines, dividers, and borders
          input: "#0F141C", // Inset fields inside cards and elevated surfaces
        },
        accent: {
          primary: "#3182CE", // Cyber blue for interactive buttonsk, etc
          secondary: "#2A3241", // Grayish for secondary actions and less prominent buttons
        },
        // Typography System
        text: {
          primary: "#EAECEF", // Main body text and high-priority labels
          secondary: "#848E9C", // Lower priority labels, timestamps, and captions
          muted: "#474D57", // Disabled states and placeholder text
          success: "#0ECB81", // Positive indicators
          error: "#F6465D", // Negative indicators
        },
      },
    },
  },
  plugins: [],
};

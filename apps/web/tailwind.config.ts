import type { Config } from "tailwindcss";

/**
 * Brand tokens. Colour has a job here:
 *   lime  = the active thing (current θ, the path, the line of code running)
 *   blue  = the landscape and things you can drag
 *   warn  = divergence and "you broke it"
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx,mdx}", "./components/**/*.{ts,tsx}", "./content/**/*.{ts,tsx,mdx}", "./mdx-components.tsx"],
  theme: {
    extend: {
      colors: {
        ink: "#131416",
        panel: "#161719",
        code: "#0F1012",
        well: "#1A1B1E",
        grid: "#1D1F22",
        rule: "#26282C",
        edge: "#333539",
        construct: "#4A4C50",
        paper: "#ECEAE4",
        body: "#BDBAB2",
        muted: "#8F8C85",
        lime: "#C3EE4F",
        blue: "#79AFD3",
        warn: "#E8875B",
      },
      fontFamily: {
        display: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.035em",
      },
    },
  },
  plugins: [],
};

export default config;

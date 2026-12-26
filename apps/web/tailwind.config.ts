import type { Config } from "tailwindcss";

/**
 * Brand tokens, as CSS variables so the light theme can swap them (values in app/globals.css).
 * Colour has a job here:
 *   lime  = the active thing (current θ, the path, the line of code running)
 *   blue  = the landscape and things you can drag
 *   warn  = divergence and "you broke it"
 *   mark  = the highlighter (light theme): the running line, the open tab
 * In light mode "lime" becomes ink: lime itself survives only as the highlighter.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx,mdx}", "./components/**/*.{ts,tsx}", "./content/**/*.{ts,tsx,mdx}", "./mdx-components.tsx"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        code: "rgb(var(--code) / <alpha-value>)",
        well: "rgb(var(--well) / <alpha-value>)",
        grid: "rgb(var(--grid) / <alpha-value>)",
        rule: "rgb(var(--rule) / <alpha-value>)",
        edge: "rgb(var(--edge) / <alpha-value>)",
        construct: "rgb(var(--construct) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        body: "rgb(var(--body) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        lime: "rgb(var(--lime) / <alpha-value>)",
        blue: "rgb(var(--blue) / <alpha-value>)",
        warn: "rgb(var(--warn) / <alpha-value>)",
        figbg: "rgb(var(--figbg) / <alpha-value>)",
        pink: "rgb(var(--pink) / <alpha-value>)",
        mark: "rgb(var(--mark) / <alpha-value>)",
        /** The highlighter: a faint lime wash in dark mode, a marker-pen stroke in light. */
        markbg: "rgb(var(--mark) / var(--mark-a))",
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

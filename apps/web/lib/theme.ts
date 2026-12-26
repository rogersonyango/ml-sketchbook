/** Light or dark, remembered per browser. Dark is the default. */
export type Theme = "light" | "dark";

export const THEME_KEY = "ml-sketchbook:theme";

/**
 * Runs in <head> before the page paints, so a light-mode visitor never sees a dark flash.
 * Kept tiny and dependency-free: it's inlined as a string.
 */
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

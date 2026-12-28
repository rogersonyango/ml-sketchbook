export type Theme = "light" | "dark";

export const THEME_KEY = "ml-sketchbook:theme";

// Runs in <head> before the page paints, so light-mode visitors never see a dark flash.
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

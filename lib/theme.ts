/** localStorage key holding the theme the visitor picked ("light" or "dark"). */
export const THEME_KEY = "theme";

/**
 * Runs in <head> before the page paints, so a saved choice never flashes the
 * other theme. Without a saved choice the CSS follows the system setting.
 */
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

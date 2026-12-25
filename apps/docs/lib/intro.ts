export const INTRO_STORAGE_KEY = "owsem-intro";

// Runs before the first paint, like lib/theme.ts's: the intro plays once a session, not under
// reduced motion, and not for a link into the middle of the page.
export const introScript = `try{var k=${JSON.stringify(INTRO_STORAGE_KEY)};if(!sessionStorage.getItem(k)&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play";sessionStorage.setItem(k,"1")}}catch(e){}`;

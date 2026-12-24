// "Lite" mode: phones, tablets and lower-powered computers get the same design with the
// heaviest effects (3D petals, blurs, frosted glass, film grain) swapped for cheaper versions.
// The class is set on <html> by a tiny script in the root layout before anything paints.

export const LITE_SCRIPT = `(function(){try{var m=function(q){return matchMedia(q).matches},n=navigator,c=n.connection;
var lite=m('(pointer: coarse)')||m('(max-width: 1023px)')||(n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(c&&c.saveData)||m('(prefers-reduced-motion: reduce)');
if(lite)document.documentElement.classList.add('lite');
/* the loading veil only belongs to the home page's opening scene */
if(location.pathname!=='/')document.documentElement.classList.add('no-veil');
/* a refresh always starts at the top of the page (unless the link points at a section) */
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(!location.hash)scrollTo(0,0);
}catch(e){}})()`;

export const isLite = () => typeof document !== "undefined" && document.documentElement.classList.contains("lite");

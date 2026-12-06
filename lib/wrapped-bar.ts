/* The Wrapped announcement bar's own facts, shared by the bar
   (components/wrapped/wrapped-banner.tsx) and the script that settles it
   before the first paint. */

// Bump these when a new Wrapped ships. For RECENT_DAYS after release the
// Wrapped announcement wins over any seasonal greeting.
export const WRAPPED_YEAR = 2026;
export const WRAPPED_RELEASED = new Date("2026-11-27");
export const RECENT_DAYS = 45;

/** Saved in localStorage once a visitor closes the bar */
export const WRAPPED_BAR_KEY = `wrapped-banner-dismissed-${WRAPPED_YEAR}`;

/** On <html> while the bar that came with the page is switched off: its
    value is "off" (dataset.wrappedBar). The bar's sheet hides it then. */
export const WRAPPED_BAR_MARK = "wrappedBar";

/** The script right after the bar in the root layout. The bar comes with the
    page from the server, so the content under it never jumps down when it
    shows. Before the first paint this hides it for a visitor who closed it,
    or once the announcement is old, and otherwise publishes its height as
    --site-bar. Setting that after load restyled every element on the page.
    The bar itself (WrappedBanner) decides for good once the page is live. */
export const WRAPPED_BAR_SCRIPT = `(function(){var d=document.documentElement,el=document.querySelector("[data-wrapped-banner]");if(!el)return;var off=false;try{off=!!localStorage.getItem(${JSON.stringify(WRAPPED_BAR_KEY)})}catch(e){}var days=(Date.now()-${WRAPPED_RELEASED.getTime()})/864e5;if(off||days<0||days>=${RECENT_DAYS}){d.dataset.${WRAPPED_BAR_MARK}="off"}else{var b=Math.round(el.getBoundingClientRect().bottom);if(b>0)d.style.setProperty("--site-bar",b+"px")}})()`;

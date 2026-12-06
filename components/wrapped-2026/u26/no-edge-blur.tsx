/* The site fades its pages into the theme background at the top and bottom
   edges; Wrapped has its own backdrop, so it turns those fades off while it
   is on the page. A style tag that comes and goes with Wrapped, not a
   body:has(.u26) rule: that rule made every change anywhere on the page
   restyle the whole document. */
export function NoEdgeBlur() {
  return <style>{".site-edge-blur{display:none}"}</style>;
}

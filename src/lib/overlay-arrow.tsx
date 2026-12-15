export const overlayArrowClassName = [
  "pointer-events-none flex",
  "data-[side=top]:-bottom-2 data-[side=top]:rotate-180 data-[side=bottom]:-top-2",
  "data-[side=left]:-right-[13px] data-[side=left]:rotate-90",
  "data-[side=right]:-left-[13px] data-[side=right]:-rotate-90",
].join(" ");

export function OverlayArrow() {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
      {/* Extend the fill over the popup border and redraw it along the arrow's contour. */}
      <path d="M0 7H3Q4.5 7 5.6 5.9L9 2.5Q10 1.5 11 2.5L14.4 5.9Q15.5 7 17 7H20V10H0Z" className="fill-sato-overlay" />
      <path d="M0 7.5H3Q4.7 7.5 6 6.2L9.4 2.8Q10 2.2 10.6 2.8L14 6.2Q15.3 7.5 17 7.5H20" className="stroke-sato-line" />
    </svg>
  );
}

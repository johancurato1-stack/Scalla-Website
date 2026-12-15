export function initializePropertyRails() {
  document.querySelectorAll(".property-rail").forEach((rail) => {
    const updateEdgeFade = () => {
      const wrapper = rail.parentElement;
      const maxScrollLeft = rail.scrollWidth - rail.clientWidth;
      const hasMoreToLeft = rail.scrollLeft > 1;
      const hasMoreToRight = maxScrollLeft - rail.scrollLeft > 1;
      wrapper.classList.toggle("property-rail-wrap--fade-left", hasMoreToLeft);
      wrapper.classList.toggle(
        "property-rail-wrap--fade-right",
        hasMoreToRight,
      );
    };

    rail.addEventListener("scroll", updateEdgeFade, { passive: true });
    new ResizeObserver(updateEdgeFade).observe(rail);
    new MutationObserver(updateEdgeFade).observe(rail, { childList: true });
    updateEdgeFade();

    rail.addEventListener(
      "wheel",
      (event) => {
        if (
          Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
          event.deltaY === 0
        )
          return;

        const multiplier =
          event.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? 16
            : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
              ? rail.clientHeight
              : 1;
        const delta = event.deltaY * multiplier * 1.25;
        if (delta === 0) return;

        event.preventDefault();
        rail.scrollLeft += delta;
      },
      { passive: false },
    );
  });
}

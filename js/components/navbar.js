export function initializeNavbar() {
  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".primary-navigation");
  if (!toggle || !navigation) return;

  const underlineLinks = [
    ...navigation.querySelectorAll("a"),
    ...document.querySelectorAll(".brand"),
  ];

  underlineLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const hasHoverPointer = window.matchMedia("(hover: hover)").matches;
      const destination = new URL(link.href, window.location.href);
      const destinationPath =
        destination.pathname === "/" ? "/index.html" : destination.pathname;
      const currentPath =
        window.location.pathname === "/"
          ? "/index.html"
          : window.location.pathname;
      const isCurrentPage = destinationPath === currentPath;
      const underlineIsAlreadyVisible =
        link.matches(":focus-visible") ||
        (hasHoverPointer && link.matches(":hover"));
      const isBrandLink = link.matches(".brand");
      const shouldSkipEntryAnimation =
        isCurrentPage || (!isBrandLink && underlineIsAlreadyVisible);

      if (!shouldSkipEntryAnimation) return;

      try {
        sessionStorage.setItem(
          "scalla.navUnderlineTarget",
          destination.pathname + destination.search,
        );
      } catch {
        // Keep navigation functional if session storage is unavailable.
      }
    });
  });

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
  });
}

const navUnderlineTargetKey = "scalla.navUnderlineTarget";

try {
  const target = sessionStorage.getItem(navUnderlineTargetKey);
  sessionStorage.removeItem(navUnderlineTargetKey);

  if (target === window.location.pathname + window.location.search) {
    document.documentElement.classList.add("nav-entry-from-link");
  }
} catch {
  // Default CSS behavior applies if session storage is unavailable.
}

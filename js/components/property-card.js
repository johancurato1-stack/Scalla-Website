function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

export function formatCount(value) {
  if (value >= 1000) {
    const compact = value / 1000;
    return `${Number(compact.toFixed(compact >= 10 ? 0 : 1))}K`;
  }
  return String(value);
}

export function createPropertyCard(property, isNestedPage = false) {
  const card = document.createElement("a");
  const imagePath = isNestedPage
    ? `../${property.heroImage}`
    : property.heroImage;
  const statusLabel =
    property.status === "available" ? "Available" : "Occupied";
  const preferenceLabel =
    property.genderPreference === "mixed"
      ? "Mixed"
      : `${property.genderPreference[0].toUpperCase()}${property.genderPreference.slice(1)} Only`;
  const preferenceIcon =
    property.genderPreference === "mixed" ? "groups" : "person";
  const location = `${property.location.address}, ${property.location.city}`;

  card.className = "property-card";
  const sourcePage = isNestedPage ? "explore" : "home";
  card.href = `${isNestedPage ? "../" : ""}pages/property-details.html?id=${encodeURIComponent(property.id)}&from=${sourcePage}`;
  card.setAttribute(
    "aria-label",
    `${property.name}, ${statusLabel}, ₱${property.pricePerMonth.toLocaleString("en-PH")} per month`,
  );
  card.innerHTML = `
    <div class="property-card__media">
      <img src="${escapeHtml(imagePath)}" alt="Demonstration photo for ${escapeHtml(property.name)}" loading="lazy">
      <span class="availability availability--${escapeHtml(property.status)}"><span aria-hidden="true"></span>${statusLabel}</span>
    </div>
    <div class="property-card__content">
      <h3>${escapeHtml(property.name)}</h3>
      <p class="property-card__location"><span class="material-symbols-rounded icon" aria-hidden="true">location_on</span>${escapeHtml(location)}</p>
      <p class="property-card__price">₱ ${property.pricePerMonth.toLocaleString("en-PH")} <span>/ month</span></p>
      <div class="property-card__meta"><span><span class="material-symbols-rounded icon" aria-hidden="true">${preferenceIcon}</span>${escapeHtml(preferenceLabel)}</span><span aria-label="${property.statistics.hearts} hearts"><span class="material-symbols-rounded icon" aria-hidden="true">favorite</span>${formatCount(property.statistics.hearts)}</span></div>
    </div>
  `;
  card.addEventListener("click", () => {
    try {
      const destination = new URL(card.href, window.location.href);
      sessionStorage.setItem(
        "scalla.navUnderlineTarget",
        destination.pathname + destination.search,
      );
    } catch {
      // Preserve card navigation if session storage is unavailable.
    }
  });
  return card;
}

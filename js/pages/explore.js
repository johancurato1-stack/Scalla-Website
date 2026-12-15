import { properties } from "../data/properties.js";
import { initializeNavbar } from "../components/navbar.js";
import { createPropertyCard } from "../components/property-card.js";
import { initializePropertyRails } from "../components/property-rail.js";
import { searchProperties } from "../utils/property-search.js";
import { filterProperties } from "../utils/property-filters.js";
import { sortProperties } from "../utils/property-sort.js";

initializeNavbar();
initializePropertyRails();

const searchInput = document.querySelector("#explore-search");
const sortSelect = document.querySelector("#sort-properties");
const featuredRail = document.querySelector("#featured-properties");
const nearRail = document.querySelector("#near-properties");
const featuredSection = featuredRail.closest(".listing-section");
const nearSection = nearRail.closest(".listing-section");
const resultsSection = document.querySelector("#results-section");
const resultsRail = document.querySelector("#results-properties");
const resultsTitle = document.querySelector("#results-title");
const filters = {
  budget: "any",
  amenities: new Set(),
  gender: "any",
  status: "any",
};
searchInput.value =
  new URLSearchParams(window.location.search).get("search") ?? "";

function renderSection(container, listings, emptyMessage) {
  container.replaceChildren();
  if (listings.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = emptyMessage;
    container.append(empty);
    return;
  }
  listings.forEach((property) =>
    container.append(createPropertyCard(property, true)),
  );
}

function updateListings() {
  const searched = searchProperties(properties, searchInput.value);
  const filtered = filterProperties(searched, filters);
  const sorted = sortProperties(filtered, sortSelect.value);
  const hasActiveCriteria =
    searchInput.value.trim() !== "" ||
    filters.budget !== "any" ||
    filters.amenities.size > 0 ||
    filters.gender !== "any" ||
    filters.status !== "any" ||
    sortSelect.value !== "relevant";

  featuredSection.hidden = hasActiveCriteria;
  nearSection.hidden = hasActiveCriteria;
  resultsSection.hidden = !hasActiveCriteria;

  if (hasActiveCriteria) {
    if (sorted.length === 0) {
      resultsTitle.textContent = "Result (No properties found)";
    } else {
      const propertyLabel = sorted.length === 1 ? "Property" : "Properties";
      resultsTitle.textContent =
        "Results (" + sorted.length + " " + propertyLabel + " found)";
    }
    renderSection(
      resultsRail,
      sorted,
      "No properties match your search and filters.",
    );
    return;
  }

  renderSection(
    featuredRail,
    sorted.filter((property) => property.isFeatured),
    "No featured properties are available.",
  );
  renderSection(
    nearRail,
    sorted.filter((property) => property.location.address === "Ampayon"),
    "No nearby properties are available.",
  );
}

document
  .querySelector("#explore-search-form")
  .addEventListener("submit", (event) => event.preventDefault());
searchInput.addEventListener("input", updateListings);
sortSelect.addEventListener("change", updateListings);

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const { filter, value } = button.dataset;
    if (filter === "amenity") {
      filters.amenities.has(value)
        ? filters.amenities.delete(value)
        : filters.amenities.add(value);
    } else {
      filters[filter] = value;
      document
        .querySelectorAll(`[data-filter="${filter}"]`)
        .forEach((option) =>
          option.setAttribute("aria-pressed", String(option === button)),
        );
    }
    if (filter === "amenity")
      button.setAttribute("aria-pressed", String(filters.amenities.has(value)));
    updateListings();
  });
});

document.querySelector("#clear-filters").addEventListener("click", () => {
  filters.budget = "any";
  filters.amenities.clear();
  filters.gender = "any";
  filters.status = "any";
  searchInput.value = "";
  sortSelect.value = "relevant";
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const selectedByDefault =
      button.dataset.value === "any" && button.dataset.filter !== "amenity";
    button.setAttribute("aria-pressed", String(selectedByDefault));
  });
  updateListings();
});

updateListings();

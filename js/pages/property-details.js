import { properties } from "../data/properties.js";
import { initializeNavbar } from "../components/navbar.js";
import { formatCount } from "../components/property-card.js";

initializeNavbar();

const params = new URLSearchParams(window.location.search);
const property = properties.find((item) => item.id === params.get("id"));
const result = document.querySelector("#property-result");
const icons = {
  "Wi-Fi": "wifi",
  Aircon: "ac_unit",
  "Own CR": "shower",
  Kitchen: "cooking",
  Laundry: "local_laundry_service",
  Study: "menu_book",
  Desk: "desk",
  Cabinet: "inventory_2",
  CCTV: "videocam",
  Security: "security",
  Parking: "local_parking",
};
const svgIconPaths = {
  person:
    '<g transform="translate(3 3) scale(.75)"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2z"/></g>',
  more: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
  door: '<path d="M5 2h14v20H5z"/><circle cx="15.5" cy="12" r="1" fill="#fff"/>',
  mail: '<path d="M2 5h20v14H2z"/><path d="m3 6 9 7 9-7" fill="none" stroke="#fff" stroke-width="2"/>',
  phone:
    '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11 11 0 0 0 3.5.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A18 18 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .6 3.5 1 1 0 0 1-.2 1z"/>',
  eye: '<path d="M12 5C6.5 5 2 9.2 1 12c1 2.8 5.5 7 11 7s10-4.2 11-7c-1-2.8-5.5-7-11-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/><circle cx="12" cy="12" r="2"/>',
  bookmark: '<path d="M6 2h12v20l-6-4-6 4z"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2m-6.6 7 6.6 4.2" fill="none" stroke="currentColor" stroke-width="2"/>',
};
const svgIcon = (name, className = "") =>
  '<svg class="details-svg-icon ' +
  className +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  svgIconPaths[name] +
  "</svg>";
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

function getSourcePage() {
  const source = params.get("from");
  if (source === "home" || source === "explore") return source;

  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin) {
      if (
        referrer.pathname.endsWith("/index.html") ||
        referrer.pathname === "/"
      )
        return "home";
      if (referrer.pathname.endsWith("/explore.html")) return "explore";
    }
  } catch {}
  return "explore";
}

const sourcePage = getSourcePage();
document.documentElement.classList.add("nav-entry-from-link");
const activeNavigationLink =
  sourcePage === "home"
    ? document.querySelector('.primary-navigation a[href="../index.html"]')
    : document.querySelector('.primary-navigation a[href="explore.html"]');
activeNavigationLink?.setAttribute("aria-current", "page");

function returnUrl() {
  if (sourcePage === "home") return "../index.html";
  if (sourcePage === "explore") return "explore.html";
  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin) {
      if (
        referrer.pathname.endsWith("/index.html") ||
        referrer.pathname === "/"
      )
        return "../index.html";
      if (referrer.pathname.endsWith("/explore.html"))
        return referrer.pathname + referrer.search;
    }
  } catch {}
  return "explore.html";
}

function renderNotFound() {
  document.title = "Property Not Found | Scalla";
  result.innerHTML =
    '<a class="details-back" href="explore.html"><span class="material-symbols-rounded icon" aria-hidden="true">arrow_back</span> Back</a><section class="details-notice"><h1>Property not found</h1><p>This link does not match a demonstration listing.</p><a href="explore.html">Return to Explore</a></section>';
}

function renderProperty() {
  document.title = property.name + " | Scalla";
  const locationText =
    property.location.address + ", " + property.location.city;
  const statusLabel =
    property.status === "available" ? "Available" : "Occupied";
  const genderText =
    property.genderPreference === "mixed"
      ? "Mixed"
      : property.genderPreference[0].toUpperCase() +
        property.genderPreference.slice(1) +
        " Only";
  const genderIcon =
    property.genderPreference === "mixed" ? "groups" : "person";
  const phoneHref = property.owner.phone.replace(/[^\d+]/g, "");
  const amenities = property.amenities
    .map(
      (item) =>
        '<li class="amenity-tile"><span class="material-symbols-rounded icon" aria-hidden="true">' +
        (icons[item] || "check") +
        "</span><span>" +
        escapeHtml(item) +
        "</span></li>",
    )
    .join("");

  result.innerHTML =
    '<a class="details-back" href="' +
    returnUrl() +
    '"><span class="material-symbols-rounded icon" aria-hidden="true">arrow_back</span> Back</a>' +
    '<div class="details-columns"><div class="details-primary">' +
    '<div class="details-gallery"><img class="details-gallery__hero" src="../' +
    escapeHtml(property.heroImage) +
    '" alt="Photo of ' +
    escapeHtml(property.name) +
    '"></div>' +
    '<span class="availability availability--' +
    escapeHtml(property.status) +
    ' details-availability"><span aria-hidden="true"></span>' +
    statusLabel +
    "</span>" +
    '<div class="details-title-row"><div>' +
    (property.isVerified
      ? '<p class="verified-property"><span class="material-symbols-rounded icon" aria-hidden="true">verified</span> Verified Property</p>'
      : "") +
    "<h1>" +
    escapeHtml(property.name) +
    "</h1></div>" +
    '<details class="details-more"><summary aria-label="More property options">' +
    svgIcon("more") +
    '</summary><button type="button" class="report-placeholder">Report listing</button></details></div>' +
    '<p class="details-location"><span class="material-symbols-rounded icon" aria-hidden="true">location_on</span>' +
    escapeHtml(locationText) +
    "</p>" +
    '<p class="details-price">₱ ' +
    property.pricePerMonth.toLocaleString("en-PH") +
    " <span>/ month</span></p>" +
    '<div class="details-badges"><span><span class="material-symbols-rounded icon" aria-hidden="true">' +
    genderIcon +
    "</span>" +
    genderText +
    "</span><span>" +
    svgIcon("door") +
    property.totalRooms +
    " Rooms</span></div>" +
    '<section class="details-section"><h2>About this place</h2><p>' +
    escapeHtml(property.description) +
    "</p></section>" +
    '<section class="details-section details-amenities"><h2>Amenities</h2><ul>' +
    amenities +
    "</ul></section>" +
    '<button class="view-rooms" type="button">View Rooms (' +
    property.totalRooms +
    ")</button></div>" +
    '<aside class="details-aside"><section class="contact-card"><h2>Contact</h2><div class="contact-owner">' +
    svgIcon("person", "contact-owner__icon") +
    "<div><h3>" +
    escapeHtml(property.owner.name) +
    "</h3>" +
    (property.isVerified
      ? '<span class="owner-verified"><span class="material-symbols-rounded icon" aria-hidden="true">verified</span> Verified</span>'
      : "") +
    '</div></div><div class="contact-lines"><p>' +
    svgIcon("phone") +
    '<a href="tel:' +
    phoneHref +
    '">' +
    escapeHtml(property.owner.phone) +
    "</a></p><p>" +
    svgIcon("mail") +
    '<a href="mailto:' +
    escapeHtml(property.owner.email) +
    '">' +
    escapeHtml(property.owner.email) +
    '</a></p><p><span class="material-symbols-rounded icon" aria-hidden="true">location_on</span>' +
    escapeHtml(property.owner.location) +
    '</p></div><button class="message-placeholder" type="button">Message</button></section>' +
    '<section class="details-stats" aria-label="Property statistics">' +
    '<button class="stat-action favorite-action" type="button" aria-pressed="false" aria-label="Add to favorites"><span class="material-symbols-rounded icon" aria-hidden="true">favorite</span><span>' +
    formatCount(property.statistics.hearts) +
    "</span></button>" +
    '<button class="stat-action save-action" type="button" aria-pressed="false" aria-label="Save property">' +
    svgIcon("bookmark") +
    "<span>" +
    formatCount(property.statistics.saves) +
    "</span></button>" +
    '<div class="stat-action stat-action--views" aria-label="' +
    property.statistics.views +
    ' views">' +
    svgIcon("eye") +
    "<span>" +
    formatCount(property.statistics.views) +
    "</span></div>" +
    '<button class="stat-action share-action" type="button" aria-label="Copy property link">' +
    svgIcon("share") +
    "<span>" +
    formatCount(property.statistics.shares) +
    '</span></button></section><p class="share-feedback" aria-live="polite"></p></aside></div>';

  const from = params.get("from");
  const expectedPath = from === "home" ? "/index.html" : "/pages/explore.html";
  const backLink = result.querySelector(".details-back");
  try {
    const referrer = new URL(document.referrer);
    if (
      (from === "home" || from === "explore") &&
      referrer.origin === location.origin &&
      referrer.pathname === expectedPath
    ) {
      backLink.addEventListener("click", (event) => {
        event.preventDefault();
        history.back();
      });
    }
  } catch {}

  result
    .querySelector(".favorite-action")
    .addEventListener("click", (event) => {
      const button = event.currentTarget;
      const selected = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!selected));
      button.setAttribute(
        "aria-label",
        selected ? "Add to favorites" : "Remove from favorites",
      );
    });
  result.querySelector(".save-action").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const selected = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!selected));
    button.setAttribute(
      "aria-label",
      selected ? "Save property" : "Remove saved property",
    );
  });
  result.querySelector(".share-action").addEventListener("click", async () => {
    const feedback = result.querySelector(".share-feedback");
    try {
      await navigator.clipboard.writeText(location.href);
      feedback.textContent = "Property link copied.";
      feedback.getAnimations().forEach((animation) => animation.cancel());
      const reducedMotion = matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      feedback.animate(
        reducedMotion
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { opacity: 0 },
              { opacity: 1, offset: 0.12 },
              { opacity: 1, offset: 0.55 },
              { opacity: 0 },
            ],
        { duration: reducedMotion ? 1200 : 3000, easing: "ease-in-out" },
      );
    } catch {
      feedback.textContent = "Unable to copy the link in this browser.";
    }
  });
}

window.scallaProperty = property ?? null;
if (property) renderProperty();
else renderNotFound();

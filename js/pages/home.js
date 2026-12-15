import { properties } from "../data/properties.js";
import { initializeNavbar } from "../components/navbar.js";
import { createPropertyCard } from "../components/property-card.js";
import { initializePropertyRails } from "../components/property-rail.js";

initializeNavbar();
initializePropertyRails();
const featured = document.querySelector("#featured-properties");
properties
  .filter((property) => property.isFeatured)
  .forEach((property) => featured.append(createPropertyCard(property)));

export function filterProperties(properties, filters) {
  return properties.filter((property) => {
    const withinBudget =
      filters.budget === "any" ||
      (filters.budget === "1500-3000" &&
        property.pricePerMonth >= 1500 &&
        property.pricePerMonth <= 3000) ||
      (filters.budget === "3000-5000" &&
        property.pricePerMonth > 3000 &&
        property.pricePerMonth <= 5000) ||
      (filters.budget === "5000+" && property.pricePerMonth > 5000);
    const hasAmenity =
      filters.amenities.size === 0 ||
      [...filters.amenities].some((amenity) =>
        property.amenities.includes(amenity),
      );
    const matchesGender =
      filters.gender === "any" || property.genderPreference === filters.gender;
    const matchesStatus =
      filters.status === "any" || property.status === filters.status;

    return withinBudget && hasAmenity && matchesGender && matchesStatus;
  });
}

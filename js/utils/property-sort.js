export function sortProperties(properties, sortBy) {
  const sorted = [...properties];
  const byNumber = (selector) => (left, right) =>
    selector(left) - selector(right);

  switch (sortBy) {
    case "featured":
      return sorted.sort(
        (left, right) => Number(right.isFeatured) - Number(left.isFeatured),
      );
    case "price-low":
      return sorted.sort(byNumber((property) => property.pricePerMonth));
    case "price-high":
      return sorted
        .sort(byNumber((property) => property.pricePerMonth))
        .reverse();
    case "views":
      return sorted
        .sort(byNumber((property) => property.statistics.views))
        .reverse();
    case "saves":
      return sorted
        .sort(byNumber((property) => property.statistics.saves))
        .reverse();
    case "hearts":
      return sorted
        .sort(byNumber((property) => property.statistics.hearts))
        .reverse();
    default:
      return sorted;
  }
}

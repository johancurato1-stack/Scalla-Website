export function searchProperties(properties, searchTerm) {
  const query = searchTerm.trim().toLocaleLowerCase();
  if (!query) return [...properties];

  return properties.filter((property) =>
    [
      property.name,
      property.location.address,
      property.location.city,
      property.location.school,
    ].some((value) => value.toLocaleLowerCase().includes(query)),
  );
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatUtcShort(isoString) {
  if (!isoString) return "Unknown";
  return isoString.replace("T", " ").replace(/\.\d+Z$/, "Z");
}

export function formatClassLabel(className) {
  switch (className) {
    case "person":
      return "Person";
    case "vehicle":
      return "Vehicle";
    case "building":
      return "Building";
    case "flood_damage":
      return "Possible Damage";
    default:
      return className;
  }
}



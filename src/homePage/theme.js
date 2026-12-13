const COLOR_SCALES = {
  50: [0.9, 0],
  100: [0.7, 0],
  200: [0.5, 0],
  300: [0.3, 0],
  400: [0.1, 0],
  500: [0, 0],
  600: [0, 0.16],
  700: [0, 0.3],
  800: [0, 0.46],
  900: [0, 0.62],
};
const ALLOWED_FONT_FAMILIES = new Set(["Poppins", "Inter", "system-ui"]);

function parseHexColor(value, fallback) {
  const hex = typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

function rgbValue(color) {
  return color.join(" ");
}

function mixColor(color, target, amount) {
  return color.map((channel, index) => Math.round(channel * (1 - amount) + target[index] * amount));
}

function addColorScale(style, name, value, fallback) {
  const color = parseHexColor(value, fallback);
  Object.entries(COLOR_SCALES).forEach(([shade, [whiteMix, blackMix]]) => {
    let result = mixColor(color, [255, 255, 255], whiteMix);
    result = mixColor(result, [0, 0, 0], blackMix);
    style[`--color-${name}-${shade}-rgb`] = rgbValue(result);
  });
  style[`--color-${name}-rgb`] = rgbValue(color);
}

export default function getHomePageThemeStyle(theme = {}) {
  const style = {};
  addColorScale(style, "primary", theme.primary, "#0094DA");
  addColorScale(style, "accent", theme.accent, "#F26522");
  const secondary = parseHexColor(theme.secondary, "#1B2D4B");
  style["--color-secondary-rgb"] = rgbValue(secondary);
  style["--color-secondary-light-rgb"] = rgbValue(mixColor(secondary, [255, 255, 255], 0.1));
  style["--color-secondary-dark-rgb"] = rgbValue(mixColor(secondary, [0, 0, 0], 0.42));
  const fontFamily = ALLOWED_FONT_FAMILIES.has(theme.fontFamily)
    ? theme.fontFamily
    : "Poppins";
  style["--homepage-font-family"] = fontFamily;
  style.fontFamily = `${fontFamily}, Inter, ui-sans-serif, system-ui, sans-serif`;
  const radius = Number.isInteger(theme.borderRadius) && theme.borderRadius >= 0 && theme.borderRadius <= 40
    ? theme.borderRadius
    : 16;
  style["--homepage-radius"] = `${radius}px`;
  style["--homepage-radius-xl"] = `${radius * 0.75}px`;
  style["--homepage-button-radius"] = theme.buttonStyle === "pill"
    ? "9999px"
    : theme.buttonStyle === "square"
      ? "4px"
      : `${Math.min(radius * 0.75, 12)}px`;
  return style;
}

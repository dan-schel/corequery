export type Color =
  "red" | "yellow" | "green" | "cyan" | "blue" | "pink" | "purple" | "gray";

type HexCodes = {
  readonly lightModeHexCode: string;
  readonly darkModeHexCode: string;
};

const hexCodes: Record<Color, HexCodes> = {
  red: {
    lightModeHexCode: "#db0f0fff",
    darkModeHexCode: "#ff5252ff",
  },
  yellow: {
    lightModeHexCode: "#d19600ff",
    darkModeHexCode: "#ffc124ff",
  },
  green: {
    lightModeHexCode: "#1caf0eff",
    darkModeHexCode: "#33d025ff",
  },
  cyan: {
    lightModeHexCode: "#00a7ccff",
    darkModeHexCode: "#1ad5ffff",
  },
  blue: {
    lightModeHexCode: "#3352c1ff",
    darkModeHexCode: "#8aa3ffff",
  },
  pink: {
    lightModeHexCode: "#d73cabff",
    darkModeHexCode: "#ff61d2ff",
  },
  purple: {
    lightModeHexCode: "#a135e3ff",
    darkModeHexCode: "#cc7affff",
  },
  gray: {
    lightModeHexCode: "#000714cc",
    darkModeHexCode: "#ebf1ffcc",
  },
};

export function getHexCodesForColor(color: Color): HexCodes {
  return hexCodes[color];
}

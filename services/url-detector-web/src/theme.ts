import { createLightTheme, type BrandVariants } from "@fluentui/react-components";

const brandRamp: BrandVariants = {
  10: "#061a42",
  20: "#082b68",
  30: "#0a3b8f",
  40: "#0c4bb7",
  50: "#155eef",
  60: "#2f72f1",
  70: "#4b86f4",
  80: "#6799f6",
  90: "#83adf8",
  100: "#9fc0fa",
  110: "#bbd3fc",
  120: "#c9dcfd",
  130: "#d7e5fe",
  140: "#e5eeff",
  150: "#eff4ff",
  160: "#f7f9ff",
};

export const appTheme = createLightTheme(brandRamp);

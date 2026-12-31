import { jsxDEV as reactJsxDev } from "react/jsx-dev-runtime";
import { brandProps } from "./brand-jsx-runtime";

export const jsxDEV: typeof reactJsxDev = (type, props, key, isStatic, source, self) =>
  reactJsxDev(type, brandProps(type, props), key, isStatic, source, self);
export { Fragment } from "react/jsx-dev-runtime";

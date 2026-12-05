import { createContext } from "preact";
import { useContext } from "preact/hooks";

type DynamicPageSystemContextValue = {
  createHref: (systemPath: string) => string;
};

export const dynamicPageSystemContext =
  createContext<DynamicPageSystemContextValue | null>(null);

export function useDynamicPageSystem(): DynamicPageSystemContextValue {
  const value = useContext(dynamicPageSystemContext);

  if (value == null) {
    throw new Error("Dynamic page system unavailable outside provider.");
  }

  return value;
}

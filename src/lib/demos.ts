import type { ComponentType } from "react";
import { setMode, useMode } from "#/lib/theme";

type Demo = ComponentType<object>;

// Convention: src/demos/{item name}.tsx, default export.
const demos = import.meta.glob<Demo>("../demos/*.tsx", {
  eager: true,
  import: "default",
});

export const getDemo = (name: string) => demos[`../demos/${name}.tsx`];

const useSiteTheme = () => ({ theme: useMode(), setTheme: setMode });

// What this site hands a demo in place of the demo's own default.
export const demoProps: Record<string, object> = {
  "theme-toggle": { useTheme: useSiteTheme },
};

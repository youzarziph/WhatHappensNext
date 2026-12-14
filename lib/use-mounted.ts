import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false during SSR / first hydration render, true afterwards. Avoids setState-in-effect. */
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

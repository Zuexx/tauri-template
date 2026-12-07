import { useEffect, useState } from "react";
import { onEvent, type Events } from "../ipc/events";

export function useEventCount(name: keyof Events): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const off = onEvent(name, () => setCount((n) => n + 1));
    return () => { void off.then((f) => f()); };
  }, [name]);
  return count;
}

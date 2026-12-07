import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export interface Events {
  greeted: string;
}

export function onEvent<K extends keyof Events>(name: K, cb: (payload: Events[K]) => void): Promise<UnlistenFn> {
  return listen<Events[K]>(name, (e) => cb(e.payload));
}

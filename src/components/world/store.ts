"use client";

import { useSyncExternalStore } from "react";

// Tiny shared store for the world: where the player is heading, which station is near, which panel is open.
type State = {
  target: [number, number] | null; // ground point the player walks to (click / fast travel)
  near: string | null; // station id within reach
  open: string | null; // station panel currently open
  zone: string; // name of the area the player is in
  phase: "intro" | "dive" | "play"; // title screen, flying in, walking around
  warm: boolean; // shaders compiled and textures uploaded, so entering won't stutter
};

let state: State = { target: null, near: null, open: null, zone: "Brampton", phase: "intro", warm: false };
const subs = new Set<() => void>();

export const worldStore = {
  get: () => state,
  set: (patch: Partial<State>) => {
    const next = { ...state, ...patch };
    if (Object.keys(patch).every((k) => (next as Record<string, unknown>)[k] === (state as Record<string, unknown>)[k])) return;
    state = next;
    subs.forEach((f) => f());
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => subs.delete(f);
  },
};

/** Where the visitor is right now, written every frame and read by the minimap without re-rendering React. */
export const live = { x: 0, z: 0, heading: 0 };

export function useWorld<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(worldStore.subscribe, () => pick(state), () => pick(state));
}

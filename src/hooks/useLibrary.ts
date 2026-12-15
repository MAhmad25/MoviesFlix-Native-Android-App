import { useSyncExternalStore } from "react";
import * as FileSystem from "expo-file-system/legacy";
import { emptyLibrary, readLibrary, recentSearches, toggleTitle, type Library, type Shelf, type TitleType } from "@/lib/library";
import { mediaTitle } from "@/lib/tmdb";
import type { MediaItem } from "@/lib/types";

const key = "moviesflix-library-v1";
const path = FileSystem.documentDirectory && FileSystem.documentDirectory + key + ".json";
const listeners = new Set<() => void>();
let library = emptyLibrary;
let status: "loading" | "ready" | "readError" | "writeError" = "loading";
let started = false;
let writes = Promise.resolve();

function notify() {
  listeners.forEach(listener => listener());
}

export async function restoreLibrary() {
  started = true;
  status = "loading";
  notify();
  try {
    let raw = null;
    if (process.env.EXPO_OS === "web") {
      raw = localStorage.getItem(key);
    } else {
      if (!path) throw new Error("Storage unavailable");
      if ((await FileSystem.getInfoAsync(path)).exists) raw = await FileSystem.readAsStringAsync(path);
    }
    library = readLibrary(raw);
    status = "ready";
  } catch {
    // Never overwrite a library we couldn't read.
    status = "readError";
  }
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) void restoreLibrary();
  return () => { listeners.delete(listener); };
}

export function useLibrary<T>(select: (data: Library) => T) {
  return useSyncExternalStore(subscribe, () => select(library), () => select(emptyLibrary));
}

export function useLibraryStatus() {
  return useSyncExternalStore(subscribe, () => status, () => "loading" as const);
}

export function saveLibrary(changes: Partial<Library>) {
  if (status === "loading" || status === "readError") return;
  library = { ...library, ...changes };
  const next = library;
  status = "ready";
  notify();
  // Serialize rapid taps. Replace the previous file only after the new snapshot is complete.
  writes = writes.then(async () => {
    if (next !== library) return;
    const json = JSON.stringify(next);
    if (process.env.EXPO_OS === "web") {
      localStorage.setItem(key, json);
    } else if (path) {
      const from = path + ".tmp";
      await FileSystem.writeAsStringAsync(from, json);
      await FileSystem.moveAsync({ from, to: path });
    }
  }).catch(() => {
    if (next === library) {
      status = "writeError";
      notify();
    }
  });
}

export function toggleSaved(shelf: Shelf, item: MediaItem, type: TitleType) {
  const { id, poster_path, backdrop_path, vote_average } = item;
  const saved = { id, media_type: type, title: mediaTitle(item), poster_path, backdrop_path, vote_average };
  saveLibrary({ [shelf]: toggleTitle(library[shelf], saved) });
}

export function rememberSearch(query: string) {
  const searches = recentSearches(library.searches, query);
  if (searches !== library.searches) saveLibrary({ searches });
}

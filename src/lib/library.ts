import type { MediaItem } from "./types";

export type TitleType = "movie" | "tv";
export type SavedTitle = Pick<MediaItem, "id" | "poster_path" | "backdrop_path" | "vote_average"> & {
  media_type: TitleType;
  title: string;
};
export type Shelf = "watchLater" | "favorites";
export const emptyLibrary = {
  watchLater: [] as SavedTitle[],
  favorites: [] as SavedTitle[],
  searches: [] as string[],
  region: "US",
};
export type Library = typeof emptyLibrary;

function validTitle(item: SavedTitle) {
  return item && Number.isSafeInteger(item.id) && item.id > 0 &&
    (item.media_type === "movie" || item.media_type === "tv") && typeof item.title === "string" &&
    (item.vote_average == null || Number.isFinite(item.vote_average)) &&
    [item.poster_path, item.backdrop_path].every(path => path == null || typeof path === "string");
}

export function readLibrary(raw: string | null): Library {
  if (raw === null) return emptyLibrary;
  const data = JSON.parse(raw);
  if (!Array.isArray(data?.watchLater) || !data.watchLater.every(validTitle) ||
      !Array.isArray(data.favorites) || !data.favorites.every(validTitle) ||
      !Array.isArray(data.searches) || !data.searches.every((s: unknown) => typeof s === "string") ||
      typeof data.region !== "string" || !/^[A-Z]{2}$/.test(data.region)) {
    throw new Error("Invalid library");
  }
  return data;
}

export function containsTitle(items: SavedTitle[], type: TitleType, id: number) {
  return items.some(item => item.media_type === type && item.id === id);
}

export function toggleTitle(items: SavedTitle[], item: SavedTitle) {
  if (containsTitle(items, item.media_type, item.id)) {
    return items.filter(saved => saved.media_type !== item.media_type || saved.id !== item.id);
  }
  if (!validTitle(item)) return items;
  return [item, ...items];
}

export function recentSearches(previous: string[], term: string) {
  const query = term.trim();
  if (!query || previous[0] === query) return previous;
  return [query, ...previous.filter(s => s.toLowerCase() !== query.toLowerCase())].slice(0, 12);
}

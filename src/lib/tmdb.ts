import { create } from "axios";
import type { Genre, MediaDetails, MediaItem, PersonDetailBundle, VideoItem } from "./types";
import type { Availability, Provider, Region } from "./discovery";

/**
 * Ported from the web app's src/utils/axios.js.
 * Expo only exposes env vars prefixed with EXPO_PUBLIC_ to app code,
 * so set EXPO_PUBLIC_TMDB_BASE_URL / EXPO_PUBLIC_TMDB_KEY in your .env
 * (see .env.example).
 */
export const tmdb = create({
  baseURL: process.env.EXPO_PUBLIC_TMDB_BASE_URL || "https://api.themoviedb.org/3",
  timeout: 30_000,
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_KEY ?? ""}`,
  },
});

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export type ImageSize = "w92" | "w185" | "w300" | "w342" | "w500" | "w780" | "h632";

/** Builds a TMDB image URL, or null when no path is available. */
export function tmdbImage(path?: string | null, size: ImageSize = "w500"): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function cardImage(item: MediaItem) {
  if (item.backdrop_path) return tmdbImage(item.backdrop_path, "w300");
  if (item.poster_path) return tmdbImage(item.poster_path, "w342");
  return tmdbImage(item.profile_path, "w185");
}

type Page = { results: MediaItem[]; total_pages?: number };
const firstPages = new Map<string, { page: Page; expires: number }>();

export async function getTmdbPage(path: string, signal: AbortSignal, cache = !path.startsWith("search/")): Promise<Page> {
  const cached = firstPages.get(path);
  if (cached && cached.expires > Date.now()) return cached.page;

  const { data } = await tmdb.get<Page>(path, { signal });
  if (!Array.isArray(data.results)) throw new Error("Invalid TMDB results");
  // Reuse Home rows and recently selected filters, never search terms or scroll history.
  if (!signal.aborted && cache) {
    firstPages.delete(path);
    if (firstPages.size >= 16) firstPages.delete(firstPages.keys().next().value!);
    firstPages.set(path, { page: data, expires: Date.now() + 300_000 });
  }
  return data;
}

function youtubeTrailer(videos?: VideoItem[]) {
  return videos?.find((video) => video.site === "YouTube" && video.type === "Trailer");
}

export async function loadGenres(path: string, signal: AbortSignal) {
  const { data } = await tmdb.get<{ genres: Genre[] }>(path, { signal });
  if (!Array.isArray(data.genres) || !data.genres.length) throw new Error("No genres");
  return data.genres.map(({ id, name }) => ({ label: name, value: String(id) }));
}

export async function loadProviders(path: string, signal: AbortSignal) {
  const { data } = await tmdb.get<{ results: Provider[] }>(path, { signal });
  if (!Array.isArray(data.results)) throw new Error("Invalid providers");
  return data.results.filter(p => Number.isInteger(p?.provider_id) && p.provider_id > 0 && typeof p.provider_name === "string" && p.provider_name)
    .map(({ provider_id, provider_name, logo_path }) => ({ provider_id, provider_name, logo_path }));
}

let regions: Region[] | undefined;
export async function loadRegions(path: string, signal: AbortSignal) {
  if (regions) return regions;
  const { data } = await tmdb.get<{ results: Region[] }>(path, { signal });
  if (!Array.isArray(data.results) || !data.results.length) throw new Error("No streaming regions");
  regions = data.results.filter(r => /^[A-Z]{2}$/.test(r?.iso_3166_1) && typeof r.english_name === "string" && r.english_name)
    .sort((a, b) => a.english_name.localeCompare(b.english_name));
  return regions;
}

export async function loadAvailability(path: string, signal: AbortSignal) {
  const { data } = await tmdb.get<{ results: Record<string, Availability> }>(path, { signal });
  if (!data.results) throw new Error("Invalid provider availability");
  return data.results;
}

export async function loadMedia(path: string, signal: AbortSignal): Promise<MediaDetails> {
  const { data } = await tmdb.get(path, {
    signal,
    params: { append_to_response: "credits,recommendations,videos,reviews" },
  });
  const { credits, reviews, recommendations, videos, ...detail } = data;
  if (!detail.id) throw new Error("Invalid TMDB details");
  return {
    detail,
    cast: credits?.cast?.slice(0, 12) ?? [],
    recommended: recommendations?.results?.slice(0, 12) ?? [],
    reviews: reviews?.results ?? [],
    trailer: youtubeTrailer(videos?.results),
  };
}

export async function loadPerson(path: string, signal: AbortSignal): Promise<PersonDetailBundle> {
  const { data } = await tmdb.get(path, { signal, params: { append_to_response: "movie_credits" } });
  const { movie_credits, ...detail } = data;
  if (!detail.id) throw new Error("Invalid TMDB person");
  return { detail, credits: { cast: movie_credits?.cast ?? [] } };
}

export async function loadTrailer(path: string, signal: AbortSignal) {
  const { data } = await tmdb.get<{ results: VideoItem[] }>(path, { signal });
  return youtubeTrailer(data.results)?.key;
}

/** Title fallback chain used across the web app's cards. */
export function mediaTitle(item: any): string {
  return item?.title || item?.original_title || item?.name || item?.original_name || "Untitled";
}

/** Media type fallback — trending/search results carry media_type, category endpoints don't. */
export function mediaType(item: any, fallback: "movie" | "tv" | "person" = "movie"): "movie" | "tv" | "person" {
  return item?.media_type || fallback;
}

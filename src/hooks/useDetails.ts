import { loadMedia, loadPerson, loadTrailer } from "@/lib/tmdb";
import { useTmdbQuery } from "./useTmdbQuery";

export function useMediaDetails(type: "movie" | "tv", id: string) {
  return useTmdbQuery(`/${type}/${id}`, loadMedia);
}

export function usePersonDetails(id: string) {
  return useTmdbQuery(`/person/${id}`, loadPerson);
}

export function useTrailer(type: "movie" | "tv", id: string, video?: string) {
  const key = video && /^[a-zA-Z0-9_-]{11}$/.test(video) ? video : null;
  const query = useTmdbQuery(key ? null : `/${type}/${id}/videos`, loadTrailer);
  return { ...query, data: key ?? query.data };
}

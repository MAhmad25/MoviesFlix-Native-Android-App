import { getTmdbPage } from "@/lib/tmdb";
import { useTmdbQuery } from "./useTmdbQuery";

export function useTmdbList(path: string | null, delay = 0) {
  const { data, ...state } = useTmdbQuery(path, getTmdbPage, delay);
  return { data: data?.results ?? [], ...state };
}

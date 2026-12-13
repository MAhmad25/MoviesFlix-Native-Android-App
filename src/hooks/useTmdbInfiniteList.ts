import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { getTmdbPage, mediaTitle } from "@/lib/tmdb";
import type { MediaItem } from "@/lib/types";

// The grid is keyed by its query so a filter change gets a fresh page and scroll position.
export function useTmdbInfiniteList(path: string) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "end">("loading");
  const focused = useRef(false);
  const nextPage = useRef(1);
  const pending = useRef<AbortController | null>(null);
  const resume = useRef(true);

  const loadMore = useCallback(async () => {
    const page = nextPage.current;
    if (!focused.current || pending.current || !page) return;
    const controller = new AbortController();
    pending.current = controller;
    resume.current = true;
    setStatus("loading");
    try {
      const url = `${path}${path.includes("?") ? "&" : "?"}page=${page}`;
      const data = await getTmdbPage(url, controller.signal, page === 1);
      if (controller.signal.aborted) return;
      // Discard plot text and nested filmographies from pages kept as you scroll.
      const cards = data.results.map((item) => ({
        id: item.id, title: mediaTitle(item), media_type: item.media_type,
        vote_average: item.vote_average, poster_path: item.poster_path,
        backdrop_path: item.backdrop_path, profile_path: item.profile_path,
      }));
      const more = cards.length > 0 && page < Math.min(data.total_pages ?? 500, 500);
      nextPage.current = more ? page + 1 : 0;
      resume.current = false;
      setItems((previous) => previous.concat(cards));
      setStatus(more ? "ready" : "end");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }, [path]);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    if (resume.current) void loadMore();
    return () => {
      focused.current = false;
      pending.current?.abort();
      pending.current = null;
    };
  }, [loadMore]));

  return { items, status, loadMore };
}

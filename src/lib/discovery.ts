import type { TitleType } from "./library";

export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
}

export type Region = { iso_3166_1: string; english_name: string };
export type Availability = { link?: string } & Partial<Record<"flatrate" | "free" | "ads" | "rent" | "buy", Provider[]>>;

const common = [
  { value: "trending", label: "Trending" },
  { value: "popular", label: "Popular" },
  { value: "top_rated", label: "Top rated" },
  { value: "latest", label: "Newest" },
];

export const categories = {
  movie: [...common, { value: "now_playing", label: "In theaters" }, { value: "upcoming", label: "Upcoming" }],
  tv: [...common, { value: "airing_today", label: "Airing today" }, { value: "on_the_air", label: "On the air" }],
};

export function browsePath(type: TitleType, category: string, genre: string, region: string, provider?: number, today = new Date()) {
  const filtered = !!provider || !!genre;
  if (category === "trending" && !filtered) return `trending/${type}/day`;
  if (!filtered && category !== "latest") {
    const regional = type === "movie" && (category === "upcoming" || category === "now_playing");
    return `${type}/${category}?language=en-US` + (regional ? "&region=" + region : "");
  }

  const day = (offset: number) => new Date(today.getTime() + offset * 86400000).toISOString().slice(0, 10);
  const parts = ["language=en-US", "include_adult=false"];
  if (genre) parts.push("with_genres=" + genre);
  if (provider) parts.push("watch_region=" + region, "with_watch_providers=" + provider);

  if (category === "latest") {
    const dateField = type === "movie" ? "primary_release_date" : "first_air_date";
    parts.push(`sort_by=${dateField}.desc`, `${dateField}.lte=${day(0)}`, "vote_count.gte=5");
  } else if (category === "top_rated") {
    parts.push("sort_by=vote_average.desc", "vote_count.gte=200");
  } else {
    parts.push("sort_by=popularity.desc");
    if (category === "now_playing" || category === "upcoming") {
      const upcoming = category === "upcoming";
      parts.push("region=" + region, "with_release_type=2%7C3",
        "release_date.gte=" + day(upcoming ? 1 : -42), "release_date.lte=" + day(upcoming ? 90 : 0));
    } else if (category === "airing_today" || category === "on_the_air") {
      parts.push("air_date.gte=" + day(0), "air_date.lte=" + day(category === "airing_today" ? 0 : 6));
    }
  }
  return `discover/${type}?${parts.join("&")}`;
}

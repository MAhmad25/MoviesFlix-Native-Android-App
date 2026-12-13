import { useState } from "react";
import { Text, View } from "react-native";
import CategoryToggle from "@/components/CategoryToggle";
import MediaGrid from "@/components/MediaGrid";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useTmdbQuery } from "@/hooks/useTmdbQuery";
import { tmdb } from "@/lib/tmdb";
import type { Genre } from "@/lib/types";

async function loadGenres(path: string, signal: AbortSignal) {
  const { data } = await tmdb.get<{ genres: Genre[] }>(path, { signal });
  if (!Array.isArray(data.genres) || !data.genres.length) throw new Error("No genres");
  return data.genres.map(({ id, name }) => ({ label: name, value: String(id) }));
}

export default function MoviesScreen() {
  const [category, setCategory] = useState("trending");
  const { data, loading, error } = useTmdbQuery("genre/movie/list?language=en-US", loadGenres);
  const options = [{ label: "Trending", value: "trending" }, ...(data ?? [])];
  const selected = options.find(({ value }) => value === category);
  const path = category === "trending" ? "trending/movie/day" :
    `discover/movie?language=en-US&include_adult=false&sort_by=popularity.desc&with_genres=${category}`;

  return (
    <MediaGrid
      key={path}
      type="movie"
      path={path}
      header={
        <View style={{ paddingHorizontal: 10, paddingTop: 12, paddingBottom: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontFamily: fonts.heading, fontSize: 23 }}>Movies</Text>
              <Text style={{ marginTop: 2, color: colors.muted, fontFamily: fonts.body, fontSize: 12 }}>
                {category === "trending" ? "Trending today" : `Popular ${selected?.label} movies`}
              </Text>
            </View>
            {loading ? (
              <Text style={{ color: colors.muted, fontFamily: fonts.body, fontSize: 12 }}>Loading genres…</Text>
            ) : (
              <CategoryToggle options={options} value={category} onChange={setCategory} />
            )}
          </View>
          {error && (
            <Text style={{ marginTop: 6, color: colors.muted, fontFamily: fonts.body, fontSize: 12 }}>
              Genres are unavailable right now. Trending movies are still showing.
            </Text>
          )}
        </View>
      }
    />
  );
}

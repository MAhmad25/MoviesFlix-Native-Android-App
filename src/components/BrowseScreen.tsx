import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useLibrary } from "@/hooks/useLibrary";
import { useTmdbQuery } from "@/hooks/useTmdbQuery";
import { browsePath, categories } from "@/lib/discovery";
import type { TitleType } from "@/lib/library";
import { loadGenres } from "@/lib/tmdb";
import CategoryToggle from "./CategoryToggle";
import MediaGrid from "./MediaGrid";
import Platforms from "./Platforms";
import { SoundPressable } from "./SoundPressable";

export default function BrowseScreen({ type }: { type: TitleType }) {
  const { top } = useSafeAreaInsets();
  const region = useLibrary(data => data.region);
  const [selection, setSelection] = useState<{ region: string; id: number }>();
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("");
  const genres = useTmdbQuery(`genre/${type}/list?language=en-US`, loadGenres);
  const provider = selection?.region === region ? selection.id : undefined;
  const filtered = !!(provider || genre);
  // Trending has no filter parameters. Discover defaults to popular for a filtered catalog.
  const category = sort || (filtered ? "popular" : type === "movie" ? "trending" : "airing_today");
  const path = browsePath(type, category, genre, region, provider);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 12, paddingTop: top + 4, paddingBottom: 4, gap: 10 }}>
        <Platforms type={type} region={region} selected={provider} onSelect={id => {
          setSelection(id ? { region, id } : undefined);
          if (sort === "trending") setSort("");
        }} />
        <View style={styles.filters}>
          <CategoryToggle options={categories[type].filter(option => !filtered || option.value !== "trending")}
            value={category} onChange={setSort} />
          {genres.error ? (
            <SoundPressable accessibilityRole="button" style={styles.button} onPress={genres.retry}>
              <Text style={styles.text}>Retry genres</Text>
            </SoundPressable>
          ) : (
            <CategoryToggle label="Genre" options={[{ label: "All genres", value: "all" }, ...(genres.data ?? [])]}
              value={genre || "all"} onChange={value => {
                setGenre(value === "all" ? "" : value);
                if (sort === "trending") setSort("");
              }} />
          )}
          {(filtered || !!sort) && (
            <SoundPressable accessibilityRole="button" accessibilityLabel="Reset filters" style={styles.button}
              onPress={() => { setSelection(undefined); setGenre(""); setSort(""); }}>
              <Text style={styles.text}>Reset</Text>
            </SoundPressable>
          )}
        </View>
      </View>
      <MediaGrid key={path} type={type} path={path} />
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: { minHeight: 44, paddingHorizontal: 4, justifyContent: "center" },
  text: { fontSize: 13, fontFamily: fonts.body, color: colors.accent },
});

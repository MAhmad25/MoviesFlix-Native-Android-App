import { SoundPressable as Pressable } from "@/components/SoundPressable";
import { memo, useEffect, useState } from "react";
import { rememberSearch, saveLibrary, useLibrary, useLibraryStatus } from "@/hooks/useLibrary";
import { History, X } from "@/components/icons";
import { LoadError } from "@/components/LoadError";
import { fonts } from "@/constants/fonts";
import { useTmdbList } from "@/hooks/useTmdbList";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { colors } from "@/constants/theme";
import { mediaTitle, tmdbImage } from "@/lib/tmdb";
import { FlashList } from "@shopify/flash-list";
import { SearchBar } from "@/components/SearchBar";
import { Shimmer, ShimmerGroup } from "@/components/Shimmer";

const RESULT_SKELETON_COUNT = 6;

const SearchResultsSkeleton = memo(function SearchResultsSkeleton() {
  return (
    <View className="mt-4 gap-2">
      <ShimmerGroup duration={1000}>
        {Array.from({ length: RESULT_SKELETON_COUNT }).map((_, i) => (
          <View key={i} className="flex-row items-center gap-3 rounded-lg p-2" style={{ backgroundColor: colors.card }}>
            <Shimmer style={{ width: 46, height: 46, borderRadius: 8 }} />
            <View className="flex-1 gap-1.5">
              <Shimmer style={{ width: "70%", height: 13, borderRadius: 5 }} />
              <Shimmer style={{ width: 40, height: 10, borderRadius: 4 }} />
            </View>
          </View>
        ))}
      </ShimmerGroup>
    </View>
  );
});

function RecentSearches({ onSelect }: { onSelect: (term: string) => void }) {
  const searches = useLibrary(data => data.searches);
  if (!searches.length) return null;
  return (
    <FlashList
      keyboardShouldPersistTaps="handled"
      data={searches}
      keyExtractor={term => term}
      ListHeaderComponent={
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
          <Text style={{ color: colors.text, fontSize: 19, fontFamily: fonts.heading }}>Recent searches</Text>
          <Pressable accessibilityRole="button" onPress={() => saveLibrary({ searches: [] })} style={{ paddingVertical: 14 }}>
            <Text style={{ color: colors.accent, fontFamily: fonts.body }}>Clear all</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Search again for ${item}`} onPress={() => onSelect(item)}
            style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12, minHeight: 50 }}>
            <History size={17} color={colors.muted} />
            <Text numberOfLines={1} style={{ flex: 1, color: colors.text, fontFamily: fonts.body }}>{item}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item} from recent searches`}
            onPress={() => saveLibrary({ searches: searches.filter(term => term !== item) })} style={{ padding: 14 }}>
            <X size={16} color={colors.muted} />
          </Pressable>
        </View>
      )}
    />
  );
}

export default function SearchScreen() {
      const [query, setQuery] = useState("");
      const term = query.trim();
      const ready = useLibraryStatus() === "ready";
      const router = useRouter();
      const path = term ? `search/multi?query=${encodeURIComponent(term)}` : null;
      const { data: results, loading: isSearching, error, retry } = useTmdbList(path, 350);

      useEffect(() => {
            if (!ready || !results.length) return;
            const timer = setTimeout(() => rememberSearch(term), 750);
            return () => clearTimeout(timer);
      }, [term, results.length, ready]);

      const saveSearch = () => { if (results.length) rememberSearch(term); };

      return (
            <View style={{ flex: 1, backgroundColor: colors.background }} className="px-4 pt-14">
                  <SearchBar
                        placeholder="e.g. Breaking Bad"
                        tint={colors.accent}
                        query={query}
                        onSearch={setQuery}
                        onClear={saveSearch}
                        onSubmit={saveSearch}
                  />
                  {!term ? <RecentSearches onSelect={setQuery} /> : error ? <LoadError retry={retry} /> : isSearching ? (
                        <SearchResultsSkeleton />
                  ) : !results.length ? (
                        <Text style={{ color: colors.muted }} className="mt-6 text-center text-sm">No matches found. Try another title or name.</Text>
                  ) : (
                        <FlashList
                              keyboardShouldPersistTaps="handled"
                              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                              data={results}
                              keyExtractor={(item, index) => `${item.id}-${index}`}
                              contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
                              renderItem={({ item }) => {
                                    const src = item.poster_path ? tmdbImage(item.poster_path, "w92") : tmdbImage(item.profile_path || item.backdrop_path, item.profile_path ? "w185" : "w300");
                                    const type = item.media_type || "movie";
                                    return (
                                          <Pressable sound="navigate" accessibilityRole="button" accessibilityLabel={mediaTitle(item)} onPress={() => { saveSearch(); router.push(`/${type}/${item.id}` as any); }} className="flex-row items-center gap-3 rounded-lg p-2" style={{ backgroundColor: colors.card }}>
                                                <Image recyclingKey={src} source={src ?? require("@/assets/images/no-image.jpg")} style={{ width: 46, height: 46, borderRadius: 8 }} contentFit="cover" />
                                                <View className="flex-1">
                                                      <Text numberOfLines={1} style={{ color: colors.text }}>
                                                            {mediaTitle(item)}
                                                      </Text>
                                                      <Text style={{ color: colors.muted }} className="text-xs">
                                                            {type.toUpperCase()}
                                                      </Text>
                                                </View>
                                          </Pressable>
                                    );
                              }}
                        />
                  )}
            </View>
      );
}

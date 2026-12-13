import { SoundPressable as Pressable } from "@/components/SoundPressable";
import { memo, useState } from "react";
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

/** Ports Components/pages/Search.jsx — a native search input + results list (the web app's "gooey" liquid search box has no RN equivalent). */
export default function SearchScreen() {
      const [term, setTerm] = useState("");
      const router = useRouter();
      const path = term ? `search/multi?query=${encodeURIComponent(term)}` : null;
      const { data: results, loading: isSearching, error } = useTmdbList(path, 350);

      return (
            <View style={{ flex: 1, backgroundColor: colors.background }} className="px-4 pt-14">
                  <SearchBar
                        placeholder="e.g. Breaking Bad"
                        tint={colors.accent}
                        onSearch={(text) => setTerm(text.trim())}
                        onClear={() => setTerm("")}
                  />
                  {!!error && (
                        <Text style={{ color: colors.muted }} className="mt-6 text-center text-sm">
                              We couldn’t load results right now. Try again in a moment.
                        </Text>
                  )}
                  {isSearching ? (
                        <SearchResultsSkeleton />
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
                                          <Pressable sound="navigate" onPress={() => router.push(`/${type}/${item.id}` as any)} className="flex-row items-center gap-3 rounded-lg p-2" style={{ backgroundColor: colors.card }}>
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

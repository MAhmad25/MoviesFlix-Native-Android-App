import { useState } from "react";
import { Text, View } from "react-native";
import MediaGrid from "@/components/MediaGrid";
import CategoryToggle from "@/components/CategoryToggle";
import { colors } from "@/constants/theme";

const CATEGORIES = [
  { label: "On the Air", value: "on_the_air" },
  { label: "Popular Today", value: "airing_today" },
  { label: "Popular", value: "popular" },
];

/** Ports Components/pages/TV/TVPage.jsx — the trending TV grid with a category dropdown. */
export default function TvScreen() {
  const [category, setCategory] = useState("airing_today");

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View className="flex-row items-center justify-between px-4 py-4">
        <Text style={{ color: colors.text }} className="text-2xl">
          Trending TV Shows
        </Text>
        <CategoryToggle options={CATEGORIES} value={category} onChange={setCategory} />
      </View>
      <MediaGrid key={category} type="tv" path={`tv/${category}?language=en-US`} />
    </View>
  );
}

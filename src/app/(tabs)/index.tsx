import { useState } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItemInfo } from "@shopify/flash-list";
import HeaderCarousel, { HERO_HEIGHT } from "@/components/HeaderCarousel";
import HomeSection from "@/components/HomeSection";
import TrendingSection from "@/components/TrendingSection";

const sections = [
  { title: "Trending Now", path: "" },
  { title: "Upcoming Movies", path: "movie/upcoming?page=1" },
  { title: "Now Playing TV Series", path: "discover/tv?include_adult=true&include_video=true&language=en-US&page=1&sort_by=popularity.desc" },
  { title: "Top Rated Movies", path: "movie/top_rated" },
  { title: "Animated", path: "search/multi?query=animated" },
];

const renderSection = ({ item, index, extraData }: ListRenderItemInfo<typeof sections[number]>) => (
  <View style={{ marginTop: 24 }}>
    {!item.path ? <TrendingSection /> : index <= extraData ? (
      <HomeSection {...item} />
    ) : <View style={{ height: 280 }} />}
  </View>
);

export default function HomeScreen() {
  const [heroVisible, setHeroVisible] = useState(true);
  const [visibleThrough, setVisibleThrough] = useState(0);
  return (
    <FlashList
      data={sections}
      extraData={visibleThrough}
      viewabilityConfig={{ itemVisiblePercentThreshold: 25, minimumViewTime: 80 }}
      onViewableItemsChanged={({ viewableItems }) => {
        const last = viewableItems.at(-1)?.index;
        if (last != null) setVisibleThrough((current) => Math.max(current, last));
      }}
      keyExtractor={(section) => section.title}
      getItemType={(section) => section.path ? "shelf" : "trending"}
      drawDistance={120}
      overrideProps={{ initialDrawBatchSize: 1 }}
      contentContainerStyle={{ paddingBottom: 24 }}
      ListHeaderComponent={<HeaderCarousel visible={heroVisible} />}
      renderItem={renderSection}
      scrollEventThrottle={200}
      onScroll={({ nativeEvent }) => setHeroVisible(nativeEvent.contentOffset.y < HERO_HEIGHT)}
    />
  );
}

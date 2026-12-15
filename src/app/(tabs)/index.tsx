import { useState } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItemInfo } from "@shopify/flash-list";
import HeaderCarousel, { HERO_HEIGHT } from "@/components/HeaderCarousel";
import HomeSection from "@/components/HomeSection";
import TrendingSection from "@/components/TrendingSection";

const sections = [
  { title: "Trending Now", path: "" },
  { title: "Upcoming Movies", path: "movie/upcoming?page=1" },
  { title: "On the Air", path: "tv/on_the_air?language=en-US&page=1" },
  { title: "Top Rated Movies", path: "movie/top_rated" },
  { title: "Top Rated TV Shows", path: "tv/top_rated?language=en-US&page=1" },
  { title: "In Theaters", path: "movie/now_playing?page=1" },
  { title: "Animated Movies", path: "discover/movie?with_genres=16&include_adult=false&page=1" },
  { title: "Documentaries", path: "discover/movie?with_genres=99&include_adult=false&page=1" },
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

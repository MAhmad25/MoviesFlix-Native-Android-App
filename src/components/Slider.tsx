import { View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import Card from "./Card";
import type { MediaItem } from "@/lib/types";
import { playSound } from "@/lib/interactionSounds";

interface SliderProps {
  data: MediaItem[];
  type?: "movie" | "tv" | "person";
}

export default function Slider({ data, type = "movie" }: SliderProps) {
  return (
    <FlashList
      horizontal
      showsHorizontalScrollIndicator={false}
      onScrollBeginDrag={() => playSound("select")}
      data={data}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      drawDistance={180}
      renderItem={({ item }) => <Card item={item} type={type} />}
    />
  );
}

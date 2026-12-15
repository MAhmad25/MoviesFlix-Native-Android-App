import { memo } from "react";
import { SoundPressable as Pressable } from "@/components/SoundPressable";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { cardImage, mediaTitle, mediaType } from "@/lib/tmdb";
import type { MediaItem } from "@/lib/types";
import { StarIcon } from "./icons/StarIcon";
import { SaveButton } from "./SaveButton";

interface CardProps {
      item: MediaItem;
      type?: "movie" | "tv" | "person";
      /** Fixed width for slider use. Ignored when `fluid` is set. */
      width?: number;
      /** Grid use (e.g. a 2-column FlatList) — fills the available column width instead of a fixed one. */
      fluid?: boolean;
}

/** Ports Components/ui/Card.jsx — used in sliders and the grid pages. */
export default memo(function Card({ item, type = "movie", width = 150, fluid = false }: CardProps) {
      const router = useRouter();
      const src = cardImage(item);
      const resolvedType = mediaType(item, type);

      return (
            <View style={fluid ? { width: "100%" } : { width }} className="shrink-0 overflow-hidden rounded-xl">
              <Pressable sound="navigate" accessibilityRole="button" accessibilityLabel={mediaTitle(item)} onPress={() => router.push(`/${resolvedType}/${item.id}` as any)}>
                  <View style={{ backgroundColor: colors.card }} className="overflow-hidden rounded-xl">
                        <View className="relative h-40 w-full sm:h-56">
                              <Image source={src ?? require("@/assets/images/no-image.jpg")} recyclingKey={src} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                              <LinearGradient colors={["transparent", colors.card]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 28 }} />
                        </View>

                        <View className="gap-1.5 px-3 pb-3 pt-1.5">
                              {item.vote_average !== 0 && (
                                    <View className="flex-row items-center justify-between gap-2">
                                          {!!item.vote_average && (
                                                <View className="flex-row items-center gap-1">
                                                      <StarIcon size={12} />
                                                      <Text style={{ color: colors.text, fontFamily: fonts.body }} className="text-xs font-medium">
                                                            {item.vote_average.toFixed(1)}
                                                      </Text>
                                                </View>
                                          )}
                                          {!!item.media_type && (
                                                <Text style={{ color: colors.rating, borderColor: colors.rating, fontFamily: fonts.body }} className="rounded-full border px-2 py-0.5 text-[10px] font-bold">
                                                      {item.media_type.toUpperCase()}
                                                </Text>
                                          )}
                                    </View>
                              )}
                              <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fonts.body }} className="text-sm tracking-tight">
                                    {mediaTitle(item)}
                              </Text>
                        </View>
                  </View>
              </Pressable>
              {resolvedType !== "person" && (
                <View style={{ position: "absolute", top: 6, right: 6 }}>
                  <SaveButton item={item} type={resolvedType} shelf="watchLater" />
                </View>
              )}
            </View>
      );
});

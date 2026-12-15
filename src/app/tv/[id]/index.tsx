import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";
import DetailList, { DetailPlaceholder } from "@/components/DetailList";
import { MediaActionButton } from "@/components/MediaActionButton";
import { SaveActions } from "@/components/SaveButton";
import WhereToWatch from "@/components/WhereToWatch";
import { StarIcon } from "@/components/icons/StarIcon";
import { FlashList } from "@shopify/flash-list";
import SeasonCard from "@/components/SeasonCard";
import SeasonModal from "@/components/SeasonModal";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useMediaDetails } from "@/hooks/useDetails";
import { tmdbImage } from "@/lib/tmdb";
import type { SeasonItem } from "@/lib/types";

/** Ports Components/pages/TV/TvDetails.jsx. */
export default function TvDetailsScreen() {
      const { id } = useLocalSearchParams<{ id: string }>();
      const router = useRouter();
      const { data, error, retry } = useMediaDetails("tv", id);
      const [selectedSeason, setSelectedSeason] = useState<SeasonItem | null>(null);

      if (!data) return <DetailPlaceholder error={error} retry={retry} />;

      const { detail, trailer } = data;
      const backdrop = tmdbImage(detail.backdrop_path || detail.poster_path, "w780");
      const firstSeason = detail.seasons?.find((season) => season.season_number > 0 && season.episode_count > 0);

      return (
            <DetailList data={data} type="tv">
                  <SeasonModal season={selectedSeason} tvId={id} onClose={() => setSelectedSeason(null)} />
                  <View className="h-96 w-full">
                        <Image source={backdrop ?? require("@/assets/images/no-image.jpg")} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                        <LinearGradient colors={["transparent", colors.background]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "60%" }} />
                  </View>
                  <View className="gap-3 px-4 pt-2">
                        <Text style={{ color: colors.text, fontFamily: fonts.heading }} className="text-3xl font-semibold">
                              {detail.name || detail.original_name}
                        </Text>
                        {!!(detail.tagline || detail.status) && (
                              <Text style={{ color: colors.muted, fontFamily: fonts.body }} className="text-base">
                                    {detail.tagline || detail.status}
                              </Text>
                        )}
                        <View className="flex-row flex-wrap gap-2">
                              <Text style={{ color: colors.muted, backgroundColor: "rgba(254,254,254,0.1)", fontFamily: fonts.body }} className="rounded-full px-3 py-1 text-xs">
                                    Total Seasons: {detail.number_of_seasons}
                              </Text>
                              {detail.genres?.map((genre) => (
                                    <Text key={genre.id} style={{ color: colors.muted, backgroundColor: "rgba(254,254,254,0.1)", fontFamily: fonts.body }} className="rounded-full px-3 py-1 text-xs">
                                          {genre.name}
                                    </Text>
                              ))}
                        </View>
                        <View className="flex-row items-center justify-between">
                              <View className="flex-row items-center gap-1.5">
                                    <StarIcon size={16} />
                                    <Text style={{ color: colors.text, fontFamily: fonts.body }} className="text-lg font-medium">
                                          {detail.vote_average?.toFixed(1)}/10{" "}
                                          <Text style={{ color: colors.muted, fontFamily: fonts.body }} className="text-xs">
                                                {detail.vote_count} votes
                                          </Text>
                                    </Text>
                              </View>
                        </View>
                        <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                              <MediaActionButton action="watch" sound="open" disabled={!firstSeason} onPress={() => setSelectedSeason(firstSeason ?? null)} />
                              <MediaActionButton action="trailer" sound="navigate" onPress={() => router.push({ pathname: "/tv/[id]/trailer", params: { id, video: trailer?.key } })} />
                              <MediaActionButton action="download" sound="open" disabled={!firstSeason} onPress={() => setSelectedSeason(firstSeason ?? null)} />
                        </View>

                        <SaveActions item={detail} type="tv" />
                        <WhereToWatch type="tv" id={detail.id} />
                        <View className="mt-3 gap-1 border-t py-3" style={{ borderColor: colors.muted }}>
                              <Text style={{ color: colors.text, fontFamily: fonts.heading }} className="text-2xl font-semibold">
                                    Storyline
                              </Text>
                              <Text style={{ color: colors.muted, fontFamily: fonts.body }}>{detail.overview || "No storyline available"}</Text>
                        </View>

                        {!!detail.seasons?.length && (
                              <View className="mt-2 gap-2">
                                    <Text style={{ color: colors.text, fontFamily: fonts.heading }} className="text-center text-xl font-bold">
                                          Watch TV Season
                                    </Text>
                                    <FlashList
                                          horizontal
                                          data={detail.seasons}
                                          showsHorizontalScrollIndicator={false}
                                          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                                          keyExtractor={(season) => String(season.id)}
                                          renderItem={({ item }) => <SeasonCard season={item} onPress={() => setSelectedSeason(item)} />}
                                    />
                              </View>
                        )}
                  </View>
            </DetailList>
      );
}

import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";
import DetailList, { DetailPlaceholder } from "@/components/DetailList";
import { MediaActionButton } from "@/components/MediaActionButton";
import { SaveActions } from "@/components/SaveButton";
import WhereToWatch from "@/components/WhereToWatch";
import { StarIcon } from "@/components/icons/StarIcon";

import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useMediaDetails } from "@/hooks/useDetails";
import { tmdbImage } from "@/lib/tmdb";
import { openDownloadPage } from "@/lib/downloads";

/** Ports Components/pages/Movie/MovieDetails.jsx. */
export default function MovieDetailsScreen() {
      const { id } = useLocalSearchParams<{ id: string }>();
      const router = useRouter();
      const { data, error, retry } = useMediaDetails("movie", id);

      if (!data) return <DetailPlaceholder error={error} retry={retry} />;

      const { detail, trailer } = data;
      const backdrop = tmdbImage(detail.backdrop_path || detail.poster_path, "w780");

      return (
            <DetailList data={data} type="movie">
                  <View className="h-96 w-full">
                        <Image source={backdrop ?? require("@/assets/images/no-image.jpg")} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                        <LinearGradient colors={["transparent", colors.background]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "60%" }} />
                  </View>
                  <View className="gap-3 px-4 pt-2">
                        <Text style={{ color: colors.text, fontFamily: fonts.heading }} className="text-3xl font-semibold">
                              {detail.title || detail.original_title}
                        </Text>
                        {!!(detail.tagline || detail.status) && (
                              <Text style={{ color: colors.muted, fontFamily: fonts.body }} className="text-base">
                                    {detail.tagline || detail.status}
                              </Text>
                        )}
                        <View className="flex-row flex-wrap gap-2">
                              {!!detail.runtime && (
                                    <Text style={{ color: colors.muted, backgroundColor: "rgba(254,254,254,0.1)", fontFamily: fonts.body }} className="rounded-full px-3 py-1 text-xs">
                                          {Math.floor(detail.runtime / 60)}h {detail.runtime % 60}min
                                    </Text>
                              )}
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
                              <MediaActionButton action="watch" sound="navigate" onPress={() => router.push(`/movie/${id}/watch` as any)} />
                              <MediaActionButton action="trailer" sound="navigate" onPress={() => router.push({ pathname: "/movie/[id]/trailer", params: { id, video: trailer?.key } })} />
                              <MediaActionButton action="download" sound="navigate" onPress={() => { void openDownloadPage({ type: "movie", id }); }} />
                        </View>

                        <SaveActions item={detail} type="movie" />
                        <WhereToWatch type="movie" id={detail.id} />
                        <View className="mt-3 gap-1 border-t py-3" style={{ borderColor: colors.muted }}>
                              <Text style={{ color: colors.text, fontFamily: fonts.heading }} className="text-2xl font-semibold">
                                    Storyline
                              </Text>
                              <Text style={{ color: colors.muted, fontFamily: fonts.body }}>{detail.overview || "No storyline available"}</Text>
                        </View>
                  </View>
            </DetailList>
      );
}

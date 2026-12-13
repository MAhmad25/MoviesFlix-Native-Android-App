import { type ReactNode } from "react";
import { Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { X } from "@/components/icons";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import type { MediaDetails } from "@/lib/types";
import Card from "./Card";
import CastChip from "./CastChip";
import Review from "./Review";
import { LoadError } from "./LoadError";
import { SoundPressable } from "./SoundPressable";
import { DetailLoader } from "./loaders/DetailLoader";
import { PeopleDetailLoader } from "./loaders/PeopleDetailLoader";

export function DetailClose() {
  const router = useRouter();
  return (
    <SoundPressable
      sound="navigate"
      soundDirection="back"
      accessibilityRole="button"
      accessibilityLabel="Close details"
      onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
      className="absolute right-5 top-14 z-10 rounded-full bg-white/30 p-2"
      hitSlop={8}
    >
      <X size={18} color={colors.text} />
    </SoundPressable>
  );
}

export function DetailPlaceholder({ error, retry, person }: { error: boolean; retry: () => void; person?: boolean }) {
  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      {error ? <LoadError retry={retry} /> : person ? <PeopleDetailLoader /> : <DetailLoader />}
      <DetailClose />
    </View>
  );
}

const title = { color: colors.text, fontFamily: fonts.heading, fontSize: 20, fontWeight: "700" } as const;
const separator = () => <View style={{ width: 12 }} />;

export default function DetailList({ data, type, children }: {
  data: MediaDetails;
  type: "movie" | "tv";
  children: ReactNode;
}) {
  const { cast, reviews, recommended } = data;
  return (
    <FlashList
      data={recommended}
      numColumns={2}
      contentContainerStyle={{ paddingBottom: 24 }}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <View>
          {children}
          <DetailClose />
          <View className="gap-3 px-4 pb-3">
            {cast.length > 0 && (
              <View className="mt-2 gap-2">
                <Text style={title}>Cast</Text>
                <FlashList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={cast}
                  ItemSeparatorComponent={separator}
                  keyExtractor={(member, index) => `${member.id}-${index}`}
                  renderItem={({ item }) => <CastChip member={item} />}
                />
              </View>
            )}
            {reviews.length > 0 && (
              <View className="mt-2 gap-2 border-t pt-3" style={{ borderColor: colors.muted }}>
                <Text style={title}>Reviews ({reviews.length})</Text>
                <FlashList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={reviews.slice(0, 8)}
                  ItemSeparatorComponent={separator}
                  keyExtractor={(review) => review.id}
                  renderItem={({ item }) => <Review review={item} />}
                />
              </View>
            )}
            {recommended.length > 0 && (
              <Text style={title}>{type === "movie" ? "Similar Movies" : "Similar TV Series"}</Text>
            )}
          </View>
        </View>
      }
      renderItem={({ item, index }) => (
        <View style={{ marginBottom: 12, marginLeft: index % 2 ? 6 : 16, marginRight: index % 2 ? 16 : 6 }}>
          <Card item={item} type={type} fluid />
        </View>
      )}
    />
  );
}

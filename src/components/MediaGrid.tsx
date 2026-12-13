import { useCallback, type ReactElement } from "react";
import { Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { colors } from "@/constants/theme";
import { useTmdbInfiniteList } from "@/hooks/useTmdbInfiniteList";
import type { MediaItem } from "@/lib/types";
import Card from "./Card";
import { LoadError } from "./LoadError";
import { CastLoader } from "./loaders/CastLoader";
import { PageLoader } from "./loaders/PageLoader";

type Props = {
  type: "movie" | "tv" | "person";
  path: string;
  header?: ReactElement;
};

const cardKey = (item: MediaItem, index: number) => `${item.id}-${index}`;

export default function MediaGrid({ type, path, header }: Props) {
  const { items, status, loadMore } = useTmdbInfiniteList(path);
  const renderCard = useCallback(({ item }: { item: MediaItem }) => (
    <View style={{ marginHorizontal: 6, marginBottom: 12 }}>
      <Card item={item} type={type} fluid />
    </View>
  ), [type]);

  return (
    <FlashList
      data={items}
      numColumns={2}
      contentContainerStyle={{ paddingHorizontal: 2, paddingTop: 8, paddingBottom: 24 }}
      keyExtractor={cardKey}
      renderItem={renderCard}
      onEndReachedThreshold={0.5}
      onEndReached={status === "ready" ? loadMore : undefined}
      ListHeaderComponent={header}
      ListEmptyComponent={status === "loading" ? <PageLoader /> : status === "end" ? (
        <Text style={{ color: colors.muted, padding: 24, textAlign: "center" }}>No results found.</Text>
      ) : null}
      ListFooterComponent={status === "error" ? <LoadError retry={loadMore} /> :
        status === "loading" && items.length ? <CastLoader variant="footer" /> : null}
    />
  );
}

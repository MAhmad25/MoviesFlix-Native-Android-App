import { useState } from "react";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SaveButton, shelves } from "@/components/SaveButton";
import { SoundPressable } from "@/components/SoundPressable";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useLibrary, useLibraryStatus } from "@/hooks/useLibrary";
import type { Shelf } from "@/lib/library";
import { tmdbImage } from "@/lib/tmdb";

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [shelf, setShelf] = useState<Shelf>("watchLater");
  const lists = useLibrary(data => data);
  const status = useLibraryStatus();
  const active = shelves.find(entry => entry.key === shelf)!;

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 16, paddingHorizontal: 14 }}>
      <Text style={styles.heading}>My Library</Text>
      <View style={styles.tabs} accessibilityRole="tablist">
        {shelves.map(({ key, label, Icon }) => {
          const selected = key === shelf;
          const color = selected ? colors.card : colors.muted;
          return (
            <SoundPressable key={key} sound="select" accessibilityRole="tab" accessibilityState={{ selected }}
              onPress={() => setShelf(key)} style={[styles.tab, selected && { backgroundColor: colors.accent }]}>
              <Icon size={17} color={color} />
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.text, { color, flexShrink: 1 }]}>{label} · {lists[key].length}</Text>
            </SoundPressable>
          );
        })}
      </View>
      {status === "loading" ? <ActivityIndicator color={colors.accent} /> : status !== "readError" && (
        <FlashList
          key={shelf}
          data={lists[shelf]}
          keyExtractor={item => item.media_type + item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <active.Icon size={32} color={colors.accent} />
              <Text style={[styles.text, { fontSize: 17 }]}>No titles in {active.label} yet</Text>
              <Text style={[styles.sub, { textAlign: "center" }]}>
                {shelf === "watchLater" ? "Tap the bookmark on a movie or TV show to save it here." : "Open a movie or TV show and tap the heart to keep it here."}
              </Text>
              <SoundPressable accessibilityRole="button" onPress={() => router.navigate("/movies")} style={styles.browse}>
                <Text style={[styles.text, { color: colors.card }]}>Browse movies</Text>
              </SoundPressable>
            </View>
          }
          renderItem={({ item }) => {
            const src = tmdbImage(item.poster_path, "w185") ?? tmdbImage(item.backdrop_path, "w300");
            return (
              <View style={styles.row}>
                <SoundPressable accessibilityRole="button" accessibilityLabel={item.title} sound="navigate"
                  onPress={() => router.push(`/${item.media_type}/${item.id}` as any)} style={styles.title}>
                  <Image source={src ?? require("@/assets/images/no-image.jpg")} recyclingKey={src} style={styles.cover} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text numberOfLines={2} style={styles.text}>{item.title}</Text>
                    <Text style={styles.sub}>{item.media_type === "tv" ? "TV Show" : "Movie"}{item.vote_average ? "  ·  ★ " + item.vote_average.toFixed(1) : ""}</Text>
                  </View>
                </SoundPressable>
                {shelves.map(({ key }) => <SaveButton key={key} item={item} type={item.media_type} shelf={key} />)}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: fonts.heading, fontSize: 26, color: colors.text },
  tabs: { flexDirection: "row", backgroundColor: colors.card, padding: 4, borderRadius: 16, marginVertical: 16 },
  tab: { flexDirection: "row", flex: 1, borderRadius: 12, justifyContent: "center", alignItems: "center", gap: 6, minHeight: 44 },
  text: { fontFamily: fonts.body, color: colors.text, fontSize: 14 },
  sub: { fontFamily: fonts.body, color: colors.muted, fontSize: 12, lineHeight: 18 },
  empty: { padding: 32, paddingTop: 64, alignItems: "center", gap: 12 },
  browse: { marginTop: 4, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: colors.accent, borderRadius: 14 },
  row: { flexDirection: "row", alignItems: "center", padding: 9, paddingRight: 5, backgroundColor: colors.card, borderRadius: 14, marginBottom: 10 },
  title: { flex: 1, flexDirection: "row", gap: 12, alignItems: "center" },
  cover: { width: 56, height: 80, borderRadius: 8 },
});

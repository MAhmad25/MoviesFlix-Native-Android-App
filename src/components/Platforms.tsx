import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, TextInput, View } from "react-native";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { Image } from "expo-image";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { saveLibrary } from "@/hooks/useLibrary";
import { useTmdbQuery } from "@/hooks/useTmdbQuery";
import { loadProviders, loadRegions, tmdbImage } from "@/lib/tmdb";
import type { Provider } from "@/lib/discovery";
import type { TitleType } from "@/lib/library";
import { ChevronRight, LayoutGrid, X } from "./icons";
import { LoadError } from "./LoadError";
import { SoundPressable } from "./SoundPressable";

const FEATURED_COUNT = 10;
const ALL_WIDTH = 48;

export function ProviderLogo({ provider, size = 40 }: { provider: Provider; size?: number }) {
  const src = tmdbImage(provider.logo_path, "w92");
  return src ? (
    <Image recyclingKey={src} source={src} contentFit="contain" style={{ width: size, height: size, borderRadius: 10 }} />
  ) : <Text style={styles.text}>{provider.provider_name.slice(0, 2)}</Text>;
}

type Props = {
  type: TitleType;
  region: string;
  selected?: number;
  onSelect: (id?: number) => void;
};

export default function Platforms({ type, region, selected, onSelect }: Props) {
  const [picker, setPicker] = useState<"Country" | "Platform" | null>(null);
  const providers = useTmdbQuery(`watch/providers/${type}?watch_region=${region}`, loadProviders);
  const countries = useTmdbQuery(picker === "Country" ? "watch/providers/regions" : null, loadRegions);
  const [term, setTerm] = useState("");
  const [width, setWidth] = useState(0);
  const available = width - ALL_WIDTH;
  const tileWidth = available > 0 ? available / Math.max(1, Math.min(FEATURED_COUNT, Math.floor(available / 60))) : 68;
  const rail = useRef<FlashListRef<Provider>>(null);
  useEffect(() => {
    if (!selected) rail.current?.scrollToOffset({ offset: 0, animated: false });
  }, [selected]);
  const all = providers.data ?? [];
  const featured = all.slice(0, FEATURED_COUNT);
  const active = all.find(p => p.provider_id === selected);
  if (active && !featured.includes(active)) featured.unshift(active);

  const options = picker === "Country"
    ? countries.data?.map(country => ({ id: country.iso_3166_1, name: country.english_name, provider: null }))
    : picker === "Platform" ? all.map(p => ({ id: String(p.provider_id), name: p.provider_name, provider: p })) : [];
  const search = term.trim().toLowerCase();
  const close = () => { setPicker(null); setTerm(""); };

  return (
    <View style={{ gap: 8 }} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <View style={styles.top}>
        <Text style={styles.heading}>{type === "movie" ? "Movies" : "TV Shows"}</Text>
        <SoundPressable accessibilityRole="button" accessibilityLabel={`Streaming country: ${region}`}
          onPress={() => setPicker("Country")} style={styles.country}>
          <Text style={styles.credit}>Via JustWatch</Text>
          <Text style={styles.link}>{region}</Text>
          <ChevronRight size={15} color={colors.accent} />
        </SoundPressable>
      </View>
      {providers.loading ? <ActivityIndicator style={styles.rail} color={colors.accent} /> : providers.error ? (
        <SoundPressable accessibilityRole="button" onPress={providers.retry} style={styles.rail}>
          <Text style={styles.link}>Couldn’t load platforms. Tap to retry.</Text>
        </SoundPressable>
      ) : !featured.length ? <Text style={styles.text}>No platforms listed for {region}.</Text> : (
        <View style={[styles.rail, { paddingRight: ALL_WIDTH }]}>
          <FlashList
            ref={rail}
            horizontal
            maintainVisibleContentPosition={{ disabled: true }}
            showsHorizontalScrollIndicator={false}
            data={featured}
            extraData={selected}
            keyExtractor={p => String(p.provider_id)}
            renderItem={({ item }) => {
              const chosen = item.provider_id === selected;
              return (
                <SoundPressable sound="select" accessibilityRole="button" accessibilityLabel={item.provider_name}
                  accessibilityState={{ selected: chosen }} style={[styles.tile, { width: tileWidth }]}
                  onPress={() => onSelect(chosen ? undefined : item.provider_id)}>
                  <View style={[styles.frame, chosen && { borderColor: colors.accent }]}><ProviderLogo provider={item} /></View>
                  <Text numberOfLines={1} style={[styles.small, { maxWidth: tileWidth - 2 }, chosen && { color: colors.accent }]}>
                    {item.provider_name.replace("Amazon Prime Video", "Prime Video").replace("Disney Plus", "Disney+")}
                  </Text>
                </SoundPressable>
              );
            }}
          />
          <SoundPressable accessibilityRole="button" accessibilityLabel="All platforms" onPress={() => setPicker("Platform")}
            style={[styles.tile, { width: ALL_WIDTH, position: "absolute", right: 0, top: 0 }]}>
            <View style={styles.more}><LayoutGrid color={colors.accent} size={20} /></View>
            <Text style={styles.small}>All</Text>
          </SoundPressable>
        </View>
      )}
      {picker && (
        <Modal transparent animationType="fade" onRequestClose={close} visible>
          <View style={styles.overlay}>
            <SoundPressable accessibilityLabel="Dismiss" onPress={close} style={StyleSheet.absoluteFill} />
            <View style={styles.panel} accessibilityViewIsModal>
              <View style={styles.top}>
                <Text style={styles.heading}>{picker}</Text>
                <SoundPressable accessibilityRole="button" accessibilityLabel="Close picker" style={{ padding: 12 }} onPress={close}>
                  <X size={20} color={colors.text} />
                </SoundPressable>
              </View>
              <TextInput value={term} onChangeText={setTerm} style={styles.input} autoCorrect={false}
                placeholder={picker === "Country" ? "Search countries" : "Search platforms"} placeholderTextColor={colors.muted} />
              {countries.error ? <LoadError retry={countries.retry} /> : countries.loading ? <ActivityIndicator color={colors.accent} /> : (
                <FlashList
                  keyboardShouldPersistTaps="handled"
                  data={options?.filter(o => (o.name + " " + o.id).toLowerCase().includes(search))}
                  keyExtractor={o => o.id}
                  ListEmptyComponent={<Text style={styles.text}>No matches found.</Text>}
                  renderItem={({ item }) => {
                    const chosen = item.provider ? item.provider.provider_id === selected : item.id === region;
                    return (
                      <SoundPressable accessibilityRole="button" accessibilityState={{ selected: chosen }} style={styles.row} onPress={() => {
                        if (item.provider) {
                          onSelect(chosen ? undefined : item.provider.provider_id);
                          const index = all.indexOf(item.provider);
                          rail.current?.scrollToOffset({ offset: index < FEATURED_COUNT ? index * tileWidth : 0, animated: false });
                        } else if (!chosen) {
                          onSelect(undefined);
                          saveLibrary({ region: item.id });
                        }
                        close();
                      }}>
                        {item.provider ? <ProviderLogo provider={item.provider} size={32} /> : <Text style={styles.credit}>{item.id}</Text>}
                        <Text style={[styles.text, chosen && { color: colors.accent }]}>{item.name}</Text>
                      </SoundPressable>
                    );
                  }}
                />
              )}
              <Text style={styles.credit}>Availability data by JustWatch via TMDB</Text>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heading: { color: colors.text, fontFamily: fonts.heading, fontSize: 24 },
  text: { color: colors.text, fontFamily: fonts.body, fontSize: 15, flexShrink: 1 },
  link: { color: colors.accent, fontSize: 14, fontFamily: fonts.body },
  country: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 },
  credit: { color: colors.muted, fontFamily: fonts.body, fontSize: 11 },
  rail: { height: 70, justifyContent: "center" },
  tile: { alignItems: "center", gap: 5 },
  frame: { padding: 2, borderWidth: 2, borderRadius: 14, borderColor: "transparent" },
  more: { width: 48, height: 48, backgroundColor: colors.backgroundLight, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  small: { color: colors.muted, fontFamily: fonts.body, fontSize: 11 },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.62)" },
  panel: { width: "91%", maxWidth: 460, height: "75%", padding: 18, gap: 12, borderRadius: 22, backgroundColor: colors.card },
  input: { color: colors.text, backgroundColor: colors.backgroundLight, fontSize: 15, padding: 12, borderRadius: 12, minHeight: 46 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52 },
});

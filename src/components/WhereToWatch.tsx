import { useState } from "react";
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useLibrary } from "@/hooks/useLibrary";
import { useTmdbQuery } from "@/hooks/useTmdbQuery";
import type { TitleType } from "@/lib/library";
import { loadAvailability } from "@/lib/tmdb";
import { ChevronRight } from "./icons";
import { LoadError } from "./LoadError";
import { ProviderLogo } from "./Platforms";
import { SoundPressable } from "./SoundPressable";

const offers = [
  ["flatrate", "Subscription"], ["free", "Free"], ["ads", "With ads"], ["rent", "Rent"], ["buy", "Buy"],
] as const;

export default function WhereToWatch({ type, id }: { type: TitleType; id: number }) {
  const [expanded, setExpanded] = useState(false);
  const region = useLibrary(data => data.region);
  return (
    <View>
      <SoundPressable accessibilityRole="button" accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)} style={styles.toggle}>
        <Text style={styles.heading}>Where to watch · {region}</Text>
        <ChevronRight color={colors.accent} size={18} style={{ transform: [{ rotate: expanded ? "90deg" : "0deg" }] }} />
      </SoundPressable>
      {expanded && <AvailabilityList path={`${type}/${id}/watch/providers`} region={region} />}
    </View>
  );
}

function AvailabilityList({ path, region }: { path: string; region: string }) {
  const { data, loading, error, retry } = useTmdbQuery(path, loadAvailability);
  if (loading) return <ActivityIndicator color={colors.accent} />;
  if (error) return <LoadError retry={retry} />;
  const entry = data?.[region];
  const groups = offers.filter(([key]) => entry?.[key]?.length);
  const link = entry?.link;

  return (
    <View style={{ gap: 10 }}>
      {groups.length === 0 && <Text style={styles.text}>No offers listed for {region}. Change country in Movies or TV Shows.</Text>}
      {groups.map(([key, label]) => (
        <View key={key} style={{ gap: 8 }}>
          <Text style={styles.text}>{label}</Text>
          <View style={styles.logos}>
            {entry?.[key]?.map(provider => (
              <View key={provider.provider_id} style={styles.offer} accessible accessibilityLabel={provider.provider_name}>
                <ProviderLogo provider={provider} size={34} />
                <Text style={styles.name} numberOfLines={2}>{provider.provider_name}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <Text style={styles.text}>Availability by JustWatch</Text>
      {link && /^https:\/\/(www\.)?themoviedb\.org\//i.test(link) && (
        <SoundPressable accessibilityRole="link" style={{ minHeight: 44, justifyContent: "center" }}
          onPress={() => Linking.openURL(link).catch(() => Alert.alert("Couldn’t open TMDB"))}>
          <Text style={styles.heading}>See offers on TMDB</Text>
        </SoundPressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heading: { color: colors.accent, fontSize: 15, fontFamily: fonts.body },
  text: { color: colors.muted, fontSize: 13, fontFamily: fonts.body },
  logos: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  offer: { alignItems: "center", width: 74, gap: 5 },
  name: { color: colors.text, fontFamily: fonts.body, fontSize: 11, textAlign: "center" },
});

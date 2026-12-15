import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Film, Home, Library, Search, Tv, Users } from "@/components/icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { playSound } from "@/lib/interactionSounds";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/movies", label: "Movies", Icon: Film },
  { href: "/search", label: "Search", Icon: Search },
  { href: "/people", label: "Celebrity", Icon: Users },
  { href: "/tv", label: "TV Shows", Icon: Tv },
  { href: "/library", label: "Library", Icon: Library },
] as const;

export default function NavBar({ pathname }: { pathname: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const segment = pathname.split("/")[1];
  const activeRoute = segment === "movie" ? "/movies" : segment === "person" ? "/people" : `/${segment}`;

  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8), paddingLeft: insets.left, paddingRight: insets.right }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const selected = href === activeRoute;
          const color = selected ? colors.card : colors.muted;
          return (
            <Pressable
              key={href}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              style={styles.tab}
              onPress={() => {
                if (pathname === href) return;
                if (pathname.includes("/", 1)) router.dismissTo(href);
                else router.navigate(href);
                playSound("tap");
              }}
            >
              <View style={[styles.tabContent, selected && styles.activeTab]}>
                <Icon size={20} color={color} />
                <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.label, { color }]}>{label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.backgroundLight },
  bar: { flexDirection: "row", height: 66, alignItems: "center", justifyContent: "space-around", paddingHorizontal: 6 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 58, paddingHorizontal: 0, borderRadius: 10, overflow: "hidden" },
  tabContent: { width: "96%", maxWidth: 70, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 3, borderRadius: 10, overflow: "hidden", paddingHorizontal: 2, paddingVertical: 4 },
  activeTab: { backgroundColor: colors.accent, borderRadius: 10 },
  label: { fontFamily: fonts.body, fontSize: 10, includeFontPadding: false },
});

import { Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { restoreLibrary, saveLibrary, toggleSaved, useLibrary, useLibraryStatus } from "@/hooks/useLibrary";
import { containsTitle, type Shelf, type TitleType } from "@/lib/library";
import { mediaTitle } from "@/lib/tmdb";
import type { MediaItem } from "@/lib/types";
import { Bookmark, Heart } from "./icons";
import { SoundPressable } from "./SoundPressable";

export const shelves = [
  { key: "watchLater", label: "Watch Later", Icon: Bookmark },
  { key: "favorites", label: "Favorites", Icon: Heart },
] as const;

type Props = { item: MediaItem; type: TitleType };

export function SaveButton({ item, type, shelf, labeled }: Props & { shelf: Shelf; labeled?: boolean }) {
  const saved = useLibrary(data => containsTitle(data[shelf], type, item.id));
  const status = useLibraryStatus();
  const disabled = status === "loading" || status === "readError";
  const { label, Icon } = shelf === "watchLater" ? shelves[0] : shelves[1];
  const color = saved ? colors.accent : colors.text;
  return (
    <SoundPressable
      sound="toggle"
      onPress={() => toggleSaved(shelf, item, type)}
      accessibilityRole="button"
      accessibilityLabel={`${saved ? "Remove" : "Add"} ${mediaTitle(item)} ${saved ? "from" : "to"} ${label}`}
      accessibilityState={{ selected: saved, disabled }}
      disabled={disabled}
      style={{
        flex: labeled ? 1 : undefined, minWidth: 44, minHeight: 44, borderRadius: labeled ? 14 : 22,
        backgroundColor: labeled ? colors.backgroundLight : "rgba(15,0,0,0.75)",
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
      }}
    >
      <Icon size={19} color={color} fill={saved ? color : "none"} />
      {labeled && <Text style={{ fontFamily: fonts.body, fontSize: 13, color }}>{label}</Text>}
    </SoundPressable>
  );
}

export function SaveActions(props: Props) {
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {shelves.map(({ key }) => <SaveButton key={key} {...props} shelf={key} labeled />)}
    </View>
  );
}

export function LibraryNotice() {
  const status = useLibraryStatus();
  if (status !== "readError" && status !== "writeError") return null;
  return (
    <SoundPressable accessibilityRole="button" onPress={() => status === "readError" ? restoreLibrary() : saveLibrary({})}
      style={{ backgroundColor: colors.backgroundLight, padding: 14 }}>
      <Text style={{ color: colors.text, textAlign: "center" }}>
        {status === "readError" ? "Couldn’t open your library." : "Your changes haven’t been saved."} Tap to retry.
      </Text>
    </SoundPressable>
  );
}

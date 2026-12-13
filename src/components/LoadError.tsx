import { Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { SoundPressable } from "./SoundPressable";

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <View style={{ alignItems: "center", padding: 24, gap: 8 }}>
      <Text accessibilityRole="alert" style={{ color: colors.muted, fontFamily: fonts.body }}>
        Couldn’t load this content.
      </Text>
      <SoundPressable accessibilityRole="button" onPress={retry} style={{ padding: 14 }}>
        <Text style={{ color: colors.accent, fontFamily: fonts.body }}>Try again</Text>
      </SoundPressable>
    </View>
  );
}

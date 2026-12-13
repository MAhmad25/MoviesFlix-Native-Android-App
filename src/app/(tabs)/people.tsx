import { Text, View } from "react-native";
import MediaGrid from "@/components/MediaGrid";
import { colors } from "@/constants/theme";

export default function PeopleScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Text style={{ color: colors.text }} className="px-4 py-4 text-2xl">
        Trending Celebrities
      </Text>
      <MediaGrid type="person" path="trending/person/day" />
    </View>
  );
}

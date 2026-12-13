import { ActivityIndicator, Text, View, useWindowDimensions } from "react-native";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { X } from "@/components/icons";
import YoutubePlayer from "./YoutubePlayer";
import { colors } from "@/constants/theme";
import { fonts } from "@/constants/fonts";
import { useTrailer } from "@/hooks/useDetails";
import { LoadError } from "./LoadError";
import { SoundPressable } from "./SoundPressable";

export default function TrailerScreen({ type }: { type: "movie" | "tv" }) {
  const { id, video } = useLocalSearchParams<{ id: string; video?: string }>();
  const router = useRouter();
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const { data: key, loading, error, retry } = useTrailer(type, id, video);

  return (
    <View style={{ flex: 1, backgroundColor: "black", alignItems: "center", justifyContent: "center" }}>
      {loading ? <ActivityIndicator color={colors.accent} /> : error ? <LoadError retry={retry} /> : key ? (
        focused && <YoutubePlayer
          width={width}
          height={Math.min(width * 9 / 16, height)}
          videoId={key}
          play
          initialPlayerParams={{ controls: false, modestbranding: false, rel: false }}
        />
      ) : (
        <Text style={{ color: colors.text, fontFamily: fonts.body }}>Trailer not found.</Text>
      )}
      <SoundPressable
        sound="navigate"
        soundDirection="back"
        accessibilityRole="button"
        accessibilityLabel="Close trailer"
        onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
        style={{ position: "absolute", right: 16, top: 20, zIndex: 10, borderRadius: 22, backgroundColor: "rgba(0,0,0,0.65)", padding: 12 }}
      >
        <X size={20} color={colors.text} />
      </SoundPressable>
    </View>
  );
}

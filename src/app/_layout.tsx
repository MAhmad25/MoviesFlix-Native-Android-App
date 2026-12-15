import "../../global.css";

import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { HeroUINativeProvider } from "heroui-native/provider";

import NavBar from "@/components/NavBar";
import { LibraryNotice } from "@/components/SaveButton";
import AppUpdateManager from "@/components/AppUpdateManager";
import { colors } from "@/constants/theme";
import { SoundProvider } from "@/components/SoundProvider";

SplashScreen.preventAutoHideAsync();

const heroUIConfig = {
  toast: false,
  devInfo: { stylingPrinciples: false },
} as const;

function AppControls() {
  const pathname = usePathname();
  const fullscreen = /\/(trailer|watch|download)(\/|$)/.test(pathname);
  return (
    <>
      {!fullscreen && <><LibraryNotice /><NavBar pathname={pathname} /></>}
      <AppUpdateManager suppressPrompt={fullscreen} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(process.env.EXPO_OS === "android" && !__DEV__ ? {} : {
    Astralaga: require("@/assets/fonts/astralaga.ttf"),
    Primary: require("@/assets/fonts/primary.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <SoundProvider>
        <GestureHandlerRootView
          style={{
            flex: 1,
            backgroundColor: colors.background,
          }}
        >
          <HeroUINativeProvider config={heroUIConfig}>
            <StatusBar hidden />

            <View style={{ flex: 1 }}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  freezeOnBlur: true,
                  statusBarHidden: true,
                  contentStyle: {
                    backgroundColor: colors.background,
                  },
                }}
              >
                <Stack.Screen name="(tabs)" />

                <Stack.Screen name="movie/[id]/index" />
                <Stack.Screen name="movie/[id]/download" />

                <Stack.Screen
                  name="movie/[id]/trailer"
                  options={{
                    presentation: "fullScreenModal",
                    orientation: "landscape",
                    navigationBarHidden: true,
                    statusBarHidden: true,
                  }}
                />

                <Stack.Screen
                  name="movie/[id]/watch"
                  options={{
                    presentation: "fullScreenModal",
                    orientation: "landscape",
                    navigationBarHidden: true,
                    statusBarHidden: true,
                  }}
                />

                <Stack.Screen name="tv/[id]/index" />
                <Stack.Screen name="tv/[id]/download/[season]/[episode]" />

                <Stack.Screen
                  name="tv/[id]/trailer"
                  options={{
                    presentation: "fullScreenModal",
                    orientation: "landscape",
                    navigationBarHidden: true,
                    statusBarHidden: true,
                  }}
                />

                <Stack.Screen
                  name="tv/[id]/watch/[season]/[episode]"
                  options={{
                    presentation: "fullScreenModal",
                    orientation: "landscape",
                    navigationBarHidden: true,
                    statusBarHidden: true,
                  }}
                />

                <Stack.Screen name="person/[id]" />
              </Stack>
            </View>

            <AppControls />
          </HeroUINativeProvider>
        </GestureHandlerRootView>
      </SoundProvider>
    </SafeAreaProvider>
  );
}

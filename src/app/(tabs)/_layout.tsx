import { Tabs } from "expo-router";
import { colors } from "@/constants/theme";

export default function BrowseTabs() {
  return (
    <Tabs
      initialRouteName="index"
      backBehavior="history"
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
        freezeOnBlur: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
    />
  );
}

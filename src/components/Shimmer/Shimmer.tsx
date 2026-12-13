import React, { createContext, memo, useCallback, useContext, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Skeleton } from "heroui-native/skeleton";
import type { IShimmerEffect, IShimmerGroup } from "./Shimmer.types";
import { SHIMMER_PRESETS } from "./const";

interface ShimmerGroupSettings {
  isLoading: boolean;
  duration: number;
  variant: "shimmer" | "pulse";
  preset: NonNullable<IShimmerGroup["preset"]>;
  shimmerColors?: string[];
  opacity: number;
  pulse: Animated.Value;
}

const ShimmerSettingsContext = createContext<ShimmerGroupSettings | null>(null);

function getHighlightColor(preset: IShimmerEffect["preset"], shimmerColors?: string[]) {
  const theme = SHIMMER_PRESETS[preset ?? "brand"] ?? SHIMMER_PRESETS.brand;
  return shimmerColors?.[2] ?? theme.colors[2] ?? colors.accent;
}

export const ShimmerEffect: React.FC<IShimmerEffect> = memo(function ShimmerEffect({
  isLoading,
  shimmerColors,
  duration,
  className,
  style,
  variant,
  preset,
  opacity,
  children,
}) {
  const group = useContext(ShimmerSettingsContext);
  const resolvedPreset = preset ?? group?.preset ?? "brand";
  const theme = SHIMMER_PRESETS[resolvedPreset] ?? SHIMMER_PRESETS.brand;
  const animationDuration = duration ?? group?.duration ?? 1300;
  const highlightColor = getHighlightColor(resolvedPreset, shimmerColors ?? group?.shimmerColors);
  const effectOpacity = opacity ?? group?.opacity ?? style?.opacity ?? 1;
  const backgroundColor = style?.backgroundColor ?? theme.backgroundColor ?? "rgba(15,0,0,1)";

  if (group && !children && !variant && group.variant === "pulse" && opacity === undefined) {
    if (!(isLoading ?? group.isLoading)) return null;
    return (
      <Animated.View
        className={className}
        style={[styles.placeholder, style, { backgroundColor, opacity: group.pulse }]}
      />
    );
  }

  return (
    <View className={className} style={[styles.placeholder, style, { opacity: effectOpacity }]}>
      <Skeleton
        isLoading={isLoading ?? group?.isLoading ?? true}
        variant={variant ?? group?.variant ?? "shimmer"}
        style={[StyleSheet.absoluteFill, { backgroundColor }]}
        animation={{
          shimmer: { duration: animationDuration, highlightColor },
          pulse: { duration: animationDuration, minOpacity: 0.35, maxOpacity: 0.9 },
        }}
      >
        {children}
      </Skeleton>
    </View>
  );
});

export const ShimmerGroup: React.FC<IShimmerGroup> = memo(function ShimmerGroup({
  isLoading = true,
  children,
  preset = "brand",
  shimmerColors,
  duration = 1300,
  variant = "pulse",
  opacity = 1,
}) {
  // Share one native animation across all tiles and stop it when the screen loses focus.
  const [pulse] = useState(() => new Animated.Value(opacity));
  useFocusEffect(useCallback(() => {
    if (!isLoading || variant !== "pulse") return;
    const config = { duration: duration / 2, useNativeDriver: process.env.EXPO_OS !== "web", isInteraction: false };
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { ...config, toValue: opacity * 0.4 }),
      Animated.timing(pulse, { ...config, toValue: opacity }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [duration, isLoading, opacity, pulse, variant]));

  return (
    <ShimmerSettingsContext.Provider
      value={{
        isLoading,
        duration,
        variant,
        preset,
        shimmerColors,
        opacity,
        pulse,
      }}
    >
      {children}
    </ShimmerSettingsContext.Provider>
  );
});

export const Shimmer: React.FC<IShimmerEffect> = memo(function Shimmer(props) {
  return <ShimmerEffect {...props} />;
});

const colors = { accent: "#ff7949" } as const;
const styles = StyleSheet.create({ placeholder: { overflow: "hidden" } });

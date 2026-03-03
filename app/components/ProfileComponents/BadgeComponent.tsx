import React from "react";
import { Text, View } from "react-native";

type BadgeColor = "red" | "blue" | "pink" | "yellow" | "green" | "gray";

const colorStyles: Record<BadgeColor, { bg: string; text: string }> = {
  red: {
    bg: "bg-red-200",
    text: "text-red-900",
  },
  blue: {
    bg: "bg-blue-200",
    text: "text-blue-900",
  },
  pink: {
    bg: "bg-pink-200",
    text: "text-pink-900",
  },
  yellow: {
    bg: "bg-yellow-200",
    text: "text-yellow-900",
  },
  green: {
    bg: "bg-green-200",
    text: "text-green-900",
  },
  gray: {
    bg: "bg-gray-200",
    text: "text-gray-900",
  },
};

interface BadgeProps {
  color?: string;
  text?: string;
}

export default function BadgeComponent({ color = "red", text = "Error"}: BadgeProps) {
  const styles = colorStyles[color as BadgeColor] || colorStyles.red;
  return (
    <View className={`rounded-2xl ${styles.bg} px-3 py-1 w-fit flex-row justify-center items-center`}>
      <Text className={`${styles.text} font-bold text-sm`}>{text.toUpperCase()}</Text>
    </View>
  );
}

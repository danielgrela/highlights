// PLACEHOLDER DE SETTINGS

import { auth } from "@/FirebaseConfig";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function SettingsScreen() {
  return (
    <View className="flex-1 justify-center items-center gap-3">
      <Pressable
        className="active:opacity-50 absolute top-8 right-8"
        onPress={() => {
          router.push("./languages");
        }}
      >
        <Ionicons name="language" size={24} color="white" />
      </Pressable>
      <Pressable
        className="active:opacity-50 justify-center items-center bg-white p-3 mb-4 rounded-lg"
        onPress={() => auth.signOut()}
      >
        <Text className="text-black text-2xl">LogOut</Text>
      </Pressable>
    </View>
  );
}

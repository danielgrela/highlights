import { useFriends } from "@/context/FriendsContext";
import { useLanguage } from "@/context/LanguageContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";

export default function RequestsList() {
  const { t } = useLanguage();
  const { amigos, loadingAmigos, aceptarSolicitud, borrarAmigo } = useFriends();

  const solicitudesRecibidas = amigos.filter(
    (a) => a.status === "pending_received",
  );

  if (loadingAmigos) {
    return (
      <View className="flex-col w-full gap-2">
        <Text className="font-bold text-xl text-white">
          {t("requests_title")} ({solicitudesRecibidas.length})
        </Text>
        <ActivityIndicator
          size="large"
          className="self-center mt-4"
          color="#ffffff"
        />
      </View>
    );
  }

  if (solicitudesRecibidas.length === 0)
    return (
      <View className="flex-col w-full gap-2">
        <Text className="font-bold text-xl text-white">
          {t("requests_title")} ({solicitudesRecibidas.length})
        </Text>
        <Text className="text-gray-400 text-center py-4">
          {t("no_requests")}
        </Text>
      </View>
    );

  return (
    <View className="flex-col w-full gap-4">
      <Text className="font-bold text-xl text-white">
        {t("requests_title")} ({solicitudesRecibidas.length})
      </Text>
      {solicitudesRecibidas.map((req) => (
        <View
          key={req.uid}
          className="flex-row items-center justify-between w-full"
        >
          <View className="flex-row items-center flex-1 mr-4">
            <Image
              source={{
                uri: req.photourl || "https://via.placeholder.com/150",
              }}
              className="w-14 h-14 rounded-full"
            />
            <View className="flex-col justify-center ml-3 flex-1">
              <Text
                className="text-white font-semibold text-lg"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {req.name}
              </Text>
              <Text className="text-gray-400 text-xs">
                {t("wants_to_be_friends")}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={() =>
                aceptarSolicitud(req.uid, req.name, req.photourl || "")
              }
              className="active:opacity-50 bg-green-500 p-2 rounded-2xl"
            >
              <Ionicons name="checkmark" size={22} color="white" />
            </Pressable>
            <Pressable
              onPress={() => borrarAmigo(req.uid)}
              className="active:opacity-50bg-gray-700 p-2 rounded-2xl"
            >
              <Ionicons name="close" size={22} color="white" />
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

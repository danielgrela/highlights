import { useFriends } from "@/context/FriendsContext";
import { useLanguage } from "@/context/LanguageContext";
import AntDesign from "@expo/vector-icons/AntDesign";
import { router } from "expo-router";
import React from "react";
import { Image, Pressable, Text, View } from "react-native";
import FriendsSkeleton from "../skeletons/FriendsSkeleton";
export default function FriendList() {
  const { t } = useLanguage();
  const { amigos, loadingAmigos, borrarAmigo } = useFriends();

  const listaAceptados = amigos.filter((a) => a.status === "accepted");

  return (
    <View className="gap-4 w-full">
      <Text className="font-bold text-xl text-white">
        {t("friends_title")} ({listaAceptados.length})
      </Text>
      <View className="w-full flex-col py-3 gap-4">
        {loadingAmigos ? (
          [0, 1, 2, 3, 4, 5].map((i) => <FriendsSkeleton key={i} />)
        ) : listaAceptados.length > 0 ? (
          listaAceptados.map((amigo) => (
            <View
              key={amigo.uid}
              className="flex-row items-center justify-between w-full"
            >
              <Pressable
                className="active:opacity-50 flex-row gap-3 items-center flex-1 mr-5"
                onPress={() => router.push(`../user/${amigo.uid}`)}
              >
                <Image
                  source={{
                    uri: amigo.photourl || "https://via.placeholder.com/150",
                  }}
                  className="size-14 rounded-full"
                />
                <Text
                  className="text-white font-semibold text-lg flex-1"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {amigo.name}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => borrarAmigo(amigo.uid)}
                className="active:opacity-50 bg-red-500 p-3 rounded-2xl"
              >
                <AntDesign name="usergroup-delete" size={20} color="white" />
              </Pressable>
            </View>
          ))
        ) : (
          <Text className="text-gray-400 text-center py-4">
            {t("no_friends_yet")}
          </Text>
        )}
      </View>
    </View>
  );
}

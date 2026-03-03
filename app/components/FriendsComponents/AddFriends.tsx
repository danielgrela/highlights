import AntDesign from "@expo/vector-icons/AntDesign";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFriends } from "../../../context/FriendsContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function AddFriends() {
  const { t } = useLanguage();
  const { enviarSolicitud } = useFriends();

  const [usernameInput, setUsernameInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddFriend = async () => {
    if (!usernameInput.trim()) {
      setError(t("empty_input_error"));
      return;
    }

    setLoading(true);
    try {
      await enviarSolicitud(usernameInput);
      setUsernameInput("");
      setError("");
    } catch (error: any) {
      setError(error.message || t("error_occurred"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-4 px-3">
      <TextInput
        placeholder={t("friends_placeholder")}
        keyboardType="default"
        autoCapitalize="none"
        autoCorrect={false}
        value={usernameInput}
        onChangeText={setUsernameInput}
        className="bg-white w-full border-gray-300 border-2 rounded-lg px-5 py-3 text-black"
      />

      <Pressable
        onPress={handleAddFriend}
        disabled={loading}
        className={`active:opacity-50 self-center flex-row gap-4 py-3 px-7 justify-center items-center w-full rounded-2xl ${loading ? "bg-green-300" : "bg-green-500"}`}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <AntDesign name="user-add" size={24} color="white" />
            <Text className="font-bold text-white text-lg">
              {t("Add_Friends")}
            </Text>
          </>
        )}
      </Pressable>
      {error ? <Text className="text-red-500 text-center">{error}</Text> : null}
    </View>
  );
}

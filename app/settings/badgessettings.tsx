// PLACEHOLDER DE BADGES

import { useAuth } from "@/context/AuthContext";
import { useFriends } from "@/context/FriendsContext";
import { useLanguage } from "@/context/LanguageContext";
import { useUserData } from "@/context/UserContext";
import { db } from "@/FirebaseConfig";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router } from "expo-router";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

export default function SettingsScreen() {
  const { user } = useAuth();
  const { amigos } = useFriends();
  const { datosUsuario } = useUserData();

  const [badges, setBadges] = useState(Array(5).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toConfirm, setToConfirm] = useState(false);
  const [canChange, setCanChange] = useState(true);
  useEffect(() => {
    if (datosUsuario && Array.isArray(datosUsuario.badges)) {
      const badgesFromCache = datosUsuario.badges.map((b) =>
        b === null ? "" : b,
      );
      while (badgesFromCache.length < 5) {
        badgesFromCache.push("");
      }
      setBadges(badgesFromCache);
    }
    setCanChange(
      !datosUsuario?.badgesupdated ||
        Date.now() - datosUsuario.badgesupdated.getTime() >
          3 * 24 * 60 * 60 * 1000,
    );
  }, [datosUsuario]);

  const handleBadgeChange = (text: string, index: number) => {
    const newBadges = [...badges];
    newBadges[index] = text;
    setBadges(newBadges);
  };

  const sendBadgeData = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const badgesParaEnviar = badges.map((badge) =>
        !badge || badge.trim() === "" ? null : badge,
      );
      const batch = writeBatch(db);
      const myUserRef = doc(db, "USUARIOS", user.uid);
      batch.update(myUserRef, {
        badges: badgesParaEnviar,
        badgesupdated: serverTimestamp(),
      });
      amigos.forEach((amigo) => {
        const friendGraphRef = doc(
          db,
          "USUARIOS",
          amigo.uid,
          "relationships",
          "social_graph",
        );
        batch.update(friendGraphRef, {
          [`${user.uid}.lastUpdated`]: serverTimestamp(),
        });
      });
      await batch.commit();
      setError(null);
      router.back();
    } catch (error) {
      console.error("Error guardando badges:", error);
      setError(t("Error_Saving_Badges"));
      setToConfirm(false);
    } finally {
      setLoading(false);
    }
  };

  const backgrounds = [
    "bg-red-200",
    "bg-blue-200",
    "bg-pink-200",
    "bg-yellow-200",
    "bg-green-200",
  ];
  const textColors = [
    "text-red-900",
    "text-blue-900",
    "text-pink-900",
    "text-yellow-900",
    "text-green-900",
  ];
  const { t } = useLanguage();
  const getRandomBadge = (): string => {
    const options = t("badgeOptions", {
      returnObjects: true,
    }) as unknown as string[];
    if (!options || options.length === 0) return "ERROR";
    const randomIndex = Math.floor(Math.random() * options.length);
    return options[randomIndex];
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        contentContainerClassName="justify-center items-center p-5 gap-5"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {badges.map((badgeValue, index) => (
          <View key={index} className="flex-col gap-1 w-full">
            <View className="w-full flex-row gap-2">
              <TextInput
                className={`${backgrounds[index]} rounded-2xl px-3 py-1 flex-1 ${textColors[index]} font-bold placeholder:text-gray-500 h-12`} // Añadí h-12 para asegurar altura táctil
                placeholder={`Badge ${index + 1}`}
                value={badgeValue}
                onChangeText={(text) => handleBadgeChange(text, index)}
              />
              <Pressable
                className="active:opacity-50 bg-green-500 rounded-lg p-3 items-center justify-center aspect-square h-12" // Misma altura que el input
                onPress={() => handleBadgeChange(getRandomBadge(), index)}
              >
                <FontAwesome5 name="dice" size={20} color="white" />
              </Pressable>
            </View>
          </View>
        ))}

        {canChange ? (
          <View className="mt-5 w-full items-center">
            {toConfirm && (
              <Text className="text-yellow-600 text-md text-center mb-2">
                {t("Confirm_Badge_Changes_Warning")}
              </Text>
            )}
            <Pressable
              onPress={() => {
                if (!toConfirm) {
                  setToConfirm(true);
                  setError(null);
                } else {
                  sendBadgeData();
                }
              }}
              disabled={loading}
              className="bg-blue-200 rounded-xl px-4 py-2 active:opacity-50 w-full"
            >
              {loading ? (
                <ActivityIndicator size="small" color={"#1e3a8a"} />
              ) : (
                <Text className="font-bold text-md text-blue-900 text-center">
                  {toConfirm ? t("I_am_sure") : t("Save_Changes")}
                </Text>
              )}
            </Pressable>
            {error && (
              <Text className="text-red-500 text-md mt-2">{error}</Text>
            )}
          </View>
        ) : (
          <Text className="text-red-500 text-md mt-3 text-center">
            {t("Badges_Date_Invalid")}
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

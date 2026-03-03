import { useLanguage } from "@/context/LanguageContext";
import { auth } from "@/FirebaseConfig";
import { useRouter } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Keyboard, Pressable, Text, TextInput } from "react-native";
const ForgotPasswordScreen = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { t } = useLanguage();
  const handleResetPassword = async () => {
    if (email.length === 0) {
      Alert.alert("Error", "Por favor ingresa tu correo electrónico.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setError("");
      Alert.alert(t("email_sent"), t("check_inbox"), [
        { text: t("ok"), onPress: () => router.back() },
      ]);
    } catch (error: any) {
      let errorMessage = t("error_sending_email");
      if (error.code === "auth/user-not-found") {
        errorMessage = t("error_user_not_found");
      } else if (error.code === "auth/invalid-email") {
        errorMessage = t("error_invalid_email");
      }
      setError(errorMessage);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable
      className="flex-1 justify-center items-center gap-3 p-10 bg-black2"
      onPress={() => {
        Keyboard.dismiss();
      }}
    >
      <Text className="text-white text-3xl font-bold mb-8">
        {t("Restore_Password")}
      </Text>

      <TextInput
        className="w-full h-12 border border-gray-600 focus:border-white rounded-md px-3 text-white font-bold"
        placeholder={t("email_placeholder")}
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Pressable
        onPress={handleResetPassword}
        className="w-full bg-blue-600 rounded-md h-12 justify-center items-center active:opacity-50"
        disabled={loading}
      >
        <Text className="text-white text-center font-bold">
          {loading ? t("Sending") : t("Send_Reset_Link")}
        </Text>
      </Pressable>
      {error && <Text className="text-red-500 text-center mt-2">{error}</Text>}
    </Pressable>
  );
};

export default ForgotPasswordScreen;

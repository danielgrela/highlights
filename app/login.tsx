import { useLanguage } from "@/context/LanguageContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { auth, db } from "../FirebaseConfig";
import { useAuth } from "../context/AuthContext";
function SanitizeErrorMessage(message: string, t: any): string {
  switch (message) {
    case "Firebase: Error (auth/invalid-email).":
      return t("Error_Invalid_Email");
    case "Firebase: Error (auth/missing-password).":
      return t("Error_Missing_Password");
    case "Firebase: Error (auth/invalid-credential).":
      return t("Error_Invalid_Credentials");
    case "Firebase: Error (auth/email-already-in-use).":
      return t("Error_Email_Taken");
    default:
      break;
  }
  return message
    .replace("Firebase: ", "")
    .replace(/\(auth\/[a-z-]+\.\)/, "")
    .trim();
}
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeated, setPasswordRepeated] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");
  const [errorUsername, setErrorUsername] = useState("");
  const [errorPassword, setErrorPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { setIsTransactionPending } = useAuth();
  const { t } = useLanguage();
  const handleAuth = async () => {
    setError("");
    setLoading(true);
    try {
      if (isRegistering) {
        setIsTransactionPending(true);
        await createUserWithEmailAndPassword(auth, email, password);
        const user = getAuth().currentUser;
        const uid = user!.uid;
        try {
          await runTransaction(db, async (transaction) => {
            const userRef = doc(db, "USUARIOS", uid);
            const userNameRef = doc(db, "NOMBRES", username);
            const nombreSnapTransaccion = await transaction.get(userNameRef);
            if (nombreSnapTransaccion.exists()) {
              throw new Error(t("Error_Username_Taken"));
            }
            const userData = {
              uid: uid,
              username: username,
              created: serverTimestamp(),
              badges: [null, null, null, null, null],
              photourl: null,
              posts: [],
            };
            const userNameData = {
              username: username,
              uid: uid,
            };
            transaction.set(userRef, userData);
            transaction.set(userNameRef, userNameData);
          });
        } catch (err: any) {
          setError(err.message);
          console.log(error);
          if (user) {
            try {
              await deleteUser(user);
              console.log(
                "RollbackExitoso: Usuario eliminado tras error en registro.",
              );
            } catch (deleteError) {
              console.log("CRITIC ERRROR, ZOMBIE USER REGISTERED", deleteError);
            }
          }
        } finally {
          setIsTransactionPending(false);
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
      console.log(error);
    } finally {
      setIsTransactionPending(false);
      setLoading(false);
    }
  };
  //Debounce al escribir el nombre
  useEffect(() => {
    const timer = setTimeout(() => {
      validateUsername();
    }, 400);
    return () => clearTimeout(timer);
  }, [username]);
  //Debounce al escribir la contraseña
  useEffect(() => {
    const timer = setTimeout(() => {
      validatePassword();
    }, 400);
    return () => clearTimeout(timer);
  }, [password, passwordRepeated]);
  const validateUsername = () => {
    if (username.length < 3 && username.length > 0) {
      setErrorUsername(t("Error_Min_Chars"));
      return;
    } else if (username.length > 30) {
      setErrorUsername(t("Error_Max_Chars"));
      return;
    } else if (username.includes(" ")) {
      setErrorUsername(t("Error_Char_Invalid"));
      return;
    }
    setErrorUsername("");
  };
  const validatePassword = () => {
    if (password !== passwordRepeated) {
      setErrorPassword(t("Error_Passwords_No_Match"));
      return;
    }
    setErrorPassword("");
  };
  return (
    <Pressable onPress={Keyboard.dismiss} style={{ flex: 1 }}>
      <View className="flex-1 justify-around bg-black px-6 py-32">
        <Pressable
          className="active:opacity-50 absolute top-8 right-8"
          onPress={() => {
            router.push("/settings/languages");
          }}
        >
          <Ionicons name="language" size={24} color="white" />
        </Pressable>
        <Text className="text-[3.25rem] font-bold text-center text-white">
          {isRegistering ? t("Title_Register") : t("Title_Login")}
        </Text>
        <View className="flex-col gap-4">
          {isRegistering && (
            <View className="flex-col gap-2">
              <TextInput
                placeholder={t("username_placeholder")}
                placeholderTextColor="#666"
                value={username}
                onChangeText={(text) =>
                  setUsername(text.replace(/\s/g, "").toLowerCase())
                }
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                keyboardType="visible-password"
                autoCapitalize="none"
                className="h-12 border border-gray-600 focus:border-white rounded-lg px-4 font-bold text-white"
              />
              {errorUsername ? (
                <Text className="text-red-500 text-center">
                  {errorUsername}
                </Text>
              ) : null}
            </View>
          )}

          <TextInput
            placeholder={t("email_placeholder")}
            placeholderTextColor="#666"
            value={email}
            onChangeText={(text) => setEmail(text.replace(/\s/g, ""))}
            autoCapitalize="none"
            className="h-12 border border-gray-600 focus:border-white rounded-lg px-4 font-bold text-white"
          />
          <TextInput
            placeholder={t("password_placeholder")}
            placeholderTextColor="#666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            className="h-12 border border-gray-600 focus:border-white rounded-lg px-4 font-bold text-white"
          />
          {isRegistering && (
            <>
              <TextInput
                placeholder={t("repeat_password_placeholder")}
                placeholderTextColor="#666"
                value={passwordRepeated}
                onChangeText={setPasswordRepeated}
                secureTextEntry
                className="h-12 border border-gray-600 focus:border-white rounded-lg px-4 font-bold text-white"
              />
              {errorPassword ? (
                <Text className="text-red-500 text-center">
                  {errorPassword}
                </Text>
              ) : null}
            </>
          )}

          {error ? (
            <Text className="text-red-500 text-center">
              {SanitizeErrorMessage(error, t)}
            </Text>
          ) : null}

          <Pressable
            className={`active:opacity-50 h-12 rounded-lg justify-center items-center mb-4 ${loading ? "bg-gray-700" : "bg-blue-600"}`}
            onPress={handleAuth}
            disabled={loading || errorUsername !== "" || errorPassword !== ""}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold">
                {isRegistering ? t("Register_button") : t("Login_button")}
              </Text>
            )}
          </Pressable>
        </View>

        <View className="flex-col gap-2">
          <Pressable
            onPress={() => {
              setIsRegistering(!isRegistering);
              setError("");
            }}
            className="active:opacity-50"
          >
            <Text className="text-blue-200 text-center">
              {isRegistering ? t("Have_account") : t("No_account")}
            </Text>
          </Pressable>
          {!isRegistering && (
            <Pressable
              onPress={() => {
                router.push("/passwordforgot");
              }}
              className="active:opacity-50"
            >
              <Text className="text-blue-200 text-center">
                {t("Forgot_password")}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

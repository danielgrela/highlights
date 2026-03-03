import { CachedUsersProvider } from "@/context/CachedUserContext";
import { FriendsProvider } from "@/context/FriendsContext";
import { UserProvider } from "@/context/UserContext";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react"; // Agregamos useState
import { View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LanguageProvider } from "../context/LanguageContext";
import "../global.css";

function RootLayoutNav() {
  const { user, loading, isTransactionPending } = useAuth(); 
  const segments = useSegments();
  const router = useRouter();
  const [isNavigationReady, setIsNavigationReady] = useState(false);

  useEffect(() => {
    if (loading || isTransactionPending) return;
    const inAuthRoute = segments[0] === 'login' || !segments[0];
    if (user && inAuthRoute) {
      router.replace('/(tabs)');
    } else if (!user && !inAuthRoute) {
      router.replace('/login');
    } else {
      setIsNavigationReady(true);
    }
  }, [user, loading, isTransactionPending]);
  if (loading || !isNavigationReady) {
    return (
      <View className="flex-1 bg-black justify-center items-center" />
    );
  }
  return (
    <SafeAreaView className="flex-1 bg-black" edges={['bottom']}>
      <SafeAreaView className="flex-1 bg-black2" edges={['top']} >
        <View className="flex-1 bg-black2">
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' }, animation: "slide_from_right" }}>
              <Stack.Screen name="login" />
              <Stack.Screen name="(tabs)" />
            </Stack>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <UserProvider>
          <FriendsProvider>
            <CachedUsersProvider>
            <RootLayoutNav />
            </CachedUsersProvider>
          </FriendsProvider>
        </UserProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
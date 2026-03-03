// PLACEHOLDER DE IDIOMAS

import { Pressable, Text, View } from "react-native";
import { useLanguage } from "../../context/LanguageContext";

export default function SettingsScreen() {
  const { setLocale, locale } = useLanguage();
  const languages = [
    { id: "es", label: "Español" },
    { id: "en", label: "English" },
  ];
  return (
    <View className="flex-1 justify-center items-center gap-3">
      <View className="gap-5">
        {languages.map((item) => (
          <Pressable
            key={item.id}
            style={[
              { backgroundColor: locale === item.id ? "#4CAF50" : "#2196F3" },
            ]}
            onPress={() => setLocale(item.id)}
            className="active:opacity-50 px-4 py-2 rounded-md"
          >
            <Text>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

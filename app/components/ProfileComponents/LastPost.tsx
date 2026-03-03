import { useLanguage } from "@/context/LanguageContext";
import React from "react";
import { Text, View } from "react-native";
import PostSkeleton from "../skeletons/Postskeleton";
export default function LastPost(){
  const {t} = useLanguage();
  return (
    <View className="flex-col">
        <Text className="text-white font-bold text-4xl mb-4">{t('Last_Post')}</Text>
        <PostSkeleton clases="w-full "/>
    </View>
  );
}
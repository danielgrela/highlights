import { Text, View } from "react-native";

interface StatsProps {
  title?: string;
  stat?: string;
  align?: 'left' | 'center' | 'right';
}

export default function ProfileStats({ 
  title = "ERROR", 
  stat = "ERROR", 
}: StatsProps) {
  return (
    <View className={`flex-1 justify-center`}>
        <View className="items-center">
            <Text className="text-white text-base font-bold" numberOfLines={1} ellipsizeMode="tail">
              {title}
            </Text>
            <Text className="text-white text-sm">
              {stat}
            </Text>
        </View>
    </View>
  );
}
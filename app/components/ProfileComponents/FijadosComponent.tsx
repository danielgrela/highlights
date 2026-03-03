import { View } from "react-native";
import PostSkeleton from "../skeletons/Postskeleton";

export default function FijadosComponent() {
  return (
    <View className="w-full flex-row flex-wrap gap-3 justify-center">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <View key={i} className="w-[31%]"> 
          <PostSkeleton clases="w-full" /> 
        </View>
      ))}
    </View>
  );
}

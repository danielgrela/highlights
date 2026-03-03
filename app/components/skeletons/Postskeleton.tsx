import { Skeleton } from "moti/skeleton";
import { View } from "react-native";
export default function PostSkeleton({clases = ""}: {clases?: string}) {
  return (
    <View className={`rounded-2xl border-2 border-white/30 ${clases} overflow-hidden`} style={{ aspectRatio: 3/4 }}>
        <Skeleton width={"100%"} height={"100%"}/>
    </View >
  );
}
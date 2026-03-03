
import { Skeleton } from "moti/skeleton";
import { View } from "react-native";
export default function PostProfileSkeleton() {
  return (
    <View className="flex-row flex-1 items-end justify-between">
      <View className="flex-col gap-1 ">
        <View className="border-2 border-white/10 rounded-full size-[4.75rem] items-center justify-center overflow-hidden">
          <Skeleton width={64} height={64} radius={"round"}/>
        </View>
        <View className="border-2 border-white/10 rounded-full w-[10rem] h-[2rem] justify-center overflow-hidden">
          <Skeleton width={140} height={24} radius={12} />
        </View>
      </View>
      <View className="border-2 border-white/10 rounded-full w-[7rem] h-[2rem] justify-center items-end overflow-hidden">
        <Skeleton width={96} height={24} radius={12} /> 
      </View>
    </View>
  );
}
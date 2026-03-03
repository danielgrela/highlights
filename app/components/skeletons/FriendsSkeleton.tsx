import { Skeleton } from 'moti/skeleton';
import { View } from 'react-native';
export default function FriendsSkeleton() {

  return (
      <View className="flex-row items-center justify-between w-full">
        <View className="flex-row items-center gap-4 flex-1">
          <View className="size-14 rounded-full overflow-hidden border-white/10 border-2 items-center justify-center">
            <Skeleton width={64} height={64} radius={"round"} /> 
          </View>
          <View className="w-[11.25rem] h-[1.5rem] justify-center rounded-xl border-white/10 border-2 overflow-hidden">
            <Skeleton width={154} height={20} radius={12} />
          </View>
        </View>
        <View className="size-12 justify-center rounded-2xl border-white/10 border-2 overflow-hidden">
          <Skeleton width={40} height={40} radius={12} /> 
        </View>
      </View>
  );
}

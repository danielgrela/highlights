import { Skeleton } from "moti/skeleton";
import { View } from "react-native";

export default function BadgeContainerSkeleton() {
    return (
        <View className="flex-row flex-wrap rounded-lg overflow-hidden justify-center gap-2">
            <View className="border-2 border-white/10 rounded-full w-[7.5rem] h-[2rem] items-center justify-center overflow-hidden">
                <Skeleton width={120} height={32} radius={14}/>
            </View>
            <View className="border-2 border-white/10 rounded-full w-[5rem] h-[2rem] items-center justify-center overflow-hidden">
                <Skeleton width={120} height={32} radius={14}/>
            </View>
            <View className="border-2 border-white/10 rounded-full w-[4.5rem] h-[2rem] items-center justify-center overflow-hidden">
                <Skeleton width={120} height={32} radius={14}/>
            </View>
            <View className="border-2 border-white/10 rounded-full w-[6rem] h-[2rem] items-center justify-center overflow-hidden">
                <Skeleton width={120} height={32} radius={14}/>
            </View>
            <View className="border-2 border-white/10 rounded-full w-[6.5rem] h-[2rem] items-center justify-center overflow-hidden">
                <Skeleton width={120} height={32} radius={14}/>
            </View>
        </View>
    );
}
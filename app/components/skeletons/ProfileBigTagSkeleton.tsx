import { Skeleton } from "moti/skeleton";
import { View } from "react-native";
export default function ProfileBigTagSkeleton() {
    return(
    <View className="flex-1 flex-row items-start">
        <View className="border-2 border-white/10 rounded-full size-[7.75rem] overflow-hidden justify-center items-center">
            <Skeleton width={104} height={104} radius="round"/>
        </View>
        <View className="flex-1 items-start mt-4 ml-4 rounded-xl gap-5 justify-center">
            <View className="border-2 border-white/10 rounded-xl w-[9.5rem] h-[1.5rem] justify-center overflow-hidden">
                <Skeleton width={150} height={20} radius={16}/>
            </View>
            <View className="flex-row gap-10">
                <View className="flex-col justify-center items-center gap-2">
                    <View className="border-2 border-white/10 rounded-xl w-[3.5rem] h-[1.25rem] justify-center overflow-hidden">
                        <Skeleton width={55} height={20} radius={16}/>
                    </View>
                    <View className="border-2 border-white/10 rounded-xl w-[1.75rem] h-[0.75rem] justify-center overflow-hidden">
                        <Skeleton width={25} height={10} radius={16}/>
                    </View>
                </View>
                <View className="flex-col justify-center items-center gap-2">
                    <View className="border-2 border-white/10 rounded-xl w-[3.5rem] h-[1.25rem] justify-center overflow-hidden">
                        <Skeleton width={55} height={20} radius={16}/>
                    </View>
                    <View className="border-2 border-white/10 rounded-xl w-[1.75rem] h-[0.75rem] justify-center overflow-hidden">
                        <Skeleton width={25} height={10} radius={16}/>
                    </View>
                </View>
                <View className="flex-col justify-center items-center gap-2">
                    <View className="border-2 border-white/10 rounded-xl w-[3.5rem] h-[1.25rem] justify-center overflow-hidden">
                        <Skeleton width={55} height={20} radius={16}/>
                    </View>
                    <View className="border-2 border-white/10 rounded-xl w-[1.75rem] h-[0.75rem] justify-center overflow-hidden">
                        <Skeleton width={25} height={10} radius={16}/>
                    </View>
                </View>
            </View>
      </View>
    </View>
    );
}
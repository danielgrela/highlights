import { Skeleton } from "moti/skeleton";
import { View } from "react-native";
export default function CommentsSkeleton() {
  const commentsWidth = 250;
  return (
    <>
      <View className="flex-row gap-1">
        <Skeleton width={64} height={64} radius={"round"} /> 
        <View className='flex-col py-1 px-2 flex-1 max-h-full'>
          <View className=' flex-row justify-between'>
            <Skeleton width={128} height={24} radius={12} /> 
            <Skeleton width={100} height={24} radius={12} /> 
          </View>
          <View className='mt-2'>
            <Skeleton width={commentsWidth} height={24} radius={12} /> 
          </View>
        </View>
      </View>
      <View className="ml-16 flex-row gap-1">
        <Skeleton width={64} height={64} radius={"round"} /> 
        <View className='flex-col py-1 px-2 flex-1 max-h-full'>
          <View className=' flex-row justify-between'>
            <Skeleton width={134} height={24} radius={12} /> 
            <Skeleton width={100} height={24} radius={12} /> 
          </View>
          <View className='mt-2'>
            <Skeleton width={commentsWidth} height={48} radius={12} /> 
          </View>
        </View>
      </View>
            <View className="flex-row gap-1">
        <Skeleton width={64} height={64} radius={"round"} /> 
        <View className='flex-col py-1 px-2 flex-1 max-h-full'>
          <View className=' flex-row justify-between'>
            <Skeleton width={98} height={24} radius={12} /> 
            <Skeleton width={100} height={24} radius={12} /> 
          </View>
          <View className='mt-2'>
            <Skeleton width={commentsWidth} height={24} radius={12} /> 
          </View>
        </View>
      </View>
      <View className="ml-16 flex-row gap-1">
        <Skeleton width={64} height={64} radius={"round"} /> 
        <View className='flex-col py-1 px-2 flex-1 max-h-full'>
          <View className=' flex-row justify-between'>
            <Skeleton width={100} height={24} radius={12} /> 
            <Skeleton width={100} height={24} radius={12} /> 
          </View>
          <View className='mt-2'>
            <Skeleton width={commentsWidth} height={72} radius={12} /> 
          </View>
        </View>
      </View>
    </>
    );
}
import { useLocalSearchParams } from 'expo-router';
import { Skeleton } from 'moti/skeleton';
import { ScrollView, View } from 'react-native';
import CommentsSkeleton from '../components/skeletons/CommentsSkeleton';
import PostProfileSkeleton from '../components/skeletons/PostProfileSkeleton';
type Params = { id: string };

export default function PostPage() {
  const { id } = useLocalSearchParams<Params>();

  return (
    <ScrollView contentContainerClassName="gap-2 pb-10 bg-black">
      <PostProfileSkeleton />
      <View className='w-full overflow-hidden' style={{aspectRatio: 9/16}}>
        <Skeleton width={"100%"} height={"100%"} />
      </View>
      <View className="w-full h-[2px] bg-white/10 my-2"/>
      <CommentsSkeleton />
    </ScrollView>
  );
}
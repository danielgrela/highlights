import { View } from "react-native";
import PostProfileSkeleton from "./PostProfileSkeleton";
import PostSkeleton from "./Postskeleton";
export default function FullPostSkeleton(){
    return (
    <View className="w-full flex-col gap-6 justify-center">
        {[0, 1, 2].map((i) => (
          <View key={i} className="flex-col gap-2">          
          <PostProfileSkeleton />
          <PostSkeleton clases="w-full"/>
          </View>
        ))}
    </View> 
    );
}
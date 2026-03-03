import { useLanguage } from "@/context/LanguageContext";
import { shareAppInvitation } from "@/utils/sharelink";
import AntDesign from '@expo/vector-icons/AntDesign';
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import AddFriends from '../components/FriendsComponents/AddFriends';
import FriendList from '../components/FriendsComponents/FriendList';
import RequestsList from '../components/FriendsComponents/RequestsList';
export default function Friends() {
  const {t} = useLanguage();
  return(
    <Pressable onPress={Keyboard.dismiss}>
      <ScrollView contentContainerClassName='px-6 pt-14 gap-1 pb-20'>
          <AddFriends />
          <View className="w-full h-[2px] bg-gray-600  my-3"/>
          <RequestsList />
          <View className="w-full h-[2px] bg-gray-600 my-3"/>
          <FriendList />
          <Pressable onPress={async () => await shareAppInvitation({text: t('Friend_Invite_Message'), url: "https://www.youtube.com/shorts/Uzf0pmVF1hY", title: t('Friend_Invite_Title')})}
           className="mt-3 self-center flex-row gap-4 py-3 px-7 justify-start items-center w-full rounded-2xl
        bg-[#007bff] active:opacity-50">
            <AntDesign name="link" size={24} color="white" />
            <Text className="font-bold text-white text-lg">{t('Invite_Friends')}</Text>
          </Pressable>
      </ScrollView>
    </Pressable>
  );
};
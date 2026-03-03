import { useUserData } from '@/context/UserContext';
import Entypo from '@expo/vector-icons/Entypo';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Tabs } from "expo-router";
import { Image, View } from 'react-native';

const FriendsIcon = ({ color, size }: { color: string; size: number }) => {
  return <FontAwesome5 name="user-friends" size={size} color={color}/>;
}
const HomeIcon = ({ color, size }: { color: string; size: number }) => {
  return <Entypo name="home" size={size} color={color} />;
}
const ProfileIcon = ({size}: {size: number}) => {
  const { datosUsuario } = useUserData();
  return <Image 
        source={{ uri: datosUsuario?.photourl }}
        alt="User's profile picture"
        className='rounded-full'
        style={{ width: size, height: size }}
        ></Image>;
}
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{tabBarBackground: () => (
        <View className="bg-black/90 " style={{ flex: 1 }} />
      ),tabBarActiveTintColor: "blue", headerShown: false, sceneStyle: { backgroundColor: "transparent" }, tabBarInactiveTintColor: "white", tabBarStyle: {paddingTop: 7, shadowOpacity: 0,elevation:0, borderTopWidth: 0, position: 'absolute', height:60} }}>
      <Tabs.Screen name="index" options={{title: "Home", tabBarShowLabel: false, tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} /> }} />
      <Tabs.Screen name="friends" options={{ title: "Friends",  tabBarShowLabel: false, tabBarIcon: ({ color, size }) => <FriendsIcon color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile",  tabBarShowLabel: false,tabBarIcon: ( {size} ) => <ProfileIcon size={size * 1.2} /> }} />
    </Tabs>
  );
}

import { useAuth } from "@/context/AuthContext";
import { useFriends } from "@/context/FriendsContext";
import { useLanguage } from "@/context/LanguageContext";
import { db, storage } from "@/FirebaseConfig";
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, Text, View } from "react-native";
import ProfileStats from "./ProfileStats";
interface ProfileProps {
  datosUsuario: any;
  racha: number;
  postsNumber: number;
}
export default function Profile({ datosUsuario, racha, postsNumber }: ProfileProps) {
  const router = useRouter();
  const {t} = useLanguage();
  const { user} = useAuth(); 
  const [uploading, setUploading] = useState<boolean>(false);
  const { amigos } = useFriends(); 
  const [toChange, setToChange] = useState(false);
  const [canChange, setCanChange] = useState(true);
  useEffect(() => {
      if(datosUsuario.uid !== user?.uid) return;
      setCanChange(!datosUsuario?.photoupdated || (Date.now() - datosUsuario.photoupdated.getTime()) > 3 * 24 * 60 * 60 * 1000);
  }, [datosUsuario, user]);
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Permission to access the media library is required.');
    return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedUri = result.assets[0].uri;
      void uploadImageToFirebase(selectedUri);
    }
  };

  const uploadImageToFirebase = async (uri: string) => {
    setUploading(true);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const fileName = `${datosUsuario.uid}.jpg`;
      const storageRef = ref(storage, `profile_pics/${fileName}`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      const batch = writeBatch(db);
      console.log('URL obtenida:', downloadURL);
      // Actualizar la URL en el documento del usuario
      const userRef = doc(db, 'USUARIOS', datosUsuario.uid);
      batch.update(userRef, { photourl: downloadURL, photoupdated: serverTimestamp() });
      // Actualizar el update de amigos
      amigos.forEach((amigo) => {
          const friendGraphRef = doc(db, 'USUARIOS', amigo.uid, 'relationships', 'social_graph');
          batch.update(friendGraphRef, {
              [`${datosUsuario.uid}.photourl`]: downloadURL
          });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error en subida:", error);
    } finally {
      setUploading(false);
    }
  };
  return (
    <View className="flex-col items-center gap-5">
    <View className="flex-1 flex-row items-start">
      {datosUsuario?.uid === user?.uid ? 
        <Pressable onPress={toChange ? (canChange ? pickImage : null) : (() => { setToChange(true); setTimeout(() => setToChange(false), 4000); })}
        className="active:opacity-50 size-28 mr-4 rounded-full items-center justify-center bg-white/20"
        >
        {uploading ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : 
        <Image source={{uri: datosUsuario?.photourl }} alt="User's profile picture" className="size-28 rounded-full"/>
        }

      </Pressable> :
      <Image source={{uri: datosUsuario?.photourl }} alt="User's profile picture" className="size-28 mr-4 rounded-full"/>
      }

      {/* Contenedor de la info */}
      <View className="flex-1 items-start mt-2 rounded-xl gap-2 justify-center pl-3">
        <View className="flex-row justify-between w-full items-center py-1">
          <Text className="font-bold text-2xl text-white rounded-2xl  self-start">{datosUsuario?.username}</Text>
          {datosUsuario?.uid === user?.uid ? 
          <Pressable onPress={() => router.push('/settings/settingsscreen')}>
            <Ionicons name="settings-outline" size={24} color="white" />
          </Pressable> : null}  
        </View>
        {/* Contenedor de la información secundaria */}
        <View className="flex-row gap-10 w-full">
          <ProfileStats title={t('Streak')} stat={racha.toString()} />
          <ProfileStats title={t('Posts')} stat={postsNumber.toString()} />
          <ProfileStats title={t('Friends')} stat="8" />
        </View>
      </View>
      </View>
      {toChange && <Text className={`${canChange ? 'text-yellow-500 ' : 'text-red-500'} text-sm text-center`}>{canChange ? t('Warning_Profile_Pic_Delay') : t('Delay_Profile_Pic_Change')}</Text>}
    </View>
  );
}
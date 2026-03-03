import { useCachedUsers } from '@/context/CachedUserContext';
import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text } from 'react-native';
import BadgeContainer from '../components/ProfileComponents/BadgeContainer';
import FijadosComponent from '../components/ProfileComponents/FijadosComponent';
import LastPost from '../components/ProfileComponents/LastPost';
import ProfileBigTag from '../components/ProfileComponents/ProfileBigTag';
import BadgeContainerSkeleton from '../components/skeletons/BadgeContainerSkeleton';
import ProfileBigTagSkeleton from '../components/skeletons/ProfileBigTagSkeleton';
type Params = { id: string };

export default function UserPage() {
  const { id } = useLocalSearchParams<Params>();
  const targetUid = Array.isArray(id) ? id[0] : id;
  const { getProfile, cachedUsers } = useCachedUsers();
  const userState = cachedUsers[targetUid];
  const loading = userState?.loading ?? true; 
  const datosUsuario = userState?.datosUsuario;
  const racha = userState?.racha || 0;
  useEffect(() => {
    if (targetUid) {
      getProfile(targetUid);
    }
  }, [targetUid]);
  return (
    <ScrollView contentContainerClassName="px-4 pt-8 pb-20 gap-6">
      {loading ?
        <>
        <ProfileBigTagSkeleton />
        <BadgeContainerSkeleton />
        <FijadosComponent />
        <LastPost />
        </>
        : (!datosUsuario ? <Text className='text-white text-2xl'>Usuario no encontrado</Text> : 
        <>
        <ProfileBigTag datosUsuario={datosUsuario} racha={racha || 0} postsNumber={datosUsuario?.posts.length || 0} />
        <BadgeContainer badges={datosUsuario.badges || []}  uid={datosUsuario?.uid} />
        </>)}
        
    </ScrollView>
  );
}
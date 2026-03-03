import { useUserData } from "@/context/UserContext";
import { ScrollView } from "react-native";
import BadgeContainer from "../components/ProfileComponents/BadgeContainer";
import FijadosComponent from "../components/ProfileComponents/FijadosComponent";
import LastPost from "../components/ProfileComponents/LastPost";
import ProfileBigTag from "../components/ProfileComponents/ProfileBigTag";
import BadgeContainerSkeleton from "../components/skeletons/BadgeContainerSkeleton";
import ProfileBigTagSkeleton from "../components/skeletons/ProfileBigTagSkeleton";
export default function Profile() {
  const { loading } = useUserData();
  const { datosUsuario, racha, postsNumber } = useUserData();
  return(
    <ScrollView contentContainerClassName="px-4 pt-8 pb-20 gap-6">
        {loading ?
        <>
          <ProfileBigTagSkeleton />
          <BadgeContainerSkeleton />
        </>  
        :<>
          <ProfileBigTag datosUsuario={datosUsuario} racha={racha} postsNumber={postsNumber} />
          <BadgeContainer badges={datosUsuario?.badges || []} uid={datosUsuario?.uid}/>
        </>
        }
        <FijadosComponent />
        <LastPost />
    </ScrollView>
  );
};
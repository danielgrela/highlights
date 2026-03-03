import { ScrollView } from "react-native";
import MainContentPhotos from "../components/HeroComponents/MainContentPhotos";
export default function Home() {
  return(
    <ScrollView contentContainerClassName="p-4 pb-20">
      {/* Los dos botones*/}
      <MainContentPhotos />
    </ScrollView>
  );
};
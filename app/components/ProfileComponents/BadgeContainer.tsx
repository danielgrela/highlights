import { useUserData } from "@/context/UserContext";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import BadgeComponent from "./BadgeComponent";
interface BadgeContainerProps {
  badges: (string | null)[];
  uid?: string;
}

export default function BadgeContainer({ badges, uid }: BadgeContainerProps) {
  const { datosUsuario } = useUserData();
  const badgeColors: string[] = ["red", "blue", "pink", "yellow", "green"];

  const isAllEmpty = !badges || badges.every((badge) => badge === null);
  const isProfileOwner = uid === datosUsuario?.uid;

  if (isProfileOwner) {
    return (
      <Pressable
        className="active:opacity-50 flex-row flex-wrap rounded-lg overflow-hidden justify-center gap-2"
        onPress={() => router.push("/settings/badgessettings")}
      >
        {isAllEmpty ? (
          isProfileOwner ? (
            <BadgeComponent color="gray" text="Crea tu primer badge" />
          ) : null
        ) : (
          badges.map((text, index) => {
            if (text === null) return null;

            return (
              <BadgeComponent
                key={index}
                color={badgeColors[index] || "blue"}
                text={text}
              />
            );
          })
        )}
      </Pressable>
    );
  } else {
    return (
      <View className="flex-row flex-wrap rounded-lg overflow-hidden justify-center gap-2 mt-5">
        {isAllEmpty
          ? null
          : badges.map((text, index) => {
              if (text === null) return null;

              return (
                <BadgeComponent
                  key={index}
                  color={badgeColors[index] || "blue"}
                  text={text}
                />
              );
            })}
      </View>
    );
  }
}

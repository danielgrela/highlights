import { db } from "@/FirebaseConfig";
import {
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { useLanguage } from "./LanguageContext";
import { useUserData } from "./UserContext";

export interface Amigo {
  uid: string;
  name: string;
  photourl: string | null;
  status: "pending_sent" | "pending_received" | "accepted";
  lastUpdated?: any;
}

interface FriendsContextType {
  amigos: Amigo[];
  loadingAmigos: boolean;
  enviarSolicitud: (usernameInput: string) => Promise<void>;
  aceptarSolicitud: (
    friendUid: string,
    friendName: string,
    friendphotourl: string,
  ) => Promise<void>;
  borrarAmigo: (friendUid: string) => Promise<void>;
}

const FriendsContext = createContext<FriendsContextType | undefined>(undefined);
const ROOT_COLL = "USUARIOS"; // Constante global para evitar errores

export const FriendsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [amigos, setAmigos] = useState<Amigo[]>([]);
  const [loadingAmigos, setLoadingAmigos] = useState<boolean>(true);
  const { user } = useAuth();
  const { datosUsuario } = useUserData();
  const { t } = useLanguage();
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    if (user) {
      setLoadingAmigos(true);
      const graphRef = doc(
        db,
        ROOT_COLL,
        user.uid,
        "relationships",
        "social_graph",
      );
      unsubscribe = onSnapshot(
        graphRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const lista: Amigo[] = Object.keys(data)
              .filter((k) => k !== "friendCount")
              .map((key) => ({
                uid: key,
                name: data[key].name || "Usuario",
                photourl: data[key].photourl || null,
                status: data[key].status,
                lastUpdated: data[key].lastUpdated,
              }));
            setAmigos(lista);
          } else {
            setAmigos([]);
          }
          setLoadingAmigos(false);
        },
        (error) => {
          console.error("Error en Snapshot:", error);
          setLoadingAmigos(false);
        },
      );
    } else {
      setAmigos([]);
      setLoadingAmigos(false);
    }
    return () => unsubscribe?.();
  }, [user]);

  const enviarSolicitud = async (usernameInput: string) => {
    if (!user || !datosUsuario) return;
    const targetUsername = usernameInput.trim().toLowerCase();

    if (targetUsername === datosUsuario.username.toLowerCase()) {
      throw new Error(t("cannot_send_request_to_self"));
    }

    try {
      const nombreSnap = await getDoc(doc(db, "NOMBRES", targetUsername));
      if (!nombreSnap.exists()) throw new Error(t("friend_not_found"));

      const targetUid = nombreSnap.data().uid;
      const targetUserSnap = await getDoc(doc(db, ROOT_COLL, targetUid));
      if (!targetUserSnap.exists()) throw new Error(t("profile_not_found"));
      const targetData = targetUserSnap.data();
      const batch = writeBatch(db);

      const myGraphRef = doc(
        db,
        ROOT_COLL,
        user.uid,
        "relationships",
        "social_graph",
      );
      const targetGraphRef = doc(
        db,
        ROOT_COLL,
        targetUid,
        "relationships",
        "social_graph",
      );

      // MI GRAFO: Yo envío (pending_sent)
      batch.set(
        myGraphRef,
        {
          [targetUid]: {
            status: "pending_sent",
            lastUpdated: serverTimestamp(),
            name: targetData.username,
            photourl: targetData.photourl || null,
          },
        },
        { merge: true },
      );

      // GRAFO RECEPTOR: Él recibe (pending_received)
      batch.set(
        targetGraphRef,
        {
          [user.uid]: {
            status: "pending_received",
            lastUpdated: serverTimestamp(),
            name: datosUsuario.username,
            photourl: datosUsuario.photourl || null,
          },
        },
        { merge: true },
      );

      await batch.commit();
    } catch (error) {
      throw error;
    }
  };

  const aceptarSolicitud = async (
    friendUid: string,
    friendName: string,
    friendphotourl: string,
  ) => {
    if (!user || !datosUsuario) return;
    try {
      const batch = writeBatch(db);
      const myRef = doc(
        db,
        ROOT_COLL,
        user.uid,
        "relationships",
        "social_graph",
      );
      const friendRef = doc(
        db,
        ROOT_COLL,
        friendUid,
        "relationships",
        "social_graph",
      );

      // Yo paso de 'pending_received' -> 'accepted'
      batch.set(
        myRef,
        {
          [friendUid]: {
            status: "accepted",
            lastUpdated: serverTimestamp(),
            name: friendName,
            photourl: friendphotourl,
          },
        },
        { merge: true },
      );

      // Mi amigo pasa de 'pending_sent' -> 'accepted'
      batch.set(
        friendRef,
        {
          [user.uid]: {
            status: "accepted",
            lastUpdated: serverTimestamp(),
            name: datosUsuario.username,
            photourl: datosUsuario.photourl || null,
          },
        },
        { merge: true },
      );

      await batch.commit();
    } catch (error) {
      throw error;
    }
  };

  const borrarAmigo = async (friendUid: string) => {
    if (!user) return;
    try {
      const batch = writeBatch(db);
      const myRef = doc(
        db,
        ROOT_COLL,
        user.uid,
        "relationships",
        "social_graph",
      );
      const friendRef = doc(
        db,
        ROOT_COLL,
        friendUid,
        "relationships",
        "social_graph",
      );

      batch.update(myRef, { [friendUid]: deleteField() });
      batch.update(friendRef, { [user.uid]: deleteField() });

      await batch.commit();
    } catch (error) {
      console.error("Error borrando:", error);
    }
  };

  return (
    <FriendsContext.Provider
      value={{
        amigos,
        loadingAmigos,
        enviarSolicitud,
        aceptarSolicitud,
        borrarAmigo,
      }}
    >
      {children}
    </FriendsContext.Provider>
  );
};

export const useFriends = () => {
  const context = useContext(FriendsContext);
  if (context === undefined)
    throw new Error("useFriends debe ser usado dentro de FriendsProvider");
  return context;
};

import { db } from "@/FirebaseConfig";
import { DatosUsuario } from "@/types";
import { doc, onSnapshot, Timestamp } from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const UserContext = createContext<UserContextType | undefined>(undefined);

export interface UserContextType {
  datosUsuario: DatosUsuario | null;
  racha: number;
  loading: boolean;
  postsNumber: number;
}

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [datosUsuario, setDatosUsuario] = useState<DatosUsuario | null>(null);
  const [racha, setRacha] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const { user } = useAuth();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (user) {
      setLoading(true);
      const userDocRef = doc(db, "USUARIOS", user.uid);

      unsubscribe = onSnapshot(
        userDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const postsRaw = Array.isArray(data.posts) ? data.posts : [];
            const mappedData: DatosUsuario = {
              uid: user.uid,
              username: data.username || "NAME NOT FOUND",
              created:
                data.created instanceof Timestamp
                  ? data.created.toDate()
                  : new Date(),
              badges: Array.isArray(data.badges) ? data.badges.slice(0, 5) : [],
              posts: postsRaw,
              photourl:
                data.photourl ||
                "https://th.bing.com/th/id/R.5c6369751090deec8fdc4b34b6fe5c45?rik=7FcBx1WtoSGfWg&pid=ImgRaw&r=0",
              badgesupdated:
                data.badgesupdated instanceof Timestamp
                  ? data.badgesupdated.toDate()
                  : undefined,
              photoupdated:
                data.photoupdated instanceof Timestamp
                  ? data.photoupdated.toDate()
                  : undefined,
            };
            setDatosUsuario(mappedData);
            const rachaCalculada = calcularRacha(postsRaw);
            setRacha(rachaCalculada);
          } else {
            setDatosUsuario(null);
            setRacha(0);
          }
          setLoading(false);
        },
        (error) => {
          console.error("Error en onSnapshot:", error);
          setLoading(false);
        },
      );
    } else {
      setDatosUsuario(null);
      setLoading(false);
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user]);

  return (
    <UserContext.Provider
      value={{
        datosUsuario,
        loading,
        racha,
        postsNumber: datosUsuario?.posts.length || 0,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
const calcularRacha = (posts: any[]): number => {
  if (!posts || !Array.isArray(posts) || posts.length === 0) return 0;
  const obtenerFechaString = (fecha: Date) => {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, "0");
    const day = String(fecha.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const fechasPosts = new Set<string>();
  posts.forEach((item) => {
    let fechaObj: Date | null = null;
    if (item && typeof item.toDate === "function") {
      fechaObj = item.toDate();
    } else if (item instanceof Date) {
      fechaObj = item;
    }
    if (fechaObj) {
      fechasPosts.add(obtenerFechaString(fechaObj));
    }
  });
  const hoy = new Date();
  const ayer = new Date(hoy);
  ayer.setDate(hoy.getDate() - 1);
  const stringAyer = obtenerFechaString(ayer);
  if (!fechasPosts.has(stringAyer)) {
    if (!fechasPosts.has(obtenerFechaString(hoy))) return 1;
    else return 0;
  }
  let racha = 0;
  let fechaChequeo = new Date(ayer);
  while (true) {
    const stringChequeo = obtenerFechaString(fechaChequeo);
    if (fechasPosts.has(stringChequeo)) {
      racha++;
      fechaChequeo.setDate(fechaChequeo.getDate() - 1);
    } else {
      break;
    }
  }
  return racha;
};
export const useUserData = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUserData debe ser usado dentro de un UserProvider");
  }
  return context;
};

import { db } from "@/FirebaseConfig";
import { DatosUsuario } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, Timestamp } from "firebase/firestore";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useFriends } from "./FriendsContext";

interface CachedDataWrapper {
  datosUsuario: DatosUsuario;
  racha: number;
  lastUpdatedLocal: number;
}

interface UserDataFull {
  datosUsuario: DatosUsuario;
  racha: number;
  loading: boolean;
}

interface CachedUsersContextType {
  cachedUsers: Record<string, UserDataFull>;
  getProfile: (targetUid: string) => Promise<void>;
}

const CachedUsersContext = createContext<CachedUsersContextType | undefined>(
  undefined,
);

// URL por defecto
const DEFAULT_PHOTO =
  "https://th.bing.com/th/id/R.5c6369751090deec8fdc4b34b6fe5c45?rik=7FcBx1WtoSGfWg&pid=ImgRaw&r=0";

// Calcular la racha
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
    } else if (item && item.seconds) {
      fechaObj = new Date(item.seconds * 1000);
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

export const CachedUsersProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [cachedUsers, setCachedUsers] = useState<Record<string, UserDataFull>>(
    {},
  );
  const { amigos } = useFriends();

  useEffect(() => {
    if (!amigos || amigos.length === 0) return;

    setCachedUsers((prevCache) => {
      let hasChanges = false;
      const nextCache = { ...prevCache };

      amigos.forEach((amigo) => {
        // Obtenemos el usuario si ya está en caché
        const cachedUser = nextCache[amigo.uid];

        // Solo se si existe en caché y NO está cargando
        if (cachedUser && !cachedUser.loading && cachedUser.datosUsuario) {
          const currentPhotoCache = cachedUser.datosUsuario.photourl;
          const latestPhotoFriend = amigo.photourl || DEFAULT_PHOTO;

          // Si son diferentes, actualizamos
          if (currentPhotoCache !== latestPhotoFriend) {
            console.log(`[Cache Sync] Actualizando foto para ${amigo.name}`);
            hasChanges = true;

            const newDatosUsuario = {
              ...cachedUser.datosUsuario,
              photourl: latestPhotoFriend,
            };

            nextCache[amigo.uid] = {
              ...cachedUser,
              datosUsuario: newDatosUsuario,
            };

            const cacheKey = `user_profile_${amigo.uid}`;
            const dataToCache: CachedDataWrapper = {
              datosUsuario: newDatosUsuario,
              racha: cachedUser.racha,
              lastUpdatedLocal: Date.now(),
            };
            AsyncStorage.setItem(cacheKey, JSON.stringify(dataToCache)).catch(
              (err) => console.error("Error actualizando cache foto:", err),
            );
          }
        }
      });
      return hasChanges ? nextCache : prevCache;
    });
  }, [amigos]);

  const getProfile = useCallback(
    async (targetUid: string) => {
      setCachedUsers((prev) => ({
        ...prev,
        [targetUid]: { ...prev[targetUid], loading: true },
      }));

      try {
        const amigoInfo = amigos.find((a) => a.uid === targetUid);
        const remoteLastUpdated = amigoInfo?.lastUpdated?.toMillis
          ? amigoInfo.lastUpdated.toMillis()
          : 0;

        const cacheKey = `user_profile_${targetUid}`;
        const cachedString = await AsyncStorage.getItem(cacheKey);

        let shouldUseCache = false;
        let cachedWrapper: CachedDataWrapper | null = null;

        if (cachedString) {
          cachedWrapper = JSON.parse(cachedString);
          if (cachedWrapper && cachedWrapper.datosUsuario) {
            cachedWrapper.datosUsuario.created = new Date(
              cachedWrapper.datosUsuario.created,
            );
          }

          if (
            cachedWrapper &&
            cachedWrapper.lastUpdatedLocal > remoteLastUpdated
          ) {
            shouldUseCache = true;
          }
        }

        if (shouldUseCache && cachedWrapper) {
          console.log(`[Cache] Usando datos locales para ${targetUid}`);
          let finalData = cachedWrapper!.datosUsuario;
          if (
            amigoInfo &&
            amigoInfo.photourl &&
            amigoInfo.photourl !== finalData.photourl
          ) {
            finalData.photourl = amigoInfo.photourl;
          }

          setCachedUsers((prev) => ({
            ...prev,
            [targetUid]: {
              datosUsuario: finalData,
              racha: cachedWrapper!.racha,
              loading: false,
            },
          }));
        } else {
          console.log(`[Firestore] Descargando datos para ${targetUid}`);
          const userDocRef = doc(db, "USUARIOS", targetUid);
          const snapshot = await getDoc(userDocRef);

          if (snapshot.exists()) {
            const data = snapshot.data();
            const postsRaw = Array.isArray(data.posts) ? data.posts : [];

            let badgesSeguros: any[] = [];
            if (Array.isArray(data.badges)) {
              badgesSeguros = data.badges.slice(0, 5);
            } else if (data.badges && typeof data.badges === "object") {
              badgesSeguros = Object.keys(data.badges).slice(0, 5);
            }

            const mappedData: DatosUsuario = {
              uid: targetUid,
              username: amigoInfo?.name || "NAME NOT FOUND",
              created:
                data.created instanceof Timestamp
                  ? data.created.toDate()
                  : new Date(),
              badges: badgesSeguros,
              posts: postsRaw,
              photourl: amigoInfo?.photourl || DEFAULT_PHOTO,
            };

            const rachaCalculada = calcularRacha(postsRaw);

            setCachedUsers((prev) => ({
              ...prev,
              [targetUid]: {
                datosUsuario: mappedData,
                racha: rachaCalculada,
                loading: false,
              },
            }));

            const dataToCache: CachedDataWrapper = {
              datosUsuario: mappedData,
              racha: rachaCalculada,
              lastUpdatedLocal: Date.now(),
            };
            await AsyncStorage.setItem(cacheKey, JSON.stringify(dataToCache));
          } else {
            setCachedUsers((prev) => ({
              ...prev,
              [targetUid]: {
                datosUsuario: null as any,
                racha: 0,
                loading: false,
              },
            }));
          }
        }
      } catch (error) {
        console.error("Error obteniendo perfil:", error);
        setCachedUsers((prev) => ({
          ...prev,
          [targetUid]: { ...prev[targetUid], loading: false },
        }));
      }
    },
    [amigos],
  );

  return (
    <CachedUsersContext.Provider value={{ cachedUsers, getProfile }}>
      {children}
    </CachedUsersContext.Provider>
  );
};

export const useCachedUsers = () => {
  const context = useContext(CachedUsersContext);
  if (!context)
    throw new Error("useCachedUsers debe usarse dentro de CachedUsersProvider");
  return context;
};

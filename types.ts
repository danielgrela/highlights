
export interface DatosUsuario {
  uid: string;
  username: string;
  created: Date;
  badges: string[];
  posts: Date[];
  photourl: string;
  badgesupdated?: Date;
  photoupdated?: Date;
}
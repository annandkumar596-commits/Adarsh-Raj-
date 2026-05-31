import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, getDocs, collection, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Detect if firebase is properly configured in the applet
const isFirebaseReal = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "mock_api_key_to_allow_build";

let app: any;
let db: any;
let auth: any;

if (isFirebaseReal) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);
  } catch (error) {
    console.error("Failed to initialize real Firebase:", error);
  }
}

export { db, auth };

// Check connection to Firestore as requested by raw Skill guidelines
async function testConnection() {
  if (isFirebaseReal && db) {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      console.log("Firebase connection established successfully.");
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration or network status.");
      }
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentAuth = auth;
  const user = currentAuth?.currentUser;
  
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid,
      email: user?.email,
      emailVerified: user?.emailVerified,
      isAnonymous: user?.isAnonymous,
      tenantId: user?.tenantId,
      providerInfo: user?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User Profile interface
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  gender: string;
  rashi: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  remindersEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// Saved Kundli design
export interface SavedKundli {
  id: string;
  userId: string;
  boyName: string;
  boyRashi: string;
  boyNakshatra?: string;
  girlName: string;
  girlRashi: string;
  girlNakshatra?: string;
  matchScore: number;
  matchReport: string;
  createdAt: string;
}

// In-Memory/LocalStorage Local Database fallback engine in case Firebase is not connected yet
class LocalDataStore {
  private getStorage<T>(key: string, def: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : def;
    } catch {
      return def;
    }
  }

  private setStorage<T>(key: string, val: T) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn("Storage limits reached", e);
    }
  }

  // Auth local fallback
  getCurrentUser(): { uid: string; displayName: string; email: string } | null {
    const defaultUser = { uid: "guest_astrologer", displayName: "अतिथि उपयोगकर्ता", email: "guest@vediccalendar.in" };
    return this.getStorage<{ uid: string; displayName: string; email: string } | null>("local_user", defaultUser);
  }

  setCurrentUser(user: { uid: string; displayName: string; email: string } | null) {
    this.setStorage("local_user", user);
  }

  // Profile data
  getProfile(uid: string): UserProfile {
    const defaultProfile: UserProfile = {
      uid,
      displayName: uid === "guest_astrologer" ? "अतिथि उपयोगकर्ता" : "वैदिक जिज्ञासु",
      email: uid === "guest_astrologer" ? "guest@vediccalendar.in" : "user@vediccalendar.in",
      gender: "पुरुष",
      rashi: "मेष (Aries)",
      birthDate: "1998-05-15",
      birthTime: "08:30",
      birthPlace: "नई दिल्ली",
      remindersEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return this.getStorage<UserProfile>(`profile_${uid}`, defaultProfile);
  }

  saveProfile(profile: UserProfile) {
    this.setStorage(`profile_${profile.uid}`, profile);
  }

  // Saved Kundlis list
  getSavedKundlis(userId: string): SavedKundli[] {
    return this.getStorage<SavedKundli[]>(`kundlis_${userId}`, []);
  }

  saveKundli(userId: string, item: SavedKundli) {
    const list = this.getSavedKundlis(userId);
    // Overwrite or append
    const idx = list.findIndex(k => k.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    this.setStorage(`kundlis_${userId}`, list);
  }

  deleteKundli(userId: string, id: string) {
    const list = this.getSavedKundlis(userId);
    const filtered = list.filter(k => k.id !== id);
    this.setStorage(`kundlis_${userId}`, filtered);
  }
}

export const localStore = new LocalDataStore();

// Dynamic wrappers that choose Firebase when available, or Fallback Local Database
export async function dbGetUserProfile(uid: string): Promise<UserProfile> {
  if (isFirebaseReal && db && uid && uid !== "guest_astrologer") {
    const path = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
    }
  }
  return localStore.getProfile(uid);
}

export async function dbSaveUserProfile(profile: UserProfile): Promise<void> {
  profile.updatedAt = new Date().toISOString();
  if (isFirebaseReal && db && profile.uid && profile.uid !== "guest_astrologer") {
    const path = `users/${profile.uid}`;
    try {
      await setDoc(doc(db, "users", profile.uid), profile);
      return;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }
  localStore.saveProfile(profile);
}

export async function dbGetSavedKundlis(userId: string): Promise<SavedKundli[]> {
  if (isFirebaseReal && db && userId && userId !== "guest_astrologer") {
    const path = `users/${userId}/saved_kundlis`;
    try {
      const snap = await getDocs(collection(db, "users", userId, "saved_kundlis"));
      const list: SavedKundli[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as SavedKundli);
      });
      return list;
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
    }
  }
  return localStore.getSavedKundlis(userId);
}

export async function dbSaveKundli(userId: string, kundli: SavedKundli): Promise<void> {
  if (isFirebaseReal && db && userId && userId !== "guest_astrologer") {
    const path = `users/${userId}/saved_kundlis/${kundli.id}`;
    try {
      await setDoc(doc(db, "users", userId, "saved_kundlis", kundli.id), kundli);
      return;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }
  localStore.saveKundli(userId, kundli);
}

// Google PopUp Sign In
export async function signInGoogle(): Promise<{ uid: string; displayName: string; email: string } | null> {
  if (isFirebaseReal && auth) {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        return {
          uid: result.user.uid,
          displayName: result.user.displayName || "उपयोगकर्ता",
          email: result.user.email || ""
        };
      }
    } catch (error) {
      console.error("Google popup error:", error);
    }
  }
  
  // Simulation sign-in for frictionless quick login
  const randomId = "user_" + Math.random().toString(36).substr(2, 9);
  const guest = { uid: randomId, displayName: "वैदिक जिज्ञासु", email: "jigyasu@vediccalendar.in" };
  localStore.setCurrentUser(guest);
  return guest;
}

// Sign out
export async function logoutUser(): Promise<void> {
  if (isFirebaseReal && auth) {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Signout error:", error);
    }
  }
  localStore.setCurrentUser(null);
}

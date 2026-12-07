"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { usePathname } from "next/navigation";
import type { UserProfile } from "@/types/user";
import { useSupabase } from "./SupabaseProvider";
import { getSupabaseAuthStorageKey } from "./clients";

interface AuthContextValue {
  user: UserProfile | null;
  authUser: SupabaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { db } = useSupabase();
  const pathname = usePathname();
  const region = pathname.split("/")[1] || "de";
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadProfile = async (supabaseUser: SupabaseUser | null) => {
      if (!active) return;
      setAuthUser(supabaseUser);

      if (!supabaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const { data, error } = await db
        .from("users")
        .select("uid, email, name, role, createdAt, lastLogin, avatarUrl, assignedProfiles")
        .eq("uid", supabaseUser.id)
        .maybeSingle();

      if (!active) return;
      if (error) {
        console.error("Failed to load the signed-in user's profile:", error);
        setUser(null);
      } else if (data) {
        setUser({
          ...data,
          uid: supabaseUser.id,
          email: data.email || supabaseUser.email || "",
        } as UserProfile);
      } else {
        console.error(
          "The signed-in user has no profile row. Apply the Supabase schema before signing in.",
        );
        setUser(null);
      }
      setLoading(false);
    };

    void db.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Failed to restore the Supabase session:", error);
        setLoading(false);
        return;
      }
      void loadProfile(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((_event, session) => {
      void loadProfile(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [db]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    [db],
  );

  const signOut = useCallback(async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      if (error.name !== "AuthSessionMissingError") throw error;

      const storageKey = getSupabaseAuthStorageKey();
      window.localStorage.removeItem(storageKey);
      window.localStorage.removeItem(`${storageKey}-code-verifier`);
    }

    setAuthUser(null);
    setUser(null);
    window.location.href = `/${region}/login`;
  }, [db, region]);

  const value = useMemo(
    () => ({ user, authUser, loading, signIn, signOut }),
    [user, authUser, loading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

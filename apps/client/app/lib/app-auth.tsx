"use client";

import { useAuth as useClerkAuth } from "@clerk/nextjs";
import { createContext, useContext, type ReactNode } from "react";

export type AppAuthRole = "student" | "admin";

type AppAuthValue = {
  getToken: () => Promise<string | null>;
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
};

type AppAuthMode = "clerk" | "demo" | "disabled";

type AppAuthState =
  | { mode: "clerk"; value: AppAuthValue }
  | { mode: "demo" }
  | { mode: "disabled" };

const AppAuthContext = createContext<AppAuthState | null>(null);

export function getDemoUserId(role: AppAuthRole = "student") {
  if (role === "admin") {
    return process.env.NEXT_PUBLIC_DEMO_ADMIN_ID ?? "demo-admin";
  }
  return process.env.NEXT_PUBLIC_DEMO_STUDENT_ID ?? "demo-student";
}

function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const { getToken, isLoaded, isSignedIn, userId } = useClerkAuth();
  const value: AppAuthValue = {
    getToken: () => getToken(),
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    userId: userId ?? null,
  };

  return (
    <AppAuthContext.Provider value={{ mode: "clerk", value }}>
      {children}
    </AppAuthContext.Provider>
  );
}

export function AppAuthProvider({
  children,
  mode,
}: {
  children: ReactNode;
  mode: AppAuthMode;
}) {
  if (mode === "disabled" || mode === "demo") {
    return (
      <AppAuthContext.Provider value={{ mode }}>
        {children}
      </AppAuthContext.Provider>
    );
  }

  return <ClerkAuthBridge>{children}</ClerkAuthBridge>;
}

export function useAppAuth(role: AppAuthRole = "student") {
  const auth = useContext(AppAuthContext);
  if (!auth) {
    throw new Error("The Student auth provider is missing.");
  }

  if (auth.mode === "disabled") {
    return {
      getToken: async () => null,
      isLoaded: true,
      isSignedIn: false,
      userId: null,
    };
  }

  if (auth.mode === "demo") {
    const userId = getDemoUserId(role);
    return {
      getToken: async () => `demo:${role}:${userId}`,
      isLoaded: true,
      isSignedIn: true,
      userId,
    };
  }

  return auth.value;
}

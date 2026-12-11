"use client";

import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
} from "react";
import { useAuth as useClerkAuth } from "@clerk/nextjs";

export type AppAuthRole = "student" | "admin";

type AppAuthContextValue =
  | { mode: "demo" }
  | { mode: "clerk"; auth: ReturnType<typeof useClerkAuth> };

const AppAuthContext = createContext<AppAuthContextValue | null>(null);

export function getDemoUserId(role: AppAuthRole = "admin") {
  if (role === "admin") {
    return process.env.NEXT_PUBLIC_DEMO_ADMIN_ID ?? "demo-admin";
  }
  return process.env.NEXT_PUBLIC_DEMO_STUDENT_ID ?? "demo-student";
}

function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const auth = useClerkAuth();
  return createElement(
    AppAuthContext.Provider,
    { value: { mode: "clerk", auth } },
    children,
  );
}

export function AppAuthProvider({
  children,
  mode,
}: {
  children: ReactNode;
  mode: "clerk" | "demo";
}) {
  if (mode === "demo") {
    return createElement(
      AppAuthContext.Provider,
      { value: { mode: "demo" } },
      children,
    );
  }
  return createElement(ClerkAuthBridge, null, children);
}

export function useAppAuth(role: AppAuthRole = "admin") {
  const authContext = useContext(AppAuthContext);
  if (!authContext) {
    throw new Error("useAppAuth must be used within AppAuthProvider.");
  }

  if (authContext.mode === "demo") {
    const userId = getDemoUserId(role);
    return {
      getToken: async () => `demo:${role}:${userId}`,
      isLoaded: true,
      isSignedIn: true,
      userId,
    };
  }

  return authContext.auth;
}

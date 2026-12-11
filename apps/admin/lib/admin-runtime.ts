import "server-only";
import {
  isAuthenticationDisabled,
  isClerkKeyPairAllowed,
} from "./clerk-config";
import { isLocalDemoModeEnabled } from "./demo-mode";

export { isClerkKeyPairAllowed } from "./clerk-config";
export { isAuthenticationDisabled } from "./clerk-config";
export { isLocalDemoModeEnabled } from "./demo-mode";

export function configuredAdminIds(): string[] {
  return (
    process.env.CLERK_ADMIN_USER_IDS ??
    (isLocalDemoModeEnabled() ? "demo-admin" : "")
  )
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export function clerkAdminIsConfigured(): boolean {
  if (isAuthenticationDisabled()) return false;

  return Boolean(
    (isClerkKeyPairAllowed(
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      process.env.CLERK_SECRET_KEY,
    ) || isLocalDemoModeEnabled()) && configuredAdminIds().length > 0,
  );
}

export function isAdminUser(userId: string): boolean {
  return configuredAdminIds().includes(userId);
}

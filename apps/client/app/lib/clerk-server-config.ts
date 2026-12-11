import "server-only";
import { isLocalDemoModeEnabled } from "./demo-mode";
import {
  getClerkDeploymentEnvironment,
  isAuthenticationDisabled,
  isClerkKeyPairAllowed,
} from "./clerk-config";

export function isClientClerkConfigured(): boolean {
  if (isAuthenticationDisabled()) return false;

  return (
    isClerkKeyPairAllowed(
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      process.env.CLERK_SECRET_KEY,
      getClerkDeploymentEnvironment(),
    ) || isLocalDemoModeEnabled()
  );
}

import "server-only";
import { isLocalDemoModeEnabled } from "./demo-mode";
import {
  getClerkDeploymentEnvironment,
  isClerkKeyPairAllowed,
} from "./clerk-config";

export function isClientClerkConfigured(): boolean {
  return (
    isClerkKeyPairAllowed(
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      process.env.CLERK_SECRET_KEY,
      getClerkDeploymentEnvironment(),
    ) || isLocalDemoModeEnabled()
  );
}

import { getClerkDeploymentEnvironment } from "./clerk-config";

export function isLocalDemoModeEnabled(
  environment = getClerkDeploymentEnvironment(),
): boolean {
  return (
    environment === "development" &&
    (process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
      !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
  );
}

export type ClerkDeploymentEnvironment =
  | "production"
  | "preview"
  | "development";

export function isAuthenticationDisabled(
  authMode = process.env.AUTH_MODE,
): boolean {
  return authMode === "disabled";
}

export function getClerkDeploymentEnvironment(
  vercelEnv = process.env.VERCEL_ENV,
  nodeEnv = process.env.NODE_ENV,
): ClerkDeploymentEnvironment {
  if (
    vercelEnv === "production" ||
    vercelEnv === "preview" ||
    vercelEnv === "development"
  ) {
    return vercelEnv;
  }
  return nodeEnv === "production" ? "production" : "development";
}

export function isClerkKeyPairAllowed(
  publishableKey: string | undefined,
  secretKey: string | undefined,
  environment = getClerkDeploymentEnvironment(),
): boolean {
  const publishableMode = publishableKey?.match(/^pk_(test|live)_.+/)?.[1];
  const secretMode = secretKey?.match(/^sk_(test|live)_.+/)?.[1];

  if (!publishableMode || publishableMode !== secretMode) return false;
  return environment !== "production" || publishableMode === "live";
}

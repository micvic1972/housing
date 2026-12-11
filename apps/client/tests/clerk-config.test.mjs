import assert from "node:assert/strict";
import test from "node:test";
import {
  getClerkDeploymentEnvironment,
  isAuthenticationDisabled,
  isClerkKeyPairAllowed,
} from "../app/lib/clerk-config.ts";
import { isLocalDemoModeEnabled } from "../app/lib/demo-mode.ts";

test("production accepts only a matching live Clerk key pair", () => {
  assert.equal(
    isClerkKeyPairAllowed("pk_live_public", "sk_live_secret", "production"),
    true,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_test_public", "sk_test_secret", "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_live_public", "sk_test_secret", "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_test_public", "sk_live_secret", "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_live_", "sk_live_", "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed(undefined, undefined, "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed(undefined, "sk_live_secret", "production"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_live_public", undefined, "production"),
    false,
  );
});

test("development accepts a matching test pair but rejects mixed or malformed keys", () => {
  assert.equal(
    isClerkKeyPairAllowed("pk_test_public", "sk_test_secret", "development"),
    true,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_live_public", "sk_live_secret", "development"),
    true,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_test_public", "sk_live_secret", "development"),
    false,
  );
  assert.equal(
    isClerkKeyPairAllowed("placeholder", "sk_test_secret", "development"),
    false,
  );
});

test("preview accepts matching development or live key pairs", () => {
  assert.equal(
    isClerkKeyPairAllowed("pk_test_public", "sk_test_secret", "preview"),
    true,
  );
  assert.equal(
    isClerkKeyPairAllowed("pk_live_public", "sk_live_secret", "preview"),
    true,
  );
});

test("Vercel Preview is distinguished from NODE_ENV production", () => {
  assert.equal(getClerkDeploymentEnvironment("preview", "production"), "preview");
  assert.equal(getClerkDeploymentEnvironment("production", "production"), "production");
  assert.equal(getClerkDeploymentEnvironment("", "production"), "production");
});

test("disabled authentication is enabled only by the explicit mode", () => {
  assert.equal(isAuthenticationDisabled("disabled"), true);
  assert.equal(isAuthenticationDisabled("clerk"), false);
  assert.equal(isAuthenticationDisabled(undefined), false);
  assert.equal(isAuthenticationDisabled("DISABLED"), false);
});

test("demo mode is restricted to local development", () => {
  const previous = {
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE,
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  };
  process.env.NEXT_PUBLIC_DEMO_MODE = "true";
  delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  assert.equal(isLocalDemoModeEnabled("development"), true);
  assert.equal(isLocalDemoModeEnabled("preview"), false);
  assert.equal(isLocalDemoModeEnabled("production"), false);

  if (previous.demoMode === undefined) delete process.env.NEXT_PUBLIC_DEMO_MODE;
  else process.env.NEXT_PUBLIC_DEMO_MODE = previous.demoMode;
  if (previous.publishableKey === undefined) {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  } else {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = previous.publishableKey;
  }
});

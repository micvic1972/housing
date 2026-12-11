import assert from "node:assert/strict";
import test from "node:test";
import {
  getClerkDeploymentEnvironment,
  getClerkVerificationKeys,
  isAuthenticationDisabled,
  isLocalDemoModeEnabled,
} from "./clerk-config.js";

test("disabled authentication requires the exact explicit mode", () => {
  assert.equal(isAuthenticationDisabled("disabled"), true);
  assert.equal(isAuthenticationDisabled("clerk"), false);
  assert.equal(isAuthenticationDisabled(undefined), false);
  assert.equal(isAuthenticationDisabled("DISABLED"), false);
});

test("production Clerk verification requires a live secret key", () => {
  assert.deepEqual(
    getClerkVerificationKeys("production", "sk_live_configured", "test-jwt"),
    { secretKey: "sk_live_configured" },
  );
  assert.equal(
    getClerkVerificationKeys("production", "sk_test_configured", "test-jwt"),
    null,
  );
  assert.equal(
    getClerkVerificationKeys("production", undefined, "live-jwt"),
    null,
  );
  assert.equal(getClerkVerificationKeys("production", "sk_live_"), null);
});

test("development may use the test secret or configured JWT public key path", () => {
  assert.deepEqual(
    getClerkVerificationKeys("development", "sk_test_configured"),
    { secretKey: "sk_test_configured" },
  );
  assert.deepEqual(getClerkVerificationKeys("development", undefined, "jwt"), {
    jwtKey: "jwt",
  });
});

test("preview may verify tokens with matching development or live secret keys", () => {
  assert.deepEqual(
    getClerkVerificationKeys("preview", "sk_test_configured"),
    { secretKey: "sk_test_configured" },
  );
  assert.deepEqual(
    getClerkVerificationKeys("preview", "sk_live_configured"),
    { secretKey: "sk_live_configured" },
  );
});

test("Vercel Preview is distinguished from NODE_ENV production", () => {
  assert.equal(getClerkDeploymentEnvironment("preview", "production"), "preview");
  assert.equal(getClerkDeploymentEnvironment("production", "production"), "production");
  assert.equal(getClerkDeploymentEnvironment("", "production"), "production");
});

test("demo mode is restricted to local development", () => {
  const previous = process.env.DEMO_MODE;
  process.env.DEMO_MODE = "true";

  assert.equal(isLocalDemoModeEnabled("development", undefined, undefined), true);
  assert.equal(isLocalDemoModeEnabled("preview", undefined, undefined), false);
  assert.equal(isLocalDemoModeEnabled("production", undefined, undefined), false);

  if (previous === undefined) delete process.env.DEMO_MODE;
  else process.env.DEMO_MODE = previous;
});

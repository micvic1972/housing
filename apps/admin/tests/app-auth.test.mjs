import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToString } = require("react-dom/server");
const Module = require("node:module");
const ts = require("typescript");
const clerkModulePath = require.resolve("@clerk/nextjs");
const layoutPath = new URL("../app/layout.tsx", import.meta.url);
const layoutSource = ts.createSourceFile(
  layoutPath.pathname,
  readFileSync(layoutPath, "utf8"),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const clerkProviderContext = React.createContext(false);
const clerkTestState = {
  auth: null,
  providerRenders: 0,
  useAuthCalls: 0,
};

function recordUseAuthCall() {
  clerkTestState.useAuthCalls += 1;
}

function useAuth() {
  assert.equal(
    React.useContext(clerkProviderContext),
    true,
    "Clerk useAuth must run beneath ClerkProvider",
  );
  recordUseAuthCall();
  return clerkTestState.auth;
}

function ClerkProviderTestDouble({ children, publishableKey }) {
  assert.equal(publishableKey, "pk_test_ZGVsdGEuaG9tZQ==");
  clerkTestState.providerRenders += 1;
  return React.createElement(
    clerkProviderContext.Provider,
    { value: true },
    children,
  );
}

const clerkModule = new Module(clerkModulePath);
clerkModule.filename = clerkModulePath;
clerkModule.loaded = true;
clerkModule.exports = {
  ClerkProvider: ClerkProviderTestDouble,
  useAuth,
};
require.cache[clerkModulePath] = clerkModule;

const { AppAuthProvider, useAppAuth } = require("../lib/app-auth.ts");

const DEMO_TOKEN = "demo:admin:demo-admin";
const CLERK_TOKEN = "clerk-test-token";

function renderAuth(mode, onAuth, withClerkProvider = true) {
  const consumer = React.createElement(AuthConsumer, { onAuth });
  const app = React.createElement(AppAuthProvider, { mode }, consumer);
  const tree =
    mode === "clerk" && withClerkProvider
      ? React.createElement(
          ClerkProviderTestDouble,
          { publishableKey: "pk_test_ZGVsdGEuaG9tZQ==" },
          app,
        )
      : app;

  renderToString(tree);
}

function AuthConsumer({ onAuth }) {
  onAuth(useAppAuth("admin"));
  return null;
}

function resetClerkTestState() {
  clerkTestState.auth = {
    getToken: async () => CLERK_TOKEN,
    isLoaded: true,
    isSignedIn: true,
    userId: "user_test_admin_123",
  };
  clerkTestState.providerRenders = 0;
  clerkTestState.useAuthCalls = 0;
}

function jsxTagName(node) {
  if (
    !node ||
    (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node))
  ) {
    return null;
  }
  const openingElement = ts.isJsxElement(node) ? node.openingElement : node;
  return openingElement.tagName.getText(layoutSource);
}

function jsxMode(node) {
  if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) {
    return null;
  }
  const openingElement = ts.isJsxElement(node) ? node.openingElement : node;
  const modeAttribute = openingElement.attributes.properties.find(
    (attribute) =>
      ts.isJsxAttribute(attribute) && attribute.name.getText(layoutSource) === "mode",
  );
  return modeAttribute?.initializer && ts.isStringLiteral(modeAttribute.initializer)
    ? modeAttribute.initializer.text
    : null;
}

function findJsxElements(root) {
  const elements = [];
  function visit(node) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      elements.push(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(root);
  return elements;
}

function isWithin(ancestor, descendant) {
  for (let node = descendant; node; node = node.parent) {
    if (node === ancestor) return true;
  }
  return false;
}

function findConditionalBranch(sourceFile, conditionName, branchName) {
  let branch;
  function visit(node) {
    if (
      ts.isConditionalExpression(node) &&
      ts.isIdentifier(node.condition) &&
      node.condition.text === conditionName
    ) {
      branch = branchName === "true" ? node.whenTrue : node.whenFalse;
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return branch;
}

test("production Admin layout keeps Clerk and demo auth in their intended branches", () => {
  assert.deepEqual(layoutSource.parseDiagnostics, []);
  const elements = findJsxElements(layoutSource);
  const clerkAuthProvider = elements.find(
    (element) => jsxTagName(element) === "AppAuthProvider" && jsxMode(element) === "clerk",
  );
  const demoAuthProvider = elements.find(
    (element) => jsxTagName(element) === "AppAuthProvider" && jsxMode(element) === "demo",
  );
  assert.ok(clerkAuthProvider, "RootLayout must render AppAuthProvider in Clerk mode");
  assert.ok(demoAuthProvider, "RootLayout must render AppAuthProvider in demo mode");

  const clerkProviderAncestor = [];
  for (let node = clerkAuthProvider.parent; node; node = node.parent) {
    if (jsxTagName(node) === "ClerkProvider") clerkProviderAncestor.push(node);
  }
  assert.equal(
    clerkProviderAncestor.length,
    1,
    "Clerk-mode AppAuthProvider must be nested beneath exactly one ClerkProvider",
  );
  const clerkBranch = findConditionalBranch(layoutSource, "clerkConfigured", "true");
  assert.ok(
    clerkBranch && isWithin(clerkBranch, clerkAuthProvider),
    "Clerk-mode AppAuthProvider must remain in the clerkConfigured branch",
  );

  const demoBranch = findConditionalBranch(layoutSource, "demoMode", "true");
  assert.ok(
    demoBranch && isWithin(demoBranch, demoAuthProvider),
    "Demo-mode AppAuthProvider must remain in the demoMode branch",
  );
  assert.equal(
    elements.some(
      (element) =>
        jsxTagName(element) === "ClerkProvider" && isWithin(demoBranch, element),
    ),
    false,
    "The production demo branch must not render ClerkProvider",
  );
});

test("demo mode preserves demo auth without invoking Clerk auth", async () => {
  resetClerkTestState();
  let auth;

  renderAuth("demo", (value) => {
    auth = value;
  });

  assert.equal(clerkTestState.providerRenders, 0);
  assert.equal(clerkTestState.useAuthCalls, 0);
  assert.equal(auth.isLoaded, true);
  assert.equal(auth.isSignedIn, true);
  assert.equal(auth.userId, process.env.NEXT_PUBLIC_DEMO_ADMIN_ID ?? "demo-admin");
  assert.equal(await auth.getToken(), DEMO_TOKEN);
});

test("Clerk mode forwards identity and token beneath ClerkProvider", async () => {
  resetClerkTestState();
  const expectedAuth = clerkTestState.auth;
  let auth;

  renderAuth("clerk", (value) => {
    auth = value;
  });

  assert.equal(clerkTestState.providerRenders, 1);
  assert.equal(clerkTestState.useAuthCalls, 1);
  assert.equal(auth.isLoaded, true);
  assert.equal(auth.isSignedIn, true);
  assert.equal(auth.userId, "user_test_admin_123");
  assert.equal(auth.getToken, expectedAuth.getToken);
  assert.equal(await auth.getToken(), CLERK_TOKEN);
  assert.equal(clerkTestState.useAuthCalls, 1);
});

test("Clerk mode without ClerkProvider fails at the Clerk hook boundary", () => {
  resetClerkTestState();

  assert.throws(
    () => renderAuth("clerk", () => {}, false),
    /Clerk useAuth must run beneath ClerkProvider/,
  );
  assert.equal(clerkTestState.providerRenders, 0);
  assert.equal(clerkTestState.useAuthCalls, 0);
});

test("useAppAuth reports the documented error without AppAuthProvider", () => {
  assert.throws(
    () => renderToString(React.createElement(AuthConsumer, { onAuth() {} })),
    {
      message: "useAppAuth must be used within AppAuthProvider.",
    },
  );
});

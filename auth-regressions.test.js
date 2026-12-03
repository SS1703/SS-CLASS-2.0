const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

function sourceBetween(startMarker, endMarker) {
  const start = appSource.indexOf(startMarker);
  const end = appSource.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(start, -1, `Missing ${startMarker}`);
  assert.notEqual(end, -1, `Missing ${endMarker}`);
  return appSource.slice(start, end);
}

function loadWithTimeout() {
  const context = vm.createContext({ Promise, setTimeout, clearTimeout });
  const source = sourceBetween(
    "function withTimeout(e,t)",
    "function reviewTest(e)",
  );
  vm.runInContext(`${source}\nthis.withTimeout = withTimeout;`, context);
  return context.withTimeout;
}

test("withTimeout returns a successful login result", async () => {
  const withTimeout = loadWithTimeout();
  assert.equal(
    await withTimeout(Promise.resolve("signed-in"), 30),
    "signed-in",
  );
});

test("withTimeout reports a slow login explicitly", async () => {
  const withTimeout = loadWithTimeout();
  await assert.rejects(
    withTimeout(new Promise(() => {}), 5),
    (error) => error.timeout === true,
  );
});

test("app configures Firebase LOCAL auth persistence", () => {
  assert.ok(
    appSource.includes("auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)"),
    "Expected Firebase LOCAL persistence to be enabled",
  );
});

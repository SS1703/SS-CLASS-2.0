const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function sourceBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(start, -1, `Missing ${startMarker}`);
  assert.notEqual(end, -1, `Missing ${endMarker}`);
  return html.slice(start, end);
}

function loadDeviceId(localStorage) {
  let seed = 0;
  const context = vm.createContext({
    localStorage,
    Uint8Array,
    Array,
    Math,
    console: { warn() {} },
    crypto: {
      getRandomValues(bytes) {
        for (let i = 0; i < bytes.length; i += 1) bytes[i] = ++seed;
      },
    },
  });
  const source = sourceBetween(
    'var _deviceIdMemory = "";',
    "function deviceLabel()",
  );
  vm.runInContext(`${source}\nthis.getDeviceId = getDeviceId;`, context);
  return context.getDeviceId;
}

test("device ID stays stable when browser storage throws", () => {
  const localStorage = {
    getItem() {
      throw new Error("storage unavailable");
    },
    setItem() {
      throw new Error("storage unavailable");
    },
  };
  const getDeviceId = loadDeviceId(localStorage);
  assert.equal(getDeviceId(), getDeviceId());
});

test("device ID persists across an app restart", () => {
  const values = new Map();
  const localStorage = {
    getItem(key) {
      return values.get(key) || null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
  const beforeRestart = loadDeviceId(localStorage)();
  const afterRestart = loadDeviceId(localStorage)();
  assert.equal(afterRestart, beforeRestart);
});

test("an existing device ID is reused instead of rotated", () => {
  const localStorage = {
    getItem(key) {
      return key === "ss_dev_id" ? "DEV-EXISTING" : null;
    },
    setItem() {
      assert.fail("an existing device ID must not be overwritten");
    },
  };
  assert.equal(loadDeviceId(localStorage)(), "DEV-EXISTING");
});

function loadWithTimeout() {
  const context = vm.createContext({ Promise, setTimeout, clearTimeout });
  const source = sourceBetween(
    "function withTimeout(e, t)",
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

test("device lock blocks the UI without signing out the Firebase session", () => {
  const calls = [];
  const elements = {
    app: { classList: { add: (name) => calls.push(`app:${name}`) } },
    home: { classList: { remove: (name) => calls.push(`home:${name}`) } },
  };
  const context = vm.createContext({
    _fastBootId: "STUDENT",
    me: { name: "Student" },
    isT: false,
    stopAll() {
      calls.push("stopAll");
    },
    resetLoginBtns() {
      calls.push("resetLoginBtns");
    },
    $(id) {
      return elements[id];
    },
    msg(message) {
      calls.push(message);
    },
    bootDone() {
      calls.push("bootDone");
    },
  });
  const source = sourceBetween(
    "function showDeviceLocked(message)",
    "function loadStudentAccount(e, t)",
  );
  vm.runInContext(source, context);
  vm.runInContext('showDeviceLocked("locked")', context);
  assert.equal(context.me, null);
  assert.equal(context._fastBootId, "");
  assert.ok(calls.includes("app:hide"));
  assert.ok(calls.includes("home:hide"));
  assert.ok(calls.includes("locked"));
  assert.ok(calls.includes("bootDone"));
});

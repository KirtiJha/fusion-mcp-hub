const globalObject = globalThis;

if (typeof globalObject.self === "undefined") {
  globalObject.self = globalObject;
}

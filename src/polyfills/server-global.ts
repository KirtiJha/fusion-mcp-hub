const globalObject = globalThis as typeof globalThis & Record<string, unknown>;

if (!Reflect.has(globalObject, "self")) {
  Reflect.set(globalObject, "self", globalObject);
}

"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// test/index.ts
var test_exports = {};
__export(test_exports, {
  add: () => add,
  default: () => test_default,
  greet: () => greet
});
module.exports = __toCommonJS(test_exports);
var greet = (name) => {
  return `Hello, ${name}! This is built with my-tsup.`;
};
var add = (a, b) => {
  return a + b;
};
var test_default = {
  greet,
  add,
  version: "1.0.0"
};
if (require.main === module) {
  console.log(greet("World"));
  console.log("2 + 3 =", add(2, 3));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  add,
  greet
});

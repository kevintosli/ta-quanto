import { NativeScriptConfig } from "@nativescript/core";

export default {
  id: "app.taquanto.nativo",
  appPath: "app",
  appResourcesPath: "App_Resources",
  ios: { discardUncaughtJsExceptions: true },
} as NativeScriptConfig;

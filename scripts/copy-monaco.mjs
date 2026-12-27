// Self-host the Monaco editor so it does not depend on a third-party CDN.
import { cpSync, rmSync } from "node:fs";
rmSync("public/monaco", { recursive: true, force: true });
cpSync("node_modules/monaco-editor/min/vs", "public/monaco/vs", { recursive: true });

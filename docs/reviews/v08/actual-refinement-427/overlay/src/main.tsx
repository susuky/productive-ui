import "./lib/runtimeCompatibility";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./components/database-toolbar.css";
import "./apple-theme.css";
import "./workspace-polish.css";
import "./workspace-modern.css";
import "./workspace-continuity.css";
import "./writing-desk.css";
import "./localization-layout.css";
createRoot(document.getElementById("root")!).render(<App />);
if ("serviceWorker" in navigator && import.meta.env.PROD)
  navigator.serviceWorker.register("/sw.js").catch(console.error);

import "./work-surface.css";

import "./writing-room.css";

import "./writer-controls.css";
import "./daily-reading.css";

import "./working-controls.css";

import "./passage-map.css";

import "./daily-index.css";

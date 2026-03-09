// src/main.jsx
// The entry point of your Vite React app.
// This is what runs first — it mounts the App component into the HTML.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import "leaflet/dist/leaflet.css";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ConfigProvider } from "antd";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ConfigProvider
      input={{ className: "h-10" }}
      select={{ className: "h-10" }}
      inputNumber={{ className: "w-full! h-10" }}
      componentSize="large"
    >
      <App />
    </ConfigProvider>
  </StrictMode>
);

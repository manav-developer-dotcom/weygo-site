import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import FaqPage from "./pages/FaqPage.tsx";
import HowItWorksPage from "./pages/HowItWorksPage.tsx";
import EarnFuelPage from "./pages/EarnFuelPage.tsx";
import SafetyPage from "./pages/SafetyPage.tsx";

const path = window.location.pathname.replace(/\/+$/, "") || "/";

function renderRoute() {
  if (path === "/faq") return <FaqPage />;
  if (path === "/how-it-works") return <HowItWorksPage />;
  if (path === "/earn-fuel") return <EarnFuelPage />;
  if (path === "/safety") return <SafetyPage />;
  return <App />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{renderRoute()}</StrictMode>
);

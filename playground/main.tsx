import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { AppShellShowcase, TopNavigationAppShellShowcase } from "./app-shell-preview";
import { AuthShowcase, authPages } from "./auth-block";
import "./playground.css";

const preview = new URLSearchParams(window.location.search).get("preview");
const Page = preview === "app-shell" ? AppShellShowcase
  : preview === "top-navigation-app-shell" ? TopNavigationAppShellShowcase
  : App;

const authPreview = authPages.find(({ href }) => href === "#/blocks/" + preview);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {authPreview ? <AuthShowcase page={authPreview} /> : <Page />}
  </StrictMode>,
);

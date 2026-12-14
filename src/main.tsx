import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/instrument-sans";
import "./styles.css";
import { runIntro } from "./intro";

const admin = /^\/admin\/?$/.test(location.pathname);
const { default: Page } = admin ? await import("./admin/Admin") : await import("./App");
if (admin) document.title = "Administration — Félins & Croquettes";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);

if (!admin) runIntro();

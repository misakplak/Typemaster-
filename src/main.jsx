import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import AdminApp from "./AdminApp.jsx";

const path = window.location.pathname;

ReactDOM.createRoot(document.getElementById("root")).render(
  path.startsWith("/admin") ? <AdminApp /> : <App />
);

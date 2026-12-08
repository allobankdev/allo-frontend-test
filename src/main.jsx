import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { RocketProvider } from "./context/RocketProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <RocketProvider>
        <App />
      </RocketProvider>
    </BrowserRouter>
  </React.StrictMode>
);


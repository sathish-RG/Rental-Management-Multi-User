import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import store from "./redux/app/store";
import App from "./App";
import 'react-toastify/dist/ReactToastify.css';
import "./index.css";
import { FeaturesProvider } from "./context/FeaturesContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <FeaturesProvider>
      <App />
    </FeaturesProvider>
  </Provider>
);

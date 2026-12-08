
import { Routes, Route, Navigate } from "react-router-dom";

import RocketList from "./pages/RocketList";
import RocketDetail from "./pages/RocketDetail";

function App() {
  return (
    <Routes>
      <Route path="/" element={<RocketList />} />

      <Route
        path="/rockets/:id"
        element={<RocketDetail />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

import { Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import { DinosaurDetails } from "./pages/DinosaurDetails";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dino/:name" element={<DinosaurDetails />} />
    </Routes>
  );
}

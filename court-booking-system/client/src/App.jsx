import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import Courts from "./pages/Courts";
import Checkout from "./pages/Checkout";
import BookingHistory from "./pages/BookingHistory";
import FindCourt from "./pages/FindCourt";

function App() {
  return (
    <MainLayout>
      {/* Các route dành cho khách đặt sân ở frontend */}
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/courts" element={<Courts />} />

        <Route path="/checkout" element={<Checkout />} />

        <Route path="/history" element={<BookingHistory />} />

        <Route path="/find-court" element={<FindCourt />} />
      </Routes>
    </MainLayout>
  );
}

export default App;
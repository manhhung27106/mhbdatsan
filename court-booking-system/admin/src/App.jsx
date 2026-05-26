import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import CourtScheduleCalendar from "./pages/CourtScheduleCalendar";
import Courts from "./pages/Courts";
import Pricing from "./pages/Pricing";
import Revenue from "./pages/Revenue";
import Settings from "./pages/Settings";
import AdminLayout from "./layouts/AdminLayout";

function App() {
  return (
    <AdminLayout>
      {/* Các route dành cho màn hình quản trị */}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/courts" element={<Courts />} />
        <Route path="/schedule" element={<CourtScheduleCalendar />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/revenue" element={<Revenue />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </AdminLayout>
  );
}

export default App;

import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ModulePage from "./pages/ModulePage";

function App() {
  return (
    <BrowserRouter>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />

       <Route path="/notes" element={<NotesPage />} />
          <Route path="/assignments" element={<ModulePage module="assignments" />} />
          <Route path="/community" element={<ModulePage module="community" />} />
          <Route path="/events" element={<ModulePage module="events" />} />
          <Route path="/helpdesk" element={<ModulePage module="helpdesk" />} />
          <Route path="/settings" element={<ModulePage module="settings" />} />

          <Route path="*" element={<h1 className="text-2xl font-bold">404 - Page Not Found</h1>} />
        </Routes>
      </DashboardLayout>
    </BrowserRouter>
  );
}

export default App;
import NotesPage from "./pages/NotesPage";
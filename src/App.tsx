import { lazy, Suspense } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { ToastContainer } from "./components/ToastContainer";

const AdminRoutes = lazy(() => import("./routes/AppRoutes"));
const AmbassadorRoutes = lazy(() => import("./routes/AmbassadorRoutes"));

function App() {
  const role = useAuthStore((state) => state.user?.role);
  return (
    <Router>
      <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans antialiased">
        <Suspense fallback={<div className="p-6" role="status">Loading workspace…</div>}>
          {role === "ambassador" ? <AmbassadorRoutes /> : <AdminRoutes />}
        </Suspense>
        <ToastContainer />
      </div>
    </Router>
  );
}

export default App;

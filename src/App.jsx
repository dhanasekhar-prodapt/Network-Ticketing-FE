import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./auth/Login";
import ProtectedRoute from "./auth/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import DashboardLayout from "./layout/DashboardLayout";
import CustomerHome from "./pages/dashboard/CustomerHome";
import EngineerHome from "./pages/dashboard/EngineerHome";
import ManagerHome from "./pages/dashboard/ManagerDashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";
import TicketDetails from "./pages/TicketDetails";
import ManagerTickets from "./pages/ManagerTickets";
import CustomerBotChat from "./pages/CustomerBotChat";
import AdminRegister from "./pages/AdminRegister"; // Import the new page

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* All internal routes share the same Layout and Base Protection */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* --- ADMIN ONLY ROUTES --- */}
            <Route
              path="register"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <AdminRegister />
                </ProtectedRoute>
              }
            />

            {/* Specific Role Protection for sub-pages */}
            <Route
              path="customer"
              element={
                <ProtectedRoute roles={["CUSTOMER"]}>
                  <CustomerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="engineer"
              element={
                <ProtectedRoute roles={["ENGINEER"]}>
                  <EngineerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="manager"
              element={
                <ProtectedRoute roles={["MANAGER", "ADMIN"]}>
                  <ManagerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="chat"
              element={
                <ProtectedRoute roles={["CUSTOMER"]}>
                  <CustomerBotChat />
                </ProtectedRoute>
              }
            />

            {/* Path: /dashboard/tickets/create */}
            <Route
              path="tickets/create"
              element={
                <ProtectedRoute roles={["CUSTOMER", "AGENT"]}>
                  <CreateTicket />
                </ProtectedRoute>
              }
            />
            <Route
              path="tickets"
              element={
                <ProtectedRoute roles={["CUSTOMER", "ENGINEER"]}>
                  <MyTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="tickets/:ticketId"
              element={
                <ProtectedRoute
                  roles={["CUSTOMER", "AGENT", "ENGINEER", "MANAGER", "ADMIN"]}
                >
                  <TicketDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="manager/tickets"
              element={
                <ProtectedRoute roles={["MANAGER", "ADMIN"]}>
                  <ManagerTickets />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/unauthorized"
            element={<h1>You do not have permission to view this page.</h1>}
          />
          {/* Catch-all redirect to login or dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
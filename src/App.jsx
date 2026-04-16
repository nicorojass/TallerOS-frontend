import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Clientes from "./pages/clientes/Clientes";
import Vehiculos from "./pages/vehiculos/Vehiculos";
import Ordenes from "./pages/ordenes/Ordenes";
import Turnos from "./pages/turnos/Turnos";
import Repuestos from "./pages/repuestos/Repuestos";
import Dashboard from "./pages/dashboard/Dashboard";

// Ruta protegida
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="vehiculos" element={<Vehiculos />} />
        <Route path="ordenes" element={<Ordenes />} />
        <Route path="turnos" element={<Turnos />} />
        <Route path="repuestos" element={<Repuestos />} />
      </Route>
    </Routes>
  );
}

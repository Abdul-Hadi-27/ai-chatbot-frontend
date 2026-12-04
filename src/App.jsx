import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Chat from "./pages/Chat";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { fetchCurrentUser } from "./store/slices/authSlice";

const ProtectedRoute = ({ children }) => {
  const status = useSelector((state) => state.auth.status);

  if (status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f8fb]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#dfe3ec] border-t-[#5b5ce2]" />
      </div>
    );
  }

  return status === "authenticated" ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const status = useSelector((state) => state.auth.status);

  if (status === "loading") return null;
  return status === "authenticated" ? <Navigate to="/chat" replace /> : children;
};

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="/chat/:chatId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
};

export default App;
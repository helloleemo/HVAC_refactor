import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import PATHS from "./paths";

const ProtectedRoute = () => {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to={PATHS.login} replace state={{ from: location }} />;
    }

    return <Outlet />;
};

export default ProtectedRoute;

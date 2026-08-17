import { Navigate, Outlet } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import PATHS from "./paths";

const PublicRoute = () => {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) {
        return <Navigate to={PATHS.root} replace />;
    }

    return <Outlet />;
};

export default PublicRoute;

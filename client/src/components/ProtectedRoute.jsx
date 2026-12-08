import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({
  userData,
  isLoading,
  allowedRoles = [],
  redirectTo = "/signup",
}) {
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  if (!userData) {
    return <Navigate to={redirectTo} replace />;
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(userData.role)
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

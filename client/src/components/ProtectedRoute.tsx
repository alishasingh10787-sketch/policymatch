import { Navigate, Outlet } from "react-router-dom";

import { useAppSelector } from "@/store/hooks";

export function ProtectedRoute({
  roles,
}: {
  roles?: Array<"user" | "agency" | "admin">;
}) {
  const { user, bootstrapped, status } = useAppSelector((s) => s.auth);

  if (!bootstrapped || status === "loading") {
    return <div className="p-8 text-sm text-muted-foreground">Loading…</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

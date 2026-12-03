import { Link, NavLink, Outlet } from "react-router-dom";

import { startStoryMode } from "@/components/onboarding/StoryMode";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { cn } from "@/lib/utils";

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    "text-xs font-bold text-muted-foreground hover:text-foreground",
    isActive && "text-foreground",
  );
}

export function Layout() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-accent text-accent-foreground text-xs font-bold">
              PM
            </span>
            <span className="font-display text-lg font-bold">PolicyMatch</span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex">
            {!user && (
              <a href="/#how-it-works" className="text-xs font-bold text-muted-foreground">
                How it works
              </a>
            )}
            {user?.role === "user" && (
              <>
                <NavLink to="/profile" className={navClass} data-tour="nav-profile">
                  Profile
                </NavLink>
                <NavLink to="/match" className={navClass} data-tour="nav-match">
                  Match
                </NavLink>
                <NavLink
                  to="/shortlist"
                  className={navClass}
                  data-tour="nav-shortlist"
                >
                  Shortlist
                </NavLink>
                <NavLink
                  to="/enquiries"
                  className={navClass}
                  data-tour="nav-enquiries"
                >
                  Enquiries
                </NavLink>
                <NavLink to="/advisor" className={navClass} data-tour="nav-advisor">
                  AI advisor
                </NavLink>
              </>
            )}
            {user?.role === "agency" && (
              <>
                <NavLink to="/agency/policies" className={navClass}>
                  My policies
                </NavLink>
                <NavLink to="/agency/enquiries" className={navClass}>
                  Inbox
                </NavLink>
              </>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {!user ? (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">Get started</Link>
                </Button>
              </>
            ) : (
              <>
                {user.role === "user" && (
                  <Button variant="ghost" size="sm" onClick={startStoryMode}>
                    Story mode
                  </Button>
                )}
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {user.name}
                </span>
                <Button variant="outline" size="sm" onClick={() => dispatch(logout())}>
                  Sign out
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}

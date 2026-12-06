import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { startStoryMode } from "@/components/onboarding/StoryMode";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { cn } from "@/lib/utils";

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    "inline-flex h-8 items-center rounded-sm px-3 text-xs font-bold text-muted-foreground transition-colors duration-[120ms] hover:bg-muted hover:text-foreground",
    isActive && "bg-muted text-foreground",
  );
}

export function Layout() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const location = useLocation();
  const isLanding = location.pathname === "/";

  const brandTitle =
    user?.role === "agency"
      ? "PolicyMatch · Partner"
      : user?.role === "admin"
        ? "PolicyMatch · Admin"
        : "PolicyMatch";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-6">
            <Link to="/">
              <BrandMark title={brandTitle} />
            </Link>

            <nav
              aria-label={user ? "Workspace" : "Primary navigation"}
              className="hidden items-center gap-1 md:flex"
            >
              {!user && (
                <>
                  <a
                    href="/#how-it-works"
                    className="px-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    How It Works
                  </a>
                  <a
                    href="/#coverage-types"
                    className="px-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    Insurance & Schemes
                  </a>
                  <a
                    href="/#trust"
                    className="px-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    Regulatory Trust
                  </a>
                </>
              )}
              {user?.role === "user" && (
                <>
                  <NavLink to="/match" className={navClass} data-tour="nav-match">
                    Matches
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
                    My Enquiries
                  </NavLink>
                  <NavLink to="/advisor" className={navClass} data-tour="nav-advisor">
                    AI Advisor
                  </NavLink>
                  <NavLink to="/profile" className={navClass} data-tour="nav-profile">
                    Profile
                  </NavLink>
                </>
              )}
              {user?.role === "agency" && (
                <>
                  <NavLink to="/agency/policies" className={navClass}>
                    My Policies
                  </NavLink>
                  <NavLink to="/agency/enquiries" className={navClass}>
                    Enquiry Inbox
                  </NavLink>
                </>
              )}
              {user?.role === "admin" && (
                <NavLink to="/admin" className={navClass}>
                  Admin Console
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {!user ? (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            ) : (
              <>
                {user.role === "user" && (
                  <Tooltip content="Guided walkthrough of Match → Shortlist → Enquire">
                    <Button variant="ghost" size="sm" onClick={startStoryMode}>
                      Story mode
                    </Button>
                  </Tooltip>
                )}
                <span className="hidden items-center gap-1.5 rounded-sm border border-border bg-muted px-2.5 py-1 text-xs font-bold sm:inline-flex">
                  <span className="material-symbols-outlined text-[15px] text-accent" aria-hidden>
                    person
                  </span>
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

      {isLanding && (
        <footer className="border-t border-border bg-card">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-5 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              © 2026 PolicyMatch Civic Technologies Pvt. Ltd. · Bengaluru
            </p>
            <div className="flex items-center gap-6">
              <Link
                to="/login"
                className="text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                Agency Portal
              </Link>
              <Link
                to="/login"
                className="text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                Admin Console
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

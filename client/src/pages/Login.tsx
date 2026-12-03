import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loginRequest } from "@/store/slices/authSlice";

export function Login() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, user } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState("user@demo.com");
  const [password, setPassword] = useState("Password123!");

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    navigate(
      user.role === "agency"
        ? "/agency/policies"
        : user.role === "admin"
          ? "/admin"
          : "/match",
    );
  }, [status, user, navigate]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    dispatch(loginRequest({ email, password }));
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold">Sign in to PolicyMatch</h1>
          <p className="text-sm text-muted-foreground">
            Use your citizen, agency, or admin credentials to continue.
          </p>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email or mobile</Label>
            <div className="relative">
              <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-muted-foreground">
                mail
              </span>
              <Input
                id="email"
                type="email"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Tooltip content="Demo reset is not wired — use seed passwords">
                <span className="cursor-help text-xs font-bold text-muted-foreground">
                  Forgot password?
                </span>
              </Tooltip>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-muted-foreground">
                lock
              </span>
              <Input
                id="password"
                type="password"
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Tooltip content="Demo: user@demo.com / Password123!">
            <Button type="submit" className="w-full" disabled={status === "loading"}>
              {status === "loading" ? <ButtonLoader label="Signing in…" /> : "Sign In"}
            </Button>
          </Tooltip>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          New here?{" "}
          <Link className="font-bold text-accent" to="/register">
            Register Free
          </Link>
        </p>
      </div>
    </main>
  );
}

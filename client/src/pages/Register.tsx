import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { registerRequest } from "@/store/slices/authSlice";
import { cn } from "@/lib/utils";

export function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, user } = useAppSelector((s) => s.auth);
  const [roleTab, setRoleTab] = useState<"citizen" | "agency">("citizen");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && user) navigate("/profile");
  }, [status, user, navigate]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent) return;
    dispatch(registerRequest({ name, email, password }));
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-12">
      <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold">Create your PolicyMatch account</h1>
          <p className="text-sm text-muted-foreground">
            Citizen self-serve signup. Agency and admin accounts come from seed data.
          </p>
        </div>

        <div className="mb-4 flex gap-2">
          {(
            [
              ["citizen", "Citizen"],
              ["agency", "Agency"],
            ] as const
          ).map(([value, label]) => (
            <Tooltip
              key={value}
              content={
                value === "agency"
                  ? "Agency signup is invite-only in this demo — use agency@demo.com"
                  : "Create a citizen account and start your requirements profile"
              }
            >
              <button
                type="button"
                onClick={() => setRoleTab(value)}
                className={cn(
                  "h-8 rounded-sm px-3 text-xs font-bold",
                  roleTab === value
                    ? "bg-primary text-primary-foreground"
                    : "border border-border text-muted-foreground hover:bg-muted",
                )}
              >
                {label}
              </button>
            </Tooltip>
          ))}
        </div>

        {roleTab === "agency" ? (
          <div className="space-y-3 rounded-sm border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
            <p>
              Agency partner accounts are provisioned by admin (not self-serve in this
              demo).
            </p>
            <Button asChild className="w-full">
              <Link to="/login">Sign in as agency@demo.com</Link>
            </Button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <label className="flex items-start gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="mt-1 rounded-sm"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I agree to the demo terms and understand this is not real insurance advice.
              </span>
            </label>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              variant="accent"
              className="w-full"
              disabled={status === "loading" || !consent}
            >
              {status === "loading" ? (
                <ButtonLoader label="Creating…" />
              ) : (
                "Create Account & Start Profile"
              )}
            </Button>
          </form>
        )}

        <p className="mt-4 text-sm text-muted-foreground">
          Already registered?{" "}
          <Link className="font-bold text-accent" to="/login">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}

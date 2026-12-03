import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/loader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip } from "@/components/ui/tooltip";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  registerAgencyRequest,
  registerRequest,
} from "@/store/slices/authSlice";
import { cn } from "@/lib/utils";

type AgencyType = "insurer" | "facilitator" | "department";

export function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, user } = useAppSelector((s) => s.auth);
  const [roleTab, setRoleTab] = useState<"citizen" | "agency">("citizen");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState<AgencyType>("insurer");
  const [orgDescription, setOrgDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    navigate(user.role === "agency" ? "/agency/policies" : "/profile");
  }, [status, user, navigate]);

  function onCitizenSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent) return;
    dispatch(registerRequest({ name, email, password }));
  }

  function onAgencySubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent) return;
    dispatch(
      registerAgencyRequest({
        name,
        email,
        password,
        agency: {
          name: orgName,
          type: orgType,
          description: orgDescription,
          contactEmail: (contactEmail || email).trim(),
        },
      }),
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-12">
      <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold">Create your PolicyMatch account</h1>
          <p className="text-sm text-muted-foreground">
            Citizens start a requirements profile. Agencies complete org details and publish
            listings.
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
                  ? "Create a partner login and complete your organization profile"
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
          <form className="space-y-4" onSubmit={onAgencySubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="agency-contact-name">Contact person</Label>
              <Input
                id="agency-contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="agency-email">Work email (login)</Label>
              <Input
                id="agency-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="agency-password">Password</Label>
              <Input
                id="agency-password"
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-name">Organization name</Label>
              <Input
                id="org-name"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-type">Organization type</Label>
              <select
                id="org-type"
                className="flex h-9 w-full rounded-sm border border-input bg-card px-3 text-sm"
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as AgencyType)}
              >
                <option value="insurer">Insurer</option>
                <option value="facilitator">Facilitator</option>
                <option value="department">Department</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-description">Organization description</Label>
              <Input
                id="org-description"
                value={orgDescription}
                onChange={(e) => setOrgDescription(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-contact-email">Public contact email</Label>
              <Input
                id="org-contact-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Defaults to work email"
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
                I confirm this is a demo partner account and not a regulated onboarding flow.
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
                "Create agency account"
              )}
            </Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={onCitizenSubmit}>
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

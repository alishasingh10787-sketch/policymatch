import { Link } from "react-router-dom";

import { startStoryMode } from "@/components/onboarding/StoryMode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const items = [
  { to: "/profile", label: "Complete requirements profile" },
  { to: "/match", label: "Run Check my matches" },
  { to: "/shortlist", label: "Shortlist 1–2 options" },
  { to: "/enquiries", label: "Send an enquiry (+ optional ₹99 fee)" },
  { to: "/advisor", label: "Try AI Policy Advisor" },
];

export function GettingStartedCard() {
  return (
    <Card className="border-accent/30 bg-secondary/40">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">New here? Follow the path</CardTitle>
        <p className="text-sm text-muted-foreground">
          PolicyMatch is strongest when you go end-to-end once — profile → match →
          enquire.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <ol className="space-y-2 text-sm">
          {items.map((item, i) => (
            <li key={item.to} className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {i + 1}
              </span>
              <Link className="font-bold text-foreground hover:text-accent" to={item.to}>
                {item.label}
              </Link>
            </li>
          ))}
        </ol>
        <Button variant="accent" size="sm" onClick={startStoryMode}>
          Start story mode tour
        </Button>
      </CardContent>
    </Card>
  );
}

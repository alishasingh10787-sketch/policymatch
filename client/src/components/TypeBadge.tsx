import { Badge } from "@/components/ui/badge";

export function TypeBadge({ type }: { type: "insurance" | "government" }) {
  return (
    <Badge variant={type === "insurance" ? "insurance" : "government"}>
      {type === "insurance" ? "Insurance plan" : "Government scheme"}
    </Badge>
  );
}

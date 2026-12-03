import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

type Enquiry = {
  id: string;
  status: "new" | "contacted" | "closed";
  paymentStatus: string;
  message: string;
  policy: { name: string };
  user: { name: string; email: string };
};

export function EnquiryInbox() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  async function load() {
    const data = await api<{ enquiries: Enquiry[] }>("/api/enquiries");
    setEnquiries(data.enquiries);
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(id: string, status: Enquiry["status"]) {
    await api(`/api/enquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <main className="mx-auto max-w-5xl flex-1 px-6 py-8">
      <h1 className="font-display text-2xl font-bold">Enquiry inbox</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-3">Citizen</th>
              <th className="p-3">Policy</th>
              <th className="p-3">Message</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((e) => (
              <tr key={e.id} className="border-b border-border align-top">
                <td className="p-3">
                  <div className="font-bold">{e.user.name}</div>
                  <div className="text-xs text-muted-foreground">{e.user.email}</div>
                </td>
                <td className="p-3">{e.policy.name}</td>
                <td className="p-3 text-muted-foreground">{e.message}</td>
                <td className="p-3">
                  <Badge variant="outline">{e.paymentStatus}</Badge>
                </td>
                <td className="p-3">
                  <select
                    className="h-8 rounded-sm border border-input bg-card px-2 text-xs"
                    value={e.status}
                    onChange={(ev) =>
                      void updateStatus(e.id, ev.target.value as Enquiry["status"])
                    }
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="closed">closed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

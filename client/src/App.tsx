import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import { AdminPanel } from "@/pages/admin/AdminPanel";
import { EnquiryInbox } from "@/pages/agency/EnquiryInbox";
import { MyPolicies } from "@/pages/agency/MyPolicies";
import { ChatAdvisor } from "@/pages/ChatAdvisor";
import { Compare } from "@/pages/Compare";
import { Landing } from "@/pages/Landing";
import { Login } from "@/pages/Login";
import { Match } from "@/pages/Match";
import { MyEnquiries } from "@/pages/MyEnquiries";
import { PolicyDetail } from "@/pages/PolicyDetail";
import { Profile } from "@/pages/Profile";
import { Register } from "@/pages/Register";
import { Shortlist } from "@/pages/Shortlist";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Landing />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />

            <Route element={<ProtectedRoute roles={["user", "admin"]} />}>
              <Route path="profile" element={<Profile />} />
              <Route path="match" element={<Match />} />
              <Route path="policies/:id" element={<PolicyDetail />} />
              <Route path="compare" element={<Compare />} />
              <Route path="shortlist" element={<Shortlist />} />
              <Route path="enquiries" element={<MyEnquiries />} />
              <Route path="advisor" element={<ChatAdvisor />} />
            </Route>

            <Route element={<ProtectedRoute roles={["agency"]} />}>
              <Route path="agency/policies" element={<MyPolicies />} />
              <Route path="agency/enquiries" element={<EnquiryInbox />} />
            </Route>

            <Route element={<ProtectedRoute roles={["admin"]} />}>
              <Route path="admin" element={<AdminPanel />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

import { useEffect, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import { Layout } from "@/components/Layout";
import { StoryMode } from "@/components/onboarding/StoryMode";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { TooltipProvider } from "@/components/ui/tooltip";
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
import { useAppDispatch } from "@/store/hooks";
import { bootstrapRequest } from "@/store/slices/authSlice";

function BootstrapAuth({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(bootstrapRequest());
  }, [dispatch]);
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <BootstrapAuth>
        <TooltipProvider>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{ className: "font-sans text-sm" }}
        />
        <StoryMode />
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
        </TooltipProvider>
      </BootstrapAuth>
    </BrowserRouter>
  );
}

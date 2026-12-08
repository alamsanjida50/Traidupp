import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Assess from "./pages/Assess";
import Report from "./pages/Report";
import Workshop from "./pages/Workshop";
import WorkshopChiefOfStaff from "./pages/WorkshopChiefOfStaff";
import WorkshopChiefOfStaffBook from "./pages/WorkshopChiefOfStaffBook";
import WorkshopAgentSeries from "./pages/WorkshopAgentSeries";
import Veeya from "./pages/Veeya";
import VeeyaFounderBrand from "./pages/VeeyaFounderBrand";
import NotFound from "./pages/NotFound";
import CheckoutReturn from "./pages/CheckoutReturn";
import AiReadyProfessionals from "./pages/AiReadyProfessionals";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/assess" element={<Assess />} />
        <Route path="/assessment" element={<Assess />} />
        <Route path="/report" element={<Report />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/workshop/ai-chief-of-staff" element={<WorkshopChiefOfStaff />} />
        <Route path="/workshop/ai-chief-of-staff/book" element={<WorkshopChiefOfStaffBook />} />
        <Route path="/workshop/build-your-own-chief-of-staff-agents" element={<WorkshopAgentSeries />} />
        <Route path="/workshop/chief-of-staff-agents/return" element={<CheckoutReturn />} />
        <Route path="/veeya" element={<Veeya />} />
        <Route path="/veeya/:slug" element={<VeeyaFounderBrand />} />
        <Route path="/workshop/ai-chief-of-staff/return" element={<CheckoutReturn />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="/ai-ready-professionals" element={<AiReadyProfessionals />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

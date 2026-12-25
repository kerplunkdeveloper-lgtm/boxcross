import React, { useState, lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import Navbar from "./Components/Navbar";
import Preloader from "./Components/Preloader";
import ScrollToTop from "./Components/ScrollToTop";
import FloatingActions from "./Components/FloatingActions";
import Footer from "./Components/Footer";
import ProtectedRoute from "./Components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Toaster } from "react-hot-toast";
import { HelmetProvider } from "react-helmet-async";

// Lazy-load page components for code splitting & optimized initial bundle sizes
const MembershipPage = lazy(() => import("./pages/Membership"));
const MembershipCore = lazy(() => import("./pages/MembershipCore"));
const MembershipAthlete = lazy(() => import("./pages/MembershipAthlete"));
const MembershipArena = lazy(() => import("./pages/MembershipArena"));
const MembershipJunior = lazy(() => import("./pages/MembershipJunior"));
const MembershipFamily = lazy(() => import("./pages/MembershipFamily"));
const MembershipDuo = lazy(() => import("./pages/MembershipDuo"));
const WorkFormat = lazy(() => import("./pages/WorkFormat"));
const Auth = lazy(() => import("./pages/Auth"));
const DashboardLayout = lazy(() => import("./Components/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/DashboardHome"));
const DashboardBookings = lazy(() => import("./pages/DashboardBookings"));
const DashboardSettings = lazy(() => import("./pages/DashboardSettings"));
const DashboardMemberships = lazy(() => import("./pages/DashboardMemberships"));
const DashboardPayments = lazy(() => import("./pages/DashboardPayments"));
const DashboardEvents = lazy(() => import("./pages/DashboardEvents"));
const DashboardEventsList = lazy(() => import("./pages/DashboardEventsList"));
const DashboardEventPayments = lazy(
  () => import("./pages/DashboardEventPayments"),
);
const DashboardEventParticipants = lazy(
  () => import("./pages/DashboardEventParticipants"),
);
const DashboardProfile = lazy(() => import("./pages/DashboardProfile"));
const DashboardCalendar = lazy(() => import("./pages/DashboardCalendar"));
const Eventpage = lazy(() => import("./pages/Events/Eventpage"));
const Community = lazy(() => import("./pages/Community"));
const DashboardHomec1 = lazy(() => import("./pages/DashboardHomec1"));
const DashboardHomec2 = lazy(() => import("./pages/DashboardHomec2"));
const DashboardHomec3 = lazy(() => import("./pages/DashboardHomec3"));
const Usermanagementdetails = lazy(
  () => import("./pages/Usermanagementdetails"),
);
const GoalsReadiness = lazy(() => import("./pages/GoalsReadiness"));
const Entrybaseline = lazy(() => import("./pages/Entrybaseline"));
const AIBodyAnalysis = lazy(() => import("./pages/AIBodyAnalysis"));
const DashboardAttendance = lazy(() => import("./pages/DashboardAttendance"));
const AthleteDashboard = lazy(() => import("./pages/AthleteDashboard"));
const FightClub = lazy(() => import("./pages/FightClub"));
const PerformanceBoxing = lazy(() => import("./pages/PerformanceBoxing"));
const StrengthLab = lazy(() => import("./pages/StrengthLab"));
const HyroxLab = lazy(() => import("./pages/HyroxLab"));
const HybridPerformance = lazy(() => import("./pages/HybridPerformance"));
const AthletePerformanceProfile = lazy(() => import("./pages/AthletePerformanceProfile"));
const JuniorAthleteProfile = lazy(() => import("./pages/JuniorAthleteProfile"));
const EventCheckIn = lazy(() => import("./pages/EventCheckIn"));
const VistingCard = lazy(() => import("./pages/vistingcard/VistingCard"));
const Foot = lazy(() => import("./Components/Foot"));
const GymMarquee = lazy(() => import("./Components/GymMarquee"));
const Memfound = lazy(() => import("./pages/Memfound"));
const DashboardMemfound = lazy(() => import("./pages/DashboardMemfound"));
const FounderMembersOffers = lazy(
  () => import("./pages/FounderMembersOffers"),
);
const DashboardFounderPlans = lazy(
  () => import("./pages/DashboardFounderPlans"),
);
const DashboardFounderPayments = lazy(
  () => import("./pages/DashboardFounderPayments"),
);
const DashboardHiring = lazy(() => import("./pages/DashboardHiring"));
const Feedback = lazy(() => import("./pages/feedback/Feedback"));
const FeedbackQR = lazy(() => import("./pages/feedback/FeedbackQR"));
const DashboardFeedback = lazy(() => import("./pages/DashboardFeedback"));
const FestivalSales = lazy(() => import("./pages/FestivalSales"));
const DashboardFestivalSales = lazy(() => import("./pages/DashboardFestivalSales"));
const DashboardCoreDeal = lazy(() => import("./pages/DashboardCoreDeal"));
const DashboardOfferVideos = lazy(() => import("./pages/DashboardOfferVideos"));
const NewYearOffer = lazy(() => import("./pages/NewYearOffer"));
const DashboardNewYearOffer = lazy(() => import("./pages/DashboardNewYearOffer"));
const NewYearTicketView = lazy(() => import("./pages/NewYearTicketView"));
const DashboardNewYearTickets = lazy(() => import("./pages/DashboardNewYearTickets"));
const DashboardNewYearRates = lazy(() => import("./pages/DashboardNewYearRates"));

// import LeadModal from "./Components/LeadModal";

// Layout with Navbar and Footer
const Layout = () => {
  const location = useLocation();
  const isEventsPage = location.pathname.startsWith("/events");

  return (
    <div className="min-h-screen flex flex-col bg-black text-white w-full max-w-full overflow-x-hidden">
      <Navbar />
      {/* ScrollToTop is mounted globally in App — no duplicate here */}
      <main className="flex-grow w-full max-w-full overflow-x-hidden">
        <Outlet />
      </main>
      {!isEventsPage && <Foot />}
      {!isEventsPage && <GymMarquee />}
      {!isEventsPage && <Footer />}
    </div>
  );
};

// Sleek fallback loading indicator for code-splitted chunks
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh] bg-black">
    <div className="w-8 h-8 border-2 border-[var(--db-accent-highlight, #ccf141)]/20 border-t-[var(--db-accent-highlight, #ccf141)] rounded-full animate-spin"></div>
  </div>
);

// Triggers preloader on specific route changes
const RoutePreloader = ({ setIsLoading }) => {
  const location = useLocation();
  const [prevPath, setPrevPath] = useState(location.pathname);

  useEffect(() => {
    if (location.pathname !== prevPath) {
      const isCurrentEvents = location.pathname.startsWith("/events");
      const isPrevEvents = prevPath.startsWith("/events");

      if (
        location.pathname === "/" ||
        (isCurrentEvents && !isPrevEvents) ||
        location.pathname === "/community"
      ) {
        window.isPreloaderDone = false;
        setIsLoading(true);
      }
      setPrevPath(location.pathname);
    }
  }, [location.pathname, prevPath, setIsLoading]);

  return null;
};

// URL Restriction Guard: When user enters /Founding100access, they cannot leave to other public pages
// Hide the back-to-top / WhatsApp floating buttons on the festival sale page
const FloatingActionsGate = () => {
  const { pathname } = useLocation();
  if (/^\/(biggest-?festival-?sales|festival-?sales|new-?year-?offer|newyear-ticket)/i.test(pathname)) return null;
  return <FloatingActions />;
};

const MemfoundGuard = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const isFoundingAccess =
      location.pathname.toLowerCase().startsWith("/founding100access") ||
      location.pathname.toLowerCase().startsWith("/memfound");
    if (isFoundingAccess) {
      sessionStorage.setItem("lock_to_memfound", "true");
    } else if (sessionStorage.getItem("lock_to_memfound") === "true") {
      const isAdminRoute =
        location.pathname.startsWith("/dashboard") ||
        location.pathname.startsWith("/login") ||
        location.pathname.toLowerCase().startsWith("/founding100") ||
        location.pathname.toLowerCase().startsWith("/founder-members-offers") ||
        location.pathname.toLowerCase().startsWith("/feedback");
      if (!isAdminRoute) {
        navigate("/Founding100access", { replace: true });
      }
    }
  }, [location.pathname, navigate]);

  return null;
};

const App = () => {
  // Skip the intro preloader on QR-scan pages so the form opens instantly
  const [isLoading, setIsLoading] = useState(
    () =>
      typeof window === "undefined" ||
      !window.location.pathname.toLowerCase().startsWith("/feedback"),
  );

  return (
    <AuthProvider>
      <HelmetProvider>
        <div className="min-h-screen bg-black text-white">
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "#0a0a0a",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.08)",
                fontFamily: '"BrutalTypeBold", sans-serif',
                fontSize: "13px",
                borderRadius: "12px",
              },
              success: {
                iconTheme: {
                  primary: "#ccf141",
                  secondary: "#000",
                },
              },
            }}
          />
          {isLoading && <Preloader onComplete={() => setIsLoading(false)} />}
          <BrowserRouter>
            <ScrollToTop />
            <MemfoundGuard />
            <RoutePreloader setIsLoading={setIsLoading} />
            {!isLoading && <FloatingActionsGate />}
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Routes WITH Navbar and Footer */}
                <Route element={<Layout />}>
                  <Route path="/" element={<MembershipPage />} />
                  <Route path="/membership/core" element={<MembershipCore />} />
                  <Route path="/core" element={<MembershipCore />} />
                  <Route path="/membership/athlete" element={<MembershipAthlete />} />
                  <Route path="/athlete" element={<MembershipAthlete />} />
                  <Route path="/membership/arena" element={<MembershipArena />} />
                  <Route path="/arena" element={<MembershipArena />} />
                  <Route path="/membership/junior" element={<MembershipJunior />} />
                  <Route path="/junior" element={<MembershipJunior />} />
                  <Route path="/junior-core" element={<MembershipJunior />} />
                  <Route path="/membership/junior-core" element={<MembershipJunior />} />
                  <Route path="/membership/junior-core" element={<MembershipJunior />} />
                  <Route path="/membership/family" element={<MembershipFamily />} />
                  <Route path="/family" element={<MembershipFamily />} />
                  <Route path="/membership/family-fit" element={<MembershipFamily />} />
                  <Route path="/family-fit" element={<MembershipFamily />} />
                  <Route path="/bxc-family-fit" element={<MembershipFamily />} />
                  <Route path="/membership/duo" element={<MembershipDuo />} />
                  <Route path="/duo" element={<MembershipDuo />} />
                  <Route path="/bxc-duo" element={<MembershipDuo />} />
                  <Route path="/work-format" element={<WorkFormat />} />
                  <Route path="/workout-formats" element={<WorkFormat />} />
                  <Route path="/workformat" element={<WorkFormat />} />
                  <Route path="/boxing" element={<WorkFormat />} />
                  <Route path="/performance-boxing" element={<WorkFormat />} />
                  <Route path="/events" element={<Eventpage />} />
                  <Route path="/events/:id" element={<Eventpage />} />
                  <Route path="/community" element={<Community />} />
                  <Route
                    path="/founding100"
                    element={<FounderMembersOffers />}
                  />
                  <Route
                    path="/founder-members-offers"
                    element={<Navigate to="/founding100" replace />}
                  />
                  <Route
                    path="/Founder-members-offers"
                    element={<Navigate to="/founding100" replace />}
                  />
                </Route>

                {/* Routes WITHOUT Navbar and Footer */}
                {/* <Route path="/" element={<Commingsoon />} /> */}
                <Route path="/biggest-festival-sales" element={<FestivalSales />} />
                <Route path="/biggestfestivalsales" element={<FestivalSales />} />
                <Route path="/festival-sales" element={<Navigate to="/biggest-festival-sales" replace />} />
                <Route path="/festivalsales" element={<Navigate to="/biggest-festival-sales" replace />} />
                <Route path="/newyear-offer" element={<NewYearOffer />} />
                <Route path="/newyear-ticket/:code" element={<NewYearTicketView />} />
                <Route path="/new-year-offer" element={<Navigate to="/newyear-offer" replace />} />
                <Route path="/newyearoffer" element={<Navigate to="/newyear-offer" replace />} />
                <Route path="/Founding100access" element={<Memfound />} />
                <Route path="/founding100access" element={<Memfound />} />
                <Route path="/memfound" element={<Navigate to="/Founding100access" replace />} />
                <Route path="/Memfound" element={<Navigate to="/Founding100access" replace />} />
                <Route path="/event-checkin" element={<EventCheckIn />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/feedback-qr" element={<FeedbackQR />} />
                <Route path="/feedback/qr" element={<Navigate to="/feedback-qr" replace />} />
                <Route path="/vistingcard" element={<VistingCard />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/athlete-login" element={<Auth />} />
                <Route
                  path="/athlete-dashboard"
                  element={<AthleteDashboard />}
                />
                <Route
                  path="/member-dashboard"
                  element={<AthleteDashboard />}
                />
                <Route
                  path="/ai-body-analysis"
                  element={<Navigate to="/dashboard/ai-body-analysis" replace />}
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <ThemeProvider>
                        <DashboardLayout />
                      </ThemeProvider>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardHome />} />
                  <Route path="bookings" element={<DashboardBookings />} />
                  <Route path="memberships" element={<DashboardMemberships />} />
                  <Route path="payments" element={<DashboardPayments />} />
                  <Route path="festival-sales/payments" element={<DashboardPayments source="festival" />} />
                  <Route path="events" element={<DashboardEvents />} />
                  <Route path="events-list" element={<DashboardEventsList />} />
                  <Route path="event-payments" element={<DashboardEventPayments />} />
                  <Route path="event-participants" element={<DashboardEventParticipants />} />
                  <Route path="profile" element={<DashboardProfile />} />
                  <Route path="homec1" element={<DashboardHomec1 />} />
                  <Route path="homec2" element={<DashboardHomec2 />} />
                  <Route path="homec3" element={<DashboardHomec3 />} />
                  <Route path="memfound" element={<DashboardMemfound />} />
                  {/* Canonical founder routes — aliases use Navigate redirect */}
                  <Route path="founder-plans" element={<DashboardFounderPlans />} />
                  <Route path="founderplans" element={<Navigate to="/dashboard/founder-plans" replace />} />
                  <Route path="founder-payments" element={<DashboardFounderPayments />} />
                  <Route path="founderpayment-history" element={<Navigate to="/dashboard/founder-payments" replace />} />
                  <Route path="founder-payment-history" element={<Navigate to="/dashboard/founder-payments" replace />} />
                  <Route path="settings" element={<DashboardSettings />} />
                  <Route path="calendar" element={<DashboardCalendar />} />
                  {/* Canonical user-management — alias redirects */}
                  <Route path="user-management" element={<Usermanagementdetails />} />
                  <Route path="usermanagementdetails" element={<Navigate to="/dashboard/user-management" replace />} />
                  {/* Canonical entry-baseline — alias redirects */}
                  <Route path="entry-baseline" element={<Entrybaseline />} />
                  <Route path="entrybaseline" element={<Navigate to="/dashboard/entry-baseline" replace />} />
                  {/* Canonical goals-readiness — alias redirects */}
                  <Route path="goals-readiness" element={<GoalsReadiness />} />
                  <Route path="goals-and-readiness" element={<Navigate to="/dashboard/goals-readiness" replace />} />
                  <Route path="ai-body-analysis" element={<AIBodyAnalysis />} />
                  <Route path="attendance" element={<DashboardAttendance />} />
                  <Route path="fight-club" element={<FightClub />} />
                  <Route path="performance-boxing" element={<PerformanceBoxing />} />
                  <Route path="strength-lab" element={<StrengthLab />} />
                  <Route path="hyrox-lab" element={<HyroxLab />} />
                  <Route path="hybrid-performance" element={<HybridPerformance />} />
                  <Route path="athlete-performance-profile" element={<AthletePerformanceProfile />} />
                  <Route path="junior-athlete-profile" element={<JuniorAthleteProfile />} />
                  {/* Hiring & Career Applications */}
                  <Route path="hiring" element={<DashboardHiring />} />
                  <Route path="hiring-details" element={<Navigate to="/dashboard/hiring" replace />} />
                  {/* Anonymous member feedback */}
                  <Route path="feedback" element={<DashboardFeedback />} />
                  {/* Festival Sales Banners */}
                  <Route path="festival-sales" element={<DashboardFestivalSales />} />
                  <Route path="festival-sales/core-deal" element={<DashboardCoreDeal offerKey="festival" />} />
                  <Route path="festival-sales/videos" element={<DashboardOfferVideos offerKey="festival" />} />
                  {/* New Year Offer Banners */}
                  <Route path="newyear-offer" element={<DashboardNewYearOffer />} />
                  <Route path="newyear-offer/party-payments" element={<DashboardNewYearTickets />} />
                  <Route path="newyear-offer/rates" element={<DashboardNewYearRates />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </div>
      </HelmetProvider>
    </AuthProvider>
  );
};

export default App;

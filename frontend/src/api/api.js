import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL 
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/api`
    : "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Crucial for sending HttpOnly cookies
});

// Request interceptor to attach Bearer token if it exists in localStorage
API.interceptors.request.use(
  (config) => {
    const isAthleteRoute =
      typeof window !== "undefined" &&
      (window.location.pathname.startsWith("/athlete-dashboard") ||
        window.location.pathname.startsWith("/athlete-login") ||
        window.location.pathname.startsWith("/member-dashboard"));
    const token = isAthleteRoute
      ? localStorage.getItem("boxcross_athlete_token") ||
        localStorage.getItem("boxcross_token")
      : localStorage.getItem("boxcross_token") ||
        localStorage.getItem("boxcross_athlete_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ──────────────── AUTH API ────────────────

export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const logoutUser = () => API.get("/auth/logout");
export const getMe = () => API.get("/auth/me");
export const updateMembership = (data) => API.put("/auth/membership", data);

// ──────────────── BOOKING API ────────────────

export const createBooking = (data) => API.post("/bookings", data);

export const getBookings = () => API.get("/bookings");

export const getMyBookings = () => API.get("/bookings/my");

export const getBookingById = (id) => API.get(`/bookings/${id}`);

export const updateBooking = (id, data) => API.put(`/bookings/${id}`, data);

export const deleteBooking = (id) => API.delete(`/bookings/${id}`);

// ──────────────── MEMBERSHIP API ────────────────

export const getMembershipPlans = () => API.get("/memberships");

export const updateMembershipPlan = (id, data) => API.put(`/memberships/${id}`, data);

export const deleteMembershipPlan = (id) => API.delete(`/memberships/${id}`);

// ──────────────── PAYMENT API ────────────────

export const createPayment = (data) => API.post("/payments", data);
export const verifyMembershipPayment = (data) => API.post("/payments/verify", data);

export const getPayments = () => API.get("/payments");

export const updatePaymentStatus = (id, data) => API.put(`/payments/${id}`, data);

export const deletePayment = (id) => API.delete(`/payments/${id}`);

// ──────────────── FOUNDER PLANS API ────────────────

export const getFounderPlans = () => API.get("/founder-plans");
export const getFounderPlanByKey = (key) => API.get(`/founder-plans/${key}`);
export const createFounderPlan = (data) => API.post("/founder-plans", data);
export const updateFounderPlan = (id, data) => API.put(`/founder-plans/${id}`, data);
export const deleteFounderPlan = (id) => API.delete(`/founder-plans/${id}`);

// ──────────────── FOUNDER PAYMENT API ────────────────

export const createFounderPayment = (data) => API.post("/founder-payments", data);
export const verifyFounderPayment = (data) => API.post("/founder-payments/verify", data);
export const getFounderPayments = () => API.get("/founder-payments");
export const updateFounderPaymentStatus = (id, data) => API.put(`/founder-payments/${id}`, data);
export const deleteFounderPayment = (id) => API.delete(`/founder-payments/${id}`);

// ──────────────── EVENT BANNERS API ────────────────

export const getActiveBanners = () => API.get("/event-banners");
export const getAllBanners = () => API.get("/event-banners/admin");
export const createBanner = (formData) => API.post("/event-banners", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const updateBanner = (id, formData) => API.put(`/event-banners/${id}`, formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const deleteBanner = (id) => API.delete(`/event-banners/${id}`);

// ──────────────── FESTIVAL SALES BANNERS API ────────────────

export const getActiveFestivalBanners = () =>
  API.get("/festival-banners", { params: { _t: Date.now() } });
export const getAllFestivalBanners = () =>
  API.get("/festival-banners/admin", { params: { _t: Date.now() } });
export const createFestivalBanner = (formData) => API.post("/festival-banners", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const updateFestivalBanner = (id, formData) => API.put(`/festival-banners/${id}`, formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const deleteFestivalBanner = (id) => API.delete(`/festival-banners/${id}`);

// ──────────────── NEW YEAR OFFER BANNERS API ────────────────

export const getActiveNewYearBanners = () =>
  API.get("/newyear-banners", { params: { _t: Date.now() } });
export const getAllNewYearBanners = () =>
  API.get("/newyear-banners/admin", { params: { _t: Date.now() } });
export const createNewYearBanner = (formData) => API.post("/newyear-banners", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const updateNewYearBanner = (id, formData) => API.put(`/newyear-banners/${id}`, formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const deleteNewYearBanner = (id) => API.delete(`/newyear-banners/${id}`);

// ──────────────── EVENTS LIST API ────────────────
export const getEventsList = () => API.get("/events");
export const getEventsListAdmin = () => API.get("/events/admin");
export const createEventItem = (formData) => API.post("/events", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const updateEventItem = (id, formData) => API.put(`/events/${id}`, formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const deleteEventItem = (id) => API.delete(`/events/${id}`);
export const bookEventItem = (data) => API.post("/events/book", data);
export const bookEventBarcode = (formData) => API.post("/events/book-barcode", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const verifyEventPayment = (data) => API.post("/events/verify", data);
export const verifyEventPaymentBarcode = (formData) => API.post("/events/verify-barcode", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
export const markEventAttendance = (data) => API.post("/events/attendance", data);
export const createEventWalkIn = (data) => API.post("/events/walkin", data);
export const getEventWalkIns = (params) => API.get("/events/walkin", { params });
export const deleteEventWalkIn = (id) => API.delete(`/events/walkin/${id}`);
export const getEventBookings = () => API.get("/events/bookings");
export const updateEventBooking = (id, data) => API.put(`/events/bookings/${id}`, data);
export const updateEventAttendee = (bookingId, attendeeId, data) =>
  API.put(`/events/bookings/${bookingId}/attendees/${attendeeId}`, data);
export const deleteEventBooking = (id) => API.delete(`/events/bookings/${id}`);
export const updateProfile = (formData) => API.put("/auth/profile", formData, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

// ──────────────── LEAD CAPTURE API ────────────────
export const createLead = (data) => API.post("/leads", data);
export const getLeadsAdmin = () => API.get("/leads");

// ──────────────── HOMEC1, HOMEC2, HOMEC3 API ────────────────
export const getHomec1 = () => API.get("/homec1");
export const deleteHomec1 = (id) => API.delete(`/homec1/${id}`);

export const getHomec2 = () => API.get("/homec2");
export const deleteHomec2 = (id) => API.delete(`/homec2/${id}`);

export const getHomec3 = () => API.get("/homec3");
export const deleteHomec3 = (id) => API.delete(`/homec3/${id}`);

// ──────────────── USER / ATHLETE MANAGEMENT API ────────────────
export const getAthletes = (params) => API.get("/athletes", { params });
export const getAthleteById = (id) => API.get(`/athletes/${id}`);
export const getNextMemberId = () => API.get("/athletes/next-id");
export const createAthlete = (data) => API.post("/athletes", data);
export const updateAthlete = (id, data) => API.put(`/athletes/${id}`, data);
export const deleteAthlete = (id) => API.delete(`/athletes/${id}`);
export const getAthleteStats = () => API.get("/athletes/stats");
export const loginAthlete = (data) => API.post("/athletes/login", data);
export const getAthleteMe = () => API.get("/athletes/me");
export const impersonateAthlete = (id) => API.post(`/athletes/impersonate/${id}`);

// ──────────────── GOALS & READINESS API ────────────────
export const getGoalsReadiness = (params) => API.get("/goals-readiness", { params });
export const getGoalsReadinessById = (id) => API.get(`/goals-readiness/${id}`);
export const createGoalsReadiness = (data) => API.post("/goals-readiness", data);
export const updateGoalsReadiness = (id, data) => API.put(`/goals-readiness/${id}`, data);
export const deleteGoalsReadiness = (id) => API.delete(`/goals-readiness/${id}`);
export const getGoalsReadinessStats = () => API.get("/goals-readiness/stats");

// ──────────────── AI BODY & POSTURE ANALYSIS API ────────────────
export const getAIAnalysisList = (params) => API.get("/ai-analysis", { params });
export const getAIAnalysisById = (id) => API.get(`/ai-analysis/${id}`);
export const getMemberAnalysisHistory = (memberId) => API.get(`/ai-analysis/member/${memberId}`);
export const createAIAnalysis = (data) => API.post("/ai-analysis", data);
export const deleteAIAnalysis = (id) => API.delete(`/ai-analysis/${id}`);

// ──────────────── ENTRY BASELINE API ────────────────
export const getEntryBaselines = (params) => API.get("/entry-baseline", { params });
export const getEntryBaselineById = (id) => API.get(`/entry-baseline/${id}`);
export const createEntryBaseline = (data) => API.post("/entry-baseline", data);
export const updateEntryBaseline = (id, data) => API.put(`/entry-baseline/${id}`, data);
export const deleteEntryBaseline = (id) => API.delete(`/entry-baseline/${id}`);
export const getEntryBaselineStats = () => API.get("/entry-baseline/stats");

// ──────────────── ATTENDANCE & BIOMETRICS API ────────────────
export const getAttendance = (params) => API.get("/attendance", { params });
export const markManualAttendance = (data) => API.post("/attendance/manual", data);
export const updateAttendance = (id, data) => API.put(`/attendance/${id}`, data);
export const punchBiometric = (data) => API.post("/attendance/biometric-punch", data);
export const getAthleteAttendanceHistory = (athleteId) => API.get(`/attendance/athlete/${athleteId}`);
export const resetAttendance = (params) => API.delete("/attendance/reset", { params });
export const deleteAttendance = (id) => API.delete(`/attendance/${id}`);

// ──────────────── FIGHT CLUB API ────────────────
export const getFightClubs = (params) => API.get("/fightclub", { params });
export const getFightClubById = (id) => API.get(`/fightclub/${id}`);
export const createFightClub = (data) => API.post("/fightclub", data);
export const updateFightClub = (id, data) => API.put(`/fightclub/${id}`, data);
export const deleteFightClub = (id) => API.delete(`/fightclub/${id}`);

// ──────────────── PERFORMANCE BOXING API ────────────────
export const getPerformanceBoxings = (params) => API.get("/performanceboxing", { params });
export const getPerformanceBoxingById = (id) => API.get(`/performanceboxing/${id}`);
export const createPerformanceBoxing = (data) => API.post("/performanceboxing", data);
export const updatePerformanceBoxing = (id, data) => API.put(`/performanceboxing/${id}`, data);
export const deletePerformanceBoxing = (id) => API.delete(`/performanceboxing/${id}`);

// ──────────────── STRENGTH LAB API ────────────────
export const getStrengthLabs = (params) => API.get("/strengthlab", { params });
export const getStrengthLabById = (id) => API.get(`/strengthlab/${id}`);
export const createStrengthLab = (data) => API.post("/strengthlab", data);
export const updateStrengthLab = (id, data) => API.put(`/strengthlab/${id}`, data);
export const deleteStrengthLab = (id) => API.delete(`/strengthlab/${id}`);

// ──────────────── HYROX LAB API ────────────────
export const getHyroxLabs = (params) => API.get("/hyroxlab", { params });
export const getHyroxLabById = (id) => API.get(`/hyroxlab/${id}`);
export const createHyroxLab = (data) => API.post("/hyroxlab", data);
export const updateHyroxLab = (id, data) => API.put(`/hyroxlab/${id}`, data);
export const deleteHyroxLab = (id) => API.delete(`/hyroxlab/${id}`);

// ──────────────── HYBRID PERFORMANCE API ────────────────
export const getHybridPerformances = (params) => API.get("/hybridperformance", { params });
export const getHybridPerformanceById = (id) => API.get(`/hybridperformance/${id}`);
export const createHybridPerformance = (data) => API.post("/hybridperformance", data);
export const updateHybridPerformance = (id, data) => API.put(`/hybridperformance/${id}`, data);
export const deleteHybridPerformance = (id) => API.delete(`/hybridperformance/${id}`);

// ──────────────── ATHLETE PERFORMANCE PROFILE API ────────────────
export const getAthleteProfiles = (params) => API.get("/athleteprofile", { params });
export const getAthleteProfileById = (id) => API.get(`/athleteprofile/${id}`);
export const createAthleteProfile = (data) => API.post("/athleteprofile", data);
export const updateAthleteProfile = (id, data) => API.put(`/athleteprofile/${id}`, data);
export const deleteAthleteProfile = (id) => API.delete(`/athleteprofile/${id}`);

// ──────────────── JUNIOR ATHLETE PROFILE API ────────────────
export const getJuniorProfiles = (params) => API.get("/juniorprofile", { params });
export const getJuniorProfileById = (id) => API.get(`/juniorprofile/${id}`);
export const createJuniorProfile = (data) => API.post("/juniorprofile", data);
export const updateJuniorProfile = (id, data) => API.put(`/juniorprofile/${id}`, data);
export const deleteJuniorProfile = (id) => API.delete(`/juniorprofile/${id}`);

// ──────────────── MEMFOUND API ────────────────
export const createMemfound = (data) => API.post("/memfound", data);
export const getMemfounds = (params) => API.get("/memfound", { params });
export const getMemfoundStats = () => API.get("/memfound/stats");
export const checkMemfoundPhone = (phone) => API.get(`/memfound/check/${phone}`);
export const getMemfoundById = (id) => API.get(`/memfound/${id}`);
export const updateMemfound = (id, data) => API.put(`/memfound/${id}`, data);
export const deleteMemfound = (id) => API.delete(`/memfound/${id}`);
// ──────────────── HIRING & CAREER APPLICATIONS API ────────────────
export const getHiringApplications = (params) => API.get("/hiring", { params });
export const getHiringStats = () => API.get("/hiring/stats");
export const getHiringApplicationById = (id) => API.get(`/hiring/${id}`);
export const updateHiringApplication = (id, data) => API.patch(`/hiring/${id}`, data);
export const deleteHiringApplication = (id) => API.delete(`/hiring/${id}`);
export const getHiringFormConfig = () => API.get("/hiring/roles");

// Anonymous member feedback
export const submitFeedback = (data) => API.post("/feedback", data);
export const getFeedbackList = (params) => API.get("/feedback", { params });
export const getFeedbackStats = () => API.get("/feedback/stats");
export const updateFeedback = (id, data) => API.patch(`/feedback/${id}`, data);
export const deleteFeedback = (id) => API.delete(`/feedback/${id}`);

export default API;

// ──────────────── CORE DEAL (Festival / New Year offer pages) API ────────────────

export const getCoreDeal = (offerKey) =>
  API.get(`/core-deals/${offerKey}`, { params: { _t: Date.now() } });
export const getCoreDealAdmin = (offerKey) =>
  API.get(`/core-deals/${offerKey}/admin`, { params: { _t: Date.now() } });
export const saveCoreDeal = (offerKey, data) =>
  API.put(`/core-deals/${offerKey}`, data);

// ──────────────── OFFER VIDEO CARDS (Festival / New Year offer pages) ────────────────

export const getOfferVideos = (offerKey) =>
  API.get(`/offer-videos/${offerKey}`, { params: { _t: Date.now() } });
export const getOfferVideosAdmin = (offerKey) =>
  API.get(`/offer-videos/${offerKey}/admin`, { params: { _t: Date.now() } });
export const saveOfferVideo = (offerKey, slot, formData, onUploadProgress) =>
  API.put(`/offer-videos/${offerKey}/${slot}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
    timeout: 0,
  });
export const deleteOfferVideo = (offerKey, slot) =>
  API.delete(`/offer-videos/${offerKey}/${slot}`);

// ── New Year party tickets ──
export const getNewYearTicketConfig = () => API.get("/newyear-tickets/config", { params: { _t: Date.now() } });
export const getRecentNewYearBookings = () => API.get("/newyear-tickets/recent");
export const checkNewYearCoupon = (data) => API.post("/newyear-tickets/coupon", data);
export const createNewYearOrder = (data) => API.post("/newyear-tickets/order", data);
export const verifyNewYearPayment = (data) => API.post("/newyear-tickets/verify", data);
export const markNewYearPaymentFailed = (data) => API.post("/newyear-tickets/failed", data);
export const createNewYearEnquiry = (data) => API.post("/newyear-tickets/enquiry", data);
export const getNewYearTicketByCode = (code) => API.get(`/newyear-tickets/ticket/${encodeURIComponent(code)}`);
export const getNewYearTickets = () => API.get("/newyear-tickets");
export const checkInNewYearTicket = (data) => API.post("/newyear-tickets/checkin", data);
export const updateNewYearTicket = (id, data) => API.put(`/newyear-tickets/${id}`, data);
export const deleteNewYearTicket = (id) => API.delete(`/newyear-tickets/${id}`);
export const resendNewYearTicket = (id) => API.post(`/newyear-tickets/${id}/resend`);

// New Year rates (admin) — pass titles, people, prices and the text around them
export const getNewYearRates = () => API.get("/newyear-tickets/rates");
export const updateNewYearRates = (data) => API.put("/newyear-tickets/rates", data);

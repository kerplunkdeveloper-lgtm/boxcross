import { useEffect, useState } from "react";
import { getNewYearTicketConfig } from "../api/api";

// One shared copy of the New Year rates for every component on the page.
// It is refreshed in the background, so when an admin saves new rates in
// Dashboard → NewYear Rates the open website updates by itself (no reload needed).
const POLL_MS = 30000;

let latest = null; // last config the server sent
const subs = new Set();
let timer = null;
let inflight = false;

export const refreshNewYearConfig = async () => {
  if (inflight) return latest;
  inflight = true;
  try {
    const r = await getNewYearTicketConfig();
    if (r.data?.success && r.data.data) {
      const next = r.data.data;
      // only notify when something actually changed, so nothing re-renders for no reason
      if (JSON.stringify(next) !== JSON.stringify(latest)) {
        latest = next;
        subs.forEach((fn) => fn(next));
      }
    }
  } catch {
    // keep showing the last good values
  } finally {
    inflight = false;
  }
  return latest;
};

const onVisible = () => {
  if (!document.hidden) refreshNewYearConfig();
};

const start = () => {
  refreshNewYearConfig();
  timer = setInterval(() => {
    if (!document.hidden) refreshNewYearConfig();
  }, POLL_MS);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", onVisible);
};

const stop = () => {
  clearInterval(timer);
  timer = null;
  document.removeEventListener("visibilitychange", onVisible);
  window.removeEventListener("focus", onVisible);
};

export default function useNewYearConfig() {
  const [cfg, setCfg] = useState(latest);

  useEffect(() => {
    subs.add(setCfg);
    if (latest) setCfg(latest);
    if (subs.size === 1) start();
    return () => {
      subs.delete(setCfg);
      if (subs.size === 0) stop();
    };
  }, []);

  return cfg; // null until the first response
}

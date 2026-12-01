import { useSyncExternalStore } from "react";

const EVENT = "routine-session-change";
function isAuthenticated() {
  const token = sessionStorage.getItem("sessionToken");
  if (!token) return false;
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
export function useSession() {
  return useSyncExternalStore(subscribe, isAuthenticated, () => false);
}
export function setSession(token: string) {
  sessionStorage.setItem("sessionToken", token);
  window.dispatchEvent(new Event(EVENT));
}
export function clearSession() {
  sessionStorage.removeItem("sessionToken");
  window.dispatchEvent(new Event(EVENT));
}

import { ReminderMonitor } from "../components/reminder-monitor.tsx";
import { SiteHeader } from "../components/site-header.tsx";
import { createRootRoute, Outlet } from "@tanstack/react-router";
export const Route = createRootRoute({ component: Root });
function Root() {
  return (
    <>
      <SiteHeader />
      <ReminderMonitor />
      <Outlet />
    </>
  );
}

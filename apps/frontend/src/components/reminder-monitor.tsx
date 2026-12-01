import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";

type Occurrence = {
  date: string;
  title: string;
  time: string | null;
  completed: boolean;
  deleted: boolean;
};
type Series = {
  id: string;
  startDate: string;
  endDate: string | null;
  daily: boolean;
  title: string;
  time: string | null;
  occurrences: Occurrence[];
};
type Reminder = { key: string; date: string; time: string; title: string };
function day(offset: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function ReminderMonitor() {
  const [items, setItems] = useState<Reminder[]>([]);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  useEffect(() => {
    let active = true;
    async function check() {
      const token = sessionStorage.getItem("sessionToken");
      if (!token) {
        if (active) setItems([]);
        return;
      }
      try {
        const response = await fetch(
          (import.meta.env.VITE_API_URL || "http://localhost:3000") +
            "/routine/tasks",
          { headers: { Authorization: "Bearer " + token } },
        );
        if (!response.ok) {
          if (active) setItems([]);
          return;
        }
        const series = (await response.json()) as Series[];
        const found: Reminder[] = [];
        for (let offset = -6; offset <= 1; offset++) {
          const date = day(offset);
          for (const task of series) {
            if (
              task.startDate > date ||
              (task.endDate && task.endDate < date) ||
              (!task.daily && task.startDate !== date)
            )
              continue;
            const occurrence = task.occurrences.find(
              (entry) => entry.date === date,
            );
            const time = occurrence ? occurrence.time : task.time;
            if (
              occurrence?.completed ||
              occurrence?.deleted ||
              !time ||
              new Date(date + "T" + time + ":00").getTime() - 900000 >
                Date.now()
            )
              continue;
            found.push({
              key: task.id + ":" + date,
              date,
              time,
              title: occurrence?.title ?? task.title,
            });
          }
        }
        if (!active) return;
        setItems(found);
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        )
          for (const item of found) {
            const key = "reminder:" + item.key;
            if (!sessionStorage.getItem(key)) {
              new Notification("Lembrete: " + item.title, {
                body: "Horário: " + item.time,
              });
              sessionStorage.setItem(key, "1");
            }
          }
      } catch {
        if (active) setItems([]);
      }
    }
    void check();
    const timer = window.setInterval(() => void check(), 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [pathname]);
  if (pathname === "/rotina" || !items.length) return null;
  return (
    <aside className="global-reminders" aria-live="polite">
      <strong>Lembretes pendentes</strong>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            {item.date} às {item.time}: {item.title}
          </li>
        ))}
      </ul>
      <Link to="/rotina">Ver minha rotina</Link>
    </aside>
  );
}

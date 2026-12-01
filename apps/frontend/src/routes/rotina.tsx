import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";

export const Route = createFileRoute("/rotina")({ component: RoutinePage });
type Entry = {
  date: string;
  title: string;
  time: string | null;
  icon: string;
  steps: string[];
  completed: boolean;
  deleted: boolean;
  completedSteps: number[];
};
type Series = {
  id: string;
  startDate: string;
  endDate: string | null;
  title: string;
  time: string | null;
  icon: string;
  steps: string[];
  daily: boolean;
  occurrences: Entry[];
};
type Preferences = { color: string; textSize: string; contrast: string };
type Task = {
  title: string;
  date: string;
  time: string | null;
  icon: string;
  steps: string[];
  daily: boolean;
};
type DisplayTask = Task & {
  id: string;
  completed: boolean;
  completedSteps: number[];
};
const icons: Record<string, string> = {
  star: "⭐",
  home: "🏠",
  food: "🍽️",
  health: "💙",
  work: "📚",
  walk: "🚶",
};
function localDate(value = new Date()) {
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, "0");
  const d = String(value.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}
function dayOffset(date: string, n: number) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + n);
  return localDate(d);
}
function forDay(tasks: Series[], date: string): DisplayTask[] {
  return tasks
    .filter(
      (task) =>
        task.startDate <= date &&
        (!task.endDate || task.endDate >= date) &&
        (task.daily || task.startDate === date),
    )
    .flatMap((task) => {
      const occurrence = task.occurrences.find((item) => item.date === date);
      if (occurrence?.deleted) return [];
      return {
        id: task.id,
        date,
        daily: task.daily,
        title: occurrence?.title ?? task.title,
        time: occurrence ? occurrence.time : task.time,
        icon: occurrence?.icon ?? task.icon,
        steps: occurrence?.steps ?? task.steps,
        completed: occurrence?.completed ?? false,
        completedSteps: occurrence?.completedSteps ?? [],
      };
    })
    .sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
}
const emptyTask = (date: string): Task => ({
  title: "",
  date,
  time: null,
  icon: "star",
  steps: [],
  daily: false,
});

function RoutinePage() {
  const token = sessionStorage.getItem("sessionToken");
  const [tasks, setTasks] = useState<Series[]>([]);
  const [date, setDate] = useState(localDate);
  const [prefs, setPrefs] = useState<Preferences>({
    color: "blue",
    textSize: "normal",
    contrast: "normal",
  });
  const [form, setForm] = useState<Task>(() => emptyTask(localDate()));
  const [steps, setSteps] = useState("");
  const [editing, setEditing] = useState<DisplayTask | null>(null);
  const [scope, setScope] = useState<"one" | "future">("one");
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<DisplayTask | null>(null);
  const [deleteScope, setDeleteScope] = useState<"one" | "future">("one");
  const [removing, setRemoving] = useState(false);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [pendingStep, setPendingStep] = useState<string | null>(null);
  const taskNameRef = useRef<HTMLInputElement>(null);
  const taskDialogRef = useRef<HTMLDialogElement>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const dialog = taskDialogRef.current;
    if (!dialog) return;
    if (showForm && !dialog.open) {
      dialog.showModal();
      taskNameRef.current?.focus();
    } else if (!showForm && dialog.open) {
      dialog.close();
    }
  }, [showForm]);
  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (deleting && !dialog.open) dialog.showModal();
    else if (!deleting && dialog.open) dialog.close();
  }, [deleting]);
  const [loading, setLoading] = useState(true);
  const [clock, setClock] = useState(() => Date.now());
  const [notice, setNotice] = useState(
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  );
  const api = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const response = await fetch(
        (import.meta.env.VITE_API_URL || "http://localhost:3000") + path,
        {
          ...options,
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
            ...options.headers,
          },
        },
      );
      if (!response.ok)
        throw new Error(
          response.status === 401
            ? "Sua sessão terminou. Entre novamente."
            : "Não foi possível salvar ou carregar os dados. Tente novamente.",
        );
      return response.json();
    },
    [token],
  );
  const refresh = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [list, preferences] = await Promise.all([
        api("/routine/tasks"),
        api("/routine/preferences"),
      ]);
      setTasks(list as Series[]);
      setPrefs(preferences as Preferences);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Não foi possível carregar.",
      );
    } finally {
      setLoading(false);
    }
  }, [api, token]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const visible = useMemo(() => forDay(tasks, date), [tasks, date]);
  const completedCount = visible.filter((item) => item.completed).length;
  const readableDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(date + "T12:00:00"));

  const reminders = useMemo(() => {
    const today = localDate(new Date(clock));
    const all: DisplayTask[] = [];
    for (let i = -6; i <= 1; i++) {
      for (const item of forDay(tasks, dayOffset(today, i))) {
        if (item.completed || !item.time) continue;
        const start = new Date(item.date + "T" + item.time + ":00").getTime();
        if (start - 15 * 60000 <= clock) all.push(item);
      }
    }
    return all;
  }, [tasks, clock]);
  useEffect(() => {
    if (notice !== "granted") return;
    for (const item of reminders) {
      const key = "reminder:" + item.id + ":" + item.date;
      if (sessionStorage.getItem(key)) continue;
      new Notification("Lembrete: " + item.title, {
        body: item.time ? "Horário: " + item.time : "",
      });
      sessionStorage.setItem(key, "1");
    }
  }, [reminders, notice]);
  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setFormError("");
    setSaving(true);
    const payload = {
      ...form,
      steps: steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editing)
        await api("/routine/tasks/" + editing.id, {
          method: "PUT",
          body: JSON.stringify({
            occurrenceDate: editing.date,
            scope,
            task: payload,
          }),
        });
      else
        await api("/routine/tasks", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      setShowForm(false);
      setEditing(null);
      setMessage("Tarefa salva.");
      await refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function toggle(item: DisplayTask) {
    try {
      await api("/routine/tasks/" + item.id + "/completion", {
        method: "PATCH",
        body: JSON.stringify({ date: item.date, completed: !item.completed }),
      });
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Não foi possível atualizar.",
      );
    }
  }
  async function toggleStep(item: DisplayTask, step: number) {
    const key = item.id + ":" + item.date + ":" + step;
    setPendingStep(key);
    try {
      await api("/routine/tasks/" + item.id + "/steps", {
        method: "PATCH",
        body: JSON.stringify({
          date: item.date,
          step,
          completed: !item.completedSteps.includes(step),
        }),
      });
      await refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Não foi possível atualizar.",
      );
    } finally {
      setPendingStep(null);
    }
  }
  function beginDelete(item: DisplayTask) {
    setDeleteScope("one");
    setDeleting(item);
  }
  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    try {
      await api(
        "/routine/tasks/" +
          deleting.id +
          "?date=" +
          deleting.date +
          "&scope=" +
          (deleting.daily ? deleteScope : "one"),
        { method: "DELETE" },
      );
      setDeleting(null);
      setMessage("Tarefa excluída.");
      await refresh();
    } catch (error) {
      setDeleting(null);
      setMessage(
        error instanceof Error ? error.message : "Não foi possível excluir.",
      );
    } finally {
      setRemoving(false);
    }
  }
  async function changePrefs(next: Preferences) {
    try {
      await api("/routine/preferences", {
        method: "PUT",
        body: JSON.stringify(next),
      });
      setPrefs(next);
      setMessage("Preferências salvas.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    }
  }
  function beginEdit(item: DisplayTask) {
    setEditing(item);
    setForm({
      title: item.title,
      date: item.date,
      time: item.time,
      icon: item.icon,
      steps: item.steps,
      daily: item.daily,
    });
    setSteps(item.steps.join("\n"));
    setScope("one");
    setFormError("");
    setShowForm(true);
  }
  if (!token)
    return (
      <main>
        <h1>Minha rotina</h1>
        <p>Entre na sua conta para organizar suas atividades.</p>
        <Link to="/conta">Entrar na conta</Link>
      </main>
    );
  return (
    <main
      className={
        "routine theme-" +
        prefs.color +
        " text-" +
        prefs.textSize +
        (prefs.contrast === "high" ? " contrast-high" : "")
      }
    >
      <div className="routine-welcome">
        <div>
          <span className="routine-kicker">
            <Sparkles size={15} aria-hidden="true" /> UM DIA DE CADA VEZ
          </span>
          <h1>Minha rotina</h1>
          <p>Um espaço para cuidar do seu dia, no seu ritmo.</p>
        </div>
        <span className="routine-welcome-icon" aria-hidden="true">
          <CalendarDays size={28} />
        </span>
      </div>
      <p className="routine-status" role="status" aria-live="polite">
        {message}
      </p>
      <section className="day-panel" aria-labelledby="day">
        <div className="day-panel-header">
          <div className="panel-title">
            <span className="panel-icon">
              <CalendarDays size={21} aria-hidden="true" />
            </span>
            <div>
              <h2 id="day">Atividades do dia</h2>
              <p>Veja o que você planejou para este dia.</p>
            </div>
          </div>
          <div className="day-count">
            <CheckCircle2 size={16} aria-hidden="true" /> {completedCount} de{" "}
            {visible.length} concluídas
          </div>
        </div>
        <div className="day-toolbar">
          <div className="day-selector">
            <label htmlFor="routine-date">Escolher data</label>
            <div className="day-date-controls">
              <button
                className="day-arrow"
                type="button"
                aria-label="Dia anterior"
                onClick={() => setDate(dayOffset(date, -1))}
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <input
                id="routine-date"
                type="date"
                value={date}
                onChange={(event) => {
                  if (event.target.value) setDate(event.target.value);
                }}
              />
              <button
                className="day-arrow"
                type="button"
                aria-label="Próximo dia"
                onClick={() => setDate(dayOffset(date, 1))}
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
              <button
                className="today-button"
                type="button"
                onClick={() => setDate(localDate())}
              >
                Hoje
              </button>
            </div>
          </div>
          <button
            className="add-task-button"
            type="button"
            onClick={() => {
              setEditing(null);
              setForm(emptyTask(date));
              setSteps("");
              setFormError("");
              setShowForm(true);
            }}
          >
            <Plus size={19} aria-hidden="true" /> Adicionar tarefa
          </button>
        </div>
        <div className="day-caption">
          <span>{readableDate}</span>
          <span>
            {visible.length === 1
              ? "1 atividade"
              : visible.length + " atividades"}
          </span>
        </div>
        {loading ? (
          <p>Carregando sua rotina…</p>
        ) : visible.length === 0 ? (
          <div className="routine-empty">
            <span className="empty-icon">
              <ClipboardList size={25} aria-hidden="true" />
            </span>
            <h3>Seu dia ainda está em branco</h3>
            <p>Adicione uma tarefa para começar a organizar sua rotina.</p>
          </div>
        ) : (
          <ul className="task-list">
            {visible.map((item) => (
              <li
                key={item.id}
                className={
                  "task-card" + (item.completed ? " is-completed" : "")
                }
              >
                <h3>
                  <span aria-hidden="true">{icons[item.icon] ?? "⭐"}</span>{" "}
                  {item.title}
                </h3>
                <p>
                  {item.time ? "Horário: " + item.time : "Sem horário"}
                  {item.daily ? " · Todos os dias" : ""}
                </p>
                {item.steps.length > 0 && (
                  <div className="task-steps">
                    <div className="step-progress">
                      <span id={"progress-" + item.id}>
                        {item.completedSteps.length} de {item.steps.length}{" "}
                        etapas
                      </span>
                      <progress
                        aria-labelledby={"progress-" + item.id}
                        max={item.steps.length}
                        value={item.completedSteps.length}
                      />
                    </div>
                    <ol className="step-list">
                      {item.steps.map((step, index) => {
                        const done = item.completedSteps.includes(index);
                        const key = item.id + ":" + item.date + ":" + index;
                        return (
                          <li key={index} className={done ? "is-done" : ""}>
                            <label>
                              <input
                                type="checkbox"
                                checked={done}
                                disabled={pendingStep === key}
                                onChange={() => void toggleStep(item, index)}
                              />
                              <span>{step}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
                <div className="routine-controls">
                  <button type="button" onClick={() => void toggle(item)}>
                    {item.completed
                      ? "Marcar como pendente"
                      : "Concluir tarefa"}
                  </button>
                  <button type="button" onClick={() => beginEdit(item)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="delete-task-button"
                    onClick={() => beginDelete(item)}
                  >
                    <Trash2 size={16} aria-hidden="true" /> Excluir
                  </button>
                  <span
                    className={
                      "task-state" + (item.completed ? " is-done" : "")
                    }
                  >
                    {item.completed ? (
                      <>
                        <Check size={14} aria-hidden="true" /> Concluída
                      </>
                    ) : (
                      "Pendente"
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <dialog
        ref={taskDialogRef}
        className="task-dialog"
        aria-labelledby="task-form"
        aria-describedby="task-form-description"
        onClose={() => setShowForm(false)}
        onCancel={(event) => {
          if (saving) event.preventDefault();
        }}
      >
        <div className="task-dialog-header">
          <div>
            <h2 id="task-form">{editing ? "Editar tarefa" : "Nova tarefa"}</h2>
            <p id="task-form-description">
              {editing
                ? "Atualize os detalhes da sua atividade."
                : "Organize sua atividade em pequenos passos."}
            </p>
          </div>
          <button
            className="task-dialog-close"
            type="button"
            aria-label="Fechar"
            disabled={saving}
            onClick={() => setShowForm(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {formError && (
          <p className="task-dialog-error" role="alert">
            {formError}
          </p>
        )}
        <form className="account-form" onSubmit={(e) => void save(e)}>
          <label>
            Nome da tarefa
            <input
              ref={taskNameRef}
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Data
            <input
              required
              type="date"
              disabled={!!editing}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>
          <label>
            Horário (opcional)
            <input
              type="time"
              value={form.time ?? ""}
              onChange={(e) =>
                setForm({ ...form, time: e.target.value || null })
              }
            />
          </label>
          <label>
            Ícone
            <select
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            >
              {Object.entries(icons).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}{" "}
                  {
                    (
                      {
                        star: "Estrela",
                        home: "Casa",
                        food: "Refeição",
                        health: "Saúde",
                        work: "Estudo ou trabalho",
                        walk: "Passeio",
                      } as Record<string, string>
                    )[key]
                  }
                </option>
              ))}
            </select>
          </label>
          <label>
            Etapas (uma por linha)
            <textarea
              rows={4}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              disabled={!!editing}
              checked={form.daily}
              onChange={(e) => setForm({ ...form, daily: e.target.checked })}
            />{" "}
            Repetir todos os dias
          </label>
          {editing?.daily && (
            <label>
              Aplicar alterações
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as "one" | "future")}
              >
                <option value="one">Somente este dia</option>
                <option value="future">Este dia e os próximos</option>
              </select>
            </label>
          )}
          <div className="routine-controls">
            <button type="submit" disabled={saving}>
              {saving ? "Salvando…" : "Salvar tarefa"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setShowForm(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      </dialog>
      <dialog
        ref={deleteDialogRef}
        className="task-dialog delete-dialog"
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        onClose={() => setDeleting(null)}
        onCancel={(event) => {
          if (removing) event.preventDefault();
        }}
      >
        <h2 id="delete-title">Excluir tarefa?</h2>
        <p id="delete-description">
          {deleting
            ? "“" +
              deleting.title +
              "” será removida da sua rotina. Esta ação não pode ser desfeita."
            : ""}
        </p>
        {deleting?.daily && (
          <fieldset className="delete-scope">
            <legend>Esta tarefa se repete todos os dias. O que excluir?</legend>
            <label>
              <input
                type="radio"
                name="delete-scope"
                checked={deleteScope === "one"}
                onChange={() => setDeleteScope("one")}
              />{" "}
              Somente este dia
            </label>
            <label>
              <input
                type="radio"
                name="delete-scope"
                checked={deleteScope === "future"}
                onChange={() => setDeleteScope("future")}
              />{" "}
              Este dia e os próximos
            </label>
          </fieldset>
        )}
        <div className="routine-controls">
          <button
            type="button"
            className="delete-confirm-button"
            disabled={removing}
            onClick={() => void confirmDelete()}
          >
            {removing ? "Excluindo…" : "Excluir"}
          </button>
          <button
            type="button"
            disabled={removing}
            onClick={() => setDeleting(null)}
          >
            Cancelar
          </button>
        </div>
      </dialog>
      <div className="routine-extras">
        <section className="extra-panel" aria-labelledby="alerts">
          <div className="panel-title">
            <span className="panel-icon reminders-icon">
              <BellRing size={20} aria-hidden="true" />
            </span>
            <h2 id="alerts">Lembretes</h2>
          </div>
          <p>
            As tarefas com horário avisam 15 minutos antes. Lembretes pendentes
            dos últimos 7 dias aparecem aqui enquanto o aplicativo estiver
            aberto.
          </p>
          {notice === "unsupported" ? (
            <p>Este navegador não oferece notificações.</p>
          ) : notice === "granted" ? (
            <p>Notificações do navegador ativadas.</p>
          ) : notice === "denied" ? (
            <p>
              Notificações bloqueadas. Você pode alterá-las nas configurações do
              navegador; os avisos continuam aparecendo aqui.
            </p>
          ) : (
            <button
              type="button"
              onClick={() =>
                void Notification.requestPermission().then(setNotice)
              }
            >
              Ativar notificações do navegador
            </button>
          )}
          {reminders.length ? (
            <ul>
              {reminders.map((item) => (
                <li key={item.id + item.date}>
                  {item.date} às {item.time}: {item.title}
                </li>
              ))}
            </ul>
          ) : (
            <p>Nenhum lembrete pendente agora.</p>
          )}
        </section>
        <section className="extra-panel" aria-labelledby="preferences">
          <div className="panel-title">
            <span className="panel-icon preferences-icon">
              <Palette size={20} aria-hidden="true" />
            </span>
            <h2 id="preferences">Personalizar</h2>
          </div>
          <p>Deixe a interface mais confortável para você.</p>
          <div className="routine-controls">
            <label>
              Cor{" "}
              <select
                value={prefs.color}
                onChange={(e) =>
                  void changePrefs({ ...prefs, color: e.target.value })
                }
              >
                <option value="blue">Azul</option>
                <option value="green">Verde</option>
                <option value="violet">Violeta</option>
              </select>
            </label>
            <label>
              Tamanho do texto{" "}
              <select
                value={prefs.textSize}
                onChange={(e) =>
                  void changePrefs({ ...prefs, textSize: e.target.value })
                }
              >
                <option value="normal">Normal</option>
                <option value="large">Grande</option>
                <option value="extra-large">Muito grande</option>
              </select>
            </label>
            <label>
              Contraste{" "}
              <select
                value={prefs.contrast}
                onChange={(e) =>
                  void changePrefs({ ...prefs, contrast: e.target.value })
                }
              >
                <option value="normal">Normal</option>
                <option value="high">Alto</option>
              </select>
            </label>
          </div>
        </section>
      </div>
    </main>
  );
}

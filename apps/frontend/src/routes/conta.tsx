import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Heart, Sparkles } from "lucide-react";
import { setSession, useSession } from "../lib/session.ts";

export const Route = createFileRoute("/conta")({
  validateSearch: (search: Record<string, unknown>): { modo?: "cadastro" } => ({
    modo: search.modo === "cadastro" ? ("cadastro" as const) : undefined,
  }),
  component: AccountPage,
});
function AccountPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const signedIn = useSession();
  const mode = search.modo === "cadastro" ? "register" : "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError(false);
    if (new TextEncoder().encode(password).length > 72) {
      setError(true);
      setMessage("A senha é muito longa. Tente uma senha menor.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(
        (import.meta.env.VITE_API_URL || "http://localhost:3000") +
          (mode === "register" ? "/accounts" : "/accounts/session"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            mode === "register"
              ? { name, email, password }
              : { email, password },
          ),
        },
      );
      if (!response.ok) {
        setError(true);
        setMessage(
          response.status === 409
            ? "Já existe uma conta com este e-mail."
            : response.status === 401
              ? "E-mail ou senha inválidos. Confira e tente novamente."
              : "Não foi possível continuar. Confira os dados e tente novamente.",
        );
        return;
      }
      if (mode === "register") {
        setPassword("");
        await navigate({ to: "/conta", search: {} });
        setMessage("Conta criada! Agora entre com seu e-mail e sua senha.");
      } else {
        const data = (await response.json()) as { token: string };
        setSession(data.token);
        setPassword("");
        await navigate({ to: "/rotina" });
      }
    } catch {
      setError(true);
      setMessage(
        "Não foi possível conectar. Confira sua conexão e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  function switchMode() {
    void navigate({
      to: "/conta",
      search: mode === "login" ? { modo: "cadastro" } : {},
    });
    setMessage("");
    setError(false);
    setPassword("");
  }
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <div className="auth-intro">
          <span className="eyebrow">
            <Heart size={16} aria-hidden="true" /> UM ESPAÇO QUE É SEU
          </span>
          <h1>
            Seu dia começa <span>no seu ritmo.</span>
          </h1>
          <p>
            Entre para cuidar da sua rotina com mais tranquilidade, um passo de
            cada vez.
          </p>
          <div className="auth-quote">
            <Sparkles size={20} aria-hidden="true" />
            <span>Você não precisa fazer tudo de uma vez.</span>
          </div>
        </div>
        <section className="auth-card" aria-labelledby="auth-title">
          {signedIn ? (
            <>
              <span className="auth-card-icon">
                <Sparkles size={22} aria-hidden="true" />
              </span>
              <h2 id="auth-title">Você já entrou</h2>
              <p className="auth-description">
                Sua rotina está pronta para você.
              </p>
              <Link className="auth-submit" to="/rotina">
                Acessar minha rotina
              </Link>
            </>
          ) : (
            <>
              <span className="auth-card-icon">
                <Heart size={22} aria-hidden="true" />
              </span>
              <h2 id="auth-title">
                {mode === "register"
                  ? "Crie sua conta"
                  : "Que bom ter você aqui"}
              </h2>
              <p className="auth-description">
                {mode === "register"
                  ? "Preencha seus dados para começar."
                  : "Entre na sua conta para acessar sua rotina."}
              </p>
              {message && (
                <p
                  className={
                    error ? "auth-message error" : "auth-message success"
                  }
                  role={error ? "alert" : "status"}
                >
                  {message}
                </p>
              )}
              <form
                onSubmit={(event) => void submit(event)}
                className="auth-form"
              >
                {mode === "register" && (
                  <>
                    <label htmlFor="account-name">Nome</label>
                    <input
                      id="account-name"
                      type="text"
                      autoComplete="name"
                      maxLength={120}
                      placeholder="Como você gostaria de ser chamado(a)?"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                    />
                  </>
                )}
                <label htmlFor="account-email">E-mail</label>
                <input
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  placeholder="seuemail@exemplo.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                <label htmlFor="account-password">Senha</label>
                <div className="password-field">
                  <input
                    id="account-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    aria-describedby={
                      mode === "register" ? "password-hint" : undefined
                    }
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Ocultar senha" : "Mostrar senha"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                {mode === "register" && (
                  <p id="password-hint" className="auth-hint">
                    Use pelo menos 8 caracteres.
                  </p>
                )}
                <button className="auth-submit" disabled={busy} type="submit">
                  {busy
                    ? "Aguarde…"
                    : mode === "register"
                      ? "Criar minha conta"
                      : "Entrar na minha conta"}
                </button>
              </form>
              <div className="auth-switch">
                {mode === "login"
                  ? "Ainda não tem uma conta?"
                  : "Já tem uma conta?"}{" "}
                <button type="button" onClick={switchMode}>
                  {mode === "login" ? "Criar conta" : "Entrar"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
      <p className="auth-bottom">
        Seu espaço, seu tempo, seu jeito. <Heart size={14} aria-hidden="true" />
      </p>
    </main>
  );
}

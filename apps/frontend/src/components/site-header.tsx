import { useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  CircleHelp,
  LogOut,
  Sparkles,
  UserRound,
} from "lucide-react";
import { clearSession, useSession } from "../lib/session.ts";

export function SiteHeader() {
  const signedIn = useSession();
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node))
        menuRef.current.open = false;
    }
    function closeEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuRef.current?.open) {
        menuRef.current.open = false;
        menuRef.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);
  function close() {
    if (menuRef.current) menuRef.current.open = false;
  }
  function logout() {
    clearSession();
    close();
    void navigate({ to: "/conta" });
  }
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Navegação principal">
        <Link to={signedIn ? "/rotina" : "/"} className="brand">
          <span className="brand-icon">
            <Sparkles size={19} aria-hidden="true" />
          </span>
          <span>
            meu<span className="brand-accent">ritmo</span>
            <small>um dia de cada vez</small>
          </span>
        </Link>
        {signedIn && (
          <div className="site-nav-links">
            <Link to="/rotina">Minha rotina</Link>
          </div>
        )}
        {signedIn ? (
          <details className="account-menu" ref={menuRef}>
            <summary>
              <UserRound size={18} aria-hidden="true" />
              <span>Minha conta</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="account-menu-panel">
              <p>Você está na sua conta</p>
              <Link to="/about" onClick={close}>
                <CircleHelp size={17} aria-hidden="true" /> Sobre o sistema
              </Link>
              <button type="button" onClick={logout}>
                <LogOut size={17} aria-hidden="true" /> Sair da conta
              </button>
            </div>
          </details>
        ) : (
          <div className="visitor-actions">
            <Link to="/conta">Entrar</Link>
            <Link
              className="visitor-register"
              to="/conta"
              search={{ modo: "cadastro" }}
            >
              Criar conta
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

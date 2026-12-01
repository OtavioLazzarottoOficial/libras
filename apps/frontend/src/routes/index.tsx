import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import {
  BellRing,
  CalendarDays,
  Check,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { useSession } from "../lib/session.ts";
export const Route = createFileRoute("/")({ component: Home });
function Home() {
  const signedIn = useSession();
  if (signedIn) return <Navigate to="/rotina" replace />;
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={16} aria-hidden="true" /> UM ESPAÇO PARA O SEU DIA
          </span>
          <h1>
            Uma rotina mais leve, <span>do seu jeito.</span>
          </h1>
          <p>
            Um lugar tranquilo para organizar suas atividades, dividir tarefas
            em etapas e seguir um passo de cada vez.
          </p>
          <div className="hero-actions">
            <Link className="primary-link" to={signedIn ? "/rotina" : "/conta"}>
              {signedIn ? "Acessar minha rotina" : "Começar agora"}
            </Link>
            <a className="text-link" href="#como-funciona">
              Conheça o Meu Ritmo
            </a>
          </div>
          <div className="hero-note">
            <span className="note-icon">
              <Check size={15} aria-hidden="true" />
            </span>{" "}
            Simples de usar, no seu próprio ritmo.
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="art-orb orb-one" />
          <span className="art-orb orb-two" />
          <div className="art-card">
            <div className="art-card-top">
              <div>
                <span>UM PASSO DE CADA VEZ</span>
                <strong>Seu dia, do seu jeito</strong>
              </div>
              <div className="art-calendar">
                <CalendarDays size={22} />
              </div>
            </div>
            <div className="art-row">
              <span className="art-check checked">
                <Check size={15} />
              </span>
              <div>
                <strong>Organizar o dia</strong>
                <small>Uma etapa de cada vez</small>
              </div>
            </div>
            <div className="art-row">
              <span className="art-check" />
              <div>
                <strong>Preparar minhas coisas</strong>
                <small>Com calma e no meu tempo</small>
              </div>
            </div>
            <div className="art-footer">
              <Sparkles size={16} /> Cada passo importa
            </div>
          </div>
          <div className="art-floating">
            <BellRing size={18} />
            <span>Lembretes que ajudam</span>
          </div>
        </div>
      </section>
      <section className="home-benefits" id="como-funciona">
        <div className="benefits-heading">
          <span className="eyebrow">FEITO PARA VOCÊ</span>
          <h2>Mais clareza para o seu dia</h2>
          <p>Uma rotina visual para acompanhar o que é importante para você.</p>
        </div>
        <div className="benefit-grid">
          <article>
            <span className="benefit-icon lavender">
              <CalendarDays size={22} />
            </span>
            <h3>Veja seu dia</h3>
            <p>Tenha suas atividades organizadas em um só lugar.</p>
          </article>
          <article>
            <span className="benefit-icon peach">
              <ListChecks size={22} />
            </span>
            <h3>Vá por etapas</h3>
            <p>Divida tarefas em passos menores e mais claros.</p>
          </article>
          <article>
            <span className="benefit-icon mint">
              <BellRing size={22} />
            </span>
            <h3>Conte com lembretes</h3>
            <p>Receba avisos enquanto o aplicativo estiver aberto.</p>
          </article>
        </div>
      </section>
      <footer className="home-footer">
        <span>meuritmo</span>
        <p>Um dia de cada vez, no seu tempo.</p>
      </footer>
    </main>
  );
}

import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/about")({ component: About });
function About() {
  return (
    <main>
      <h1>Sobre o projeto</h1>
      <p>
        Uma ferramenta de organização diária para pessoas autistas de diferentes
        idades.
      </p>
    </main>
  );
}

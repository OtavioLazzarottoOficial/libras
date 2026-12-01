import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";

export const router = createRouter({
  routeTree,
  defaultNotFoundComponent: () => (
    <main>
      <h1>Página não encontrada</h1>
      <a href="/">Voltar ao início</a>
    </main>
  ),
});
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

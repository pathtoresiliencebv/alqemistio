# 01 - Kern Agent

Plan voor de ontwikkeling van de basisfunctionaliteit van de agent. De `with-langgraph` voorbeeld-app dient als blauwdruk voor dit plan.

## 1. Basis Setup

De eerste stap is het opzetten van een nieuwe Next.js applicatie die als basis dient voor de agent.

1.  **Scaffold Applicatie**: Creëer een nieuwe applicatie door de `with-langgraph` voorbeeld-app te kopiëren.
    ```bash
    # (Vanuit de root van de monorepo)
    cp -r examples/with-langgraph apps/my-langgraph-agent
    ```
2.  **Dependencies Installeren**: Installeer de benodigde dependencies.
    ```bash
    pnpm install
    ```
3.  **Verificatie**: Start de ontwikkelserver om te controleren of de gekopieerde applicatie correct werkt.
    ```bash
    pnpm dev
    ```

## 2. Backend: "Echo" Agent met LangGraph

Om de end-to-end flow te testen, beginnen we met een simpele "echo" agent. Deze agent stuurt simpelweg de input van de gebruiker terug.

1.  **API Route Aanpassen**: De kern van de backend-logica bevindt zich in `apps/my-langgraph-agent/app/api/[..._path]/route.ts`. We passen dit bestand aan.
2.  **Simpele State Graph**: Definieer een minimale `StateGraph` in LangGraph.
    -   **State**: De state bevat enkel een `messages` array.
    -   **Nodes**: Eén enkele node, `echo_node`, die de laatste boodschap van de gebruiker neemt en toevoegt aan de state.
    -   **Entry/Exit Points**: De grafiek start bij `echo_node` en eindigt direct daarna.
3.  **Stream Events**: De `Assistant-UI` is gebouwd op de Vercel AI SDK en `assistant-stream`. De backend moet de juiste events streamen (bv. `on_llm_new_token`, `on_llm_end`) zodat de frontend de respons correct kan renderen. Voor de echo-agent simuleren we deze events.

## 3. Frontend: De UI Verbinden

De frontend is al grotendeels opgezet in het voorbeeld. De belangrijkste taak is ervoor zorgen dat deze correct communiceert met onze nieuwe "echo" backend.

1.  **Runtime Provider**: De `MyRuntimeProvider.tsx` component wikkelt de applicatie en voorziet de UI van de benodigde context en functies om met de backend te praten. We zorgen ervoor dat de `api` prop correct verwijst naar onze backend endpoint (`/api`).
2.  **Hoofdcomponent**: De `page.tsx` bevat de `<Thread />` component, wat de hoofdinterface voor de chat is. Deze component gebruikt de runtime provider om berichten te versturen en te ontvangen.
3.  **Testen**: Na het opzetten van de frontend en backend, testen we de volledige flow. Een gebruiker typt een bericht, de frontend stuurt dit naar de `/api` endpoint, de LangGraph "echo" agent verwerkt het, streamt de respons terug, en de frontend toont het "geëchode" bericht.

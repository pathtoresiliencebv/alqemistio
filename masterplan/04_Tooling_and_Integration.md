# 04 - Tooling en Integratie

Integratie met externe tools, LangGraph en de ontwikkeling van copilots.

## 1. Tool Gebruik

Tools zijn de manier waarop de agent interactie heeft met de buitenwereld. Voor een robuuste architectuur worden tools primair op de backend gedefinieerd.

1.  **Doel**: De agent in staat stellen om functies aan te roepen, zoals het opzoeken van data in een API of het uitvoeren van berekeningen.
2.  **Implementatieplan (Backend)**:
    -   **Tool Definitie**: Creëer een `tools.ts` bestand op de server. Definieer hierin asynchrone functies. Bijvoorbeeld, `getStockPrice(symbol: string)`.
    -   **Schema**: Gebruik Zod om het input-schema voor elke tool te definiëren. Dit wordt door de LLM gebruikt om te weten welke argumenten de tool verwacht.
    -   **Integratie in LangGraph**: Voeg de tools toe aan de LangGraph agent. Dit houdt in:
        1.  Een `ToolNode` toevoegen aan de graph die de gedefinieerde tool-functies kan aanroepen.
        2.  De `Agent` (LLM) node updaten zodat deze de beschikbare tools kent en kan besluiten ze aan te roepen.
        3.  Een conditionele edge instellen die de flow naar de `ToolNode` leidt als de agent een tool wil gebruiken, en daarna de output terugstuurt naar de agent.
3.  **Frontend**:
    -   Zoals beschreven in `03_UI_Features.md`, gebruik `makeAssistantToolUI` om aangepaste UI's te maken voor de tool-aanroepen. De tool-logica zelf blijft op de backend.
4.  **Referenties**:
    -   Documentatie: `guides/Tools`

## 2. LangGraph

LangGraph is het hart van de agent. We breiden de simpele "echo" agent uit met tool-gebruik.

1.  **Doel**: Een stateful, multi-step agent bouwen die kan redeneren, tools kan gebruiken en kan reageren op basis van de resultaten.
2.  **Implementatieplan**:
    -   **State Aanpassen**: Breid de state van de graph uit. Naast `messages` kan deze nu ook `tool_invocations`, `intermediate_steps` en andere relevante data bevatten.
    -   **Graph Structuur**: Bouw een graph met de volgende nodes en edges:
        -   **Nodes**:
            -   `AGENT`: De LLM-node die beslist wat de volgende stap is (reageren, tool gebruiken).
            -   `TOOLS`: De node die de daadwerkelijke tool-code uitvoert.
        -   **Edges**:
            -   **(Entry Point) -> AGENT**: De flow start altijd bij de agent.
            -   **AGENT -> (Conditional Edge)**:
                -   **if (tool_call)** -> `TOOLS`: Als de agent een tool wil gebruiken.
                -   **else** -> `__end__`: Als de agent direct wil antwoorden.
            -   **TOOLS -> AGENT**: De output van de tool wordt teruggegeven aan de agent, zodat deze kan beslissen wat de volgende stap is.
3.  **Referenties**:
    -   Documentatie: `runtimes/langgraph`
    -   Voorbeeld: `examples/with-langgraph`

## 3. Copilots

De "copilot" functionaliteit stelt de agent in staat om de UI te "zien" en te "bedienen".

1.  **Doel**: De agent de mogelijkheid geven om UI-elementen te begrijpen en programmatisch te interageren (bv. knoppen klikken).
2.  **Implementatieplan**:
    -   **Maak Componenten Zichtbaar**: Gebruik de Higher-Order Component (HOC) `makeAssistantVisible` om bestaande React componenten "zichtbaar" te maken voor de agent.
    ```tsx
    import { makeAssistantVisible } from "@assistant-ui/react";

    const SmartButton = makeAssistantVisible(MyButton, {
      clickable: true,
    });
    ```
    -   **HTML als Context**: De `makeAssistantVisible` HOC voegt de `outerHTML` van het component toe aan de system prompt. Hierdoor "weet" de agent welke UI-elementen er op de pagina zijn.
    -   **Klikbare Componenten**: Door de `{ clickable: true }` optie te gebruiken, wordt er automatisch een `click` tool gegenereerd die specifiek is voor dat component. De agent kan dan gevraagd worden om "op de 'Verstuur' knop te klikken".
    -   **Toepassing**: Deze techniek is de sleutel tot het implementeren van de "rapporten genereren" en "applicaties bouwen" features. De agent kan een UI genereren (of een bestaande UI gebruiken) en vervolgens zelf de knoppen in die UI "klikken" om de actie te voltooien.
3.  **Referenties**:
    -   Documentatie: `copilots/make-assistant-readable` (de documentatie gebruikt 'readable' en 'visible' door elkaar).

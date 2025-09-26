# 02 - Geavanceerde Functies

Implementatie van geavanceerde mogelijkheden, voortbouwend op de kern-agent.

## 1. Context API

De Context API van `assistant-ui` is cruciaal voor het bouwen van een dynamische en responsieve UI.

1.  **Doel**: Toegang krijgen tot de interne staat van de assistent en acties kunnen aanroepen.
2.  **Implementatieplan**:
    -   **Status Weergave**: Gebruik de `useAssistantState` hook om de status van de agent te lezen. Een voorbeeld is het tonen van een "Agent is aan het typen..." indicator wanneer `thread.isRunning` `true` is.
    -   **Aangepaste Acties**: Gebruik de `useAssistantApi` hook om aangepaste knoppen te maken. Een voorbeeld is een "Wis Chat" knop die `api.thread().switchToNewThread()` aanroept.
3.  **Referenties**:
    -   Documentatie: `guides/context-api`

## 2. Attachments

De mogelijkheid om bestanden mee te sturen is essentieel voor veel use-cases.

1.  **Doel**: Gebruikers in staat stellen afbeeldingen en andere bestanden aan hun berichten toe te voegen.
2.  **Implementatieplan**:
    -   **UI Componenten Installeren**: Voer het `shadcn` commando uit zoals beschreven in de documentatie om de benodigde UI-componenten toe te voegen.
        ```bash
        npx shadcn@latest add "https://r.assistant-ui.com/attachment"
        ```
    -   **Componenten Integreren**: Voeg `<ComposerAttachments />` en `<ComposerAddAttachment />` toe aan de `Composer`, en `<UserMessageAttachments />` aan de `UserMessage` component.
    -   **Vision Adapter**: Implementeer een `VisionImageAdapter` (zoals in de documentatie) om afbeeldingen te verwerken en als base64 data naar de backend te sturen.
    -   **Backend Aanpassing**: Pas de LangGraph-agent aan om de afbeeldingsdata in de `messages` te kunnen verwerken en door te sturen naar een vision-enabled LLM (zoals GPT-4V of Claude 3 Sonnet).
3.  **Referenties**:
    -   Documentatie: `guides/Attachments`

## 3. Rapporten Genereren

De agent moet in staat zijn om op basis van de conversatie of andere data een rapport te genereren.

1.  **Doel**: Een tool creëren die een downloadbaar rapport (bv. PDF) genereert.
2.  **Implementatieplan**:
    -   **Tool Definitie**: Creëer een nieuwe tool genaamd `generate_report` op de backend.
    -   **Parameters**: De tool accepteert een `topic` (string) en `data` (object/string) als input.
    -   **Logica**:
        -   De tool gebruikt een Node.js library zoals `pdf-lib` om een PDF-document te genereren.
        -   De inhoud van de PDF wordt gebaseerd op de `data` parameter.
        -   Het gegenereerde bestand wordt tijdelijk opgeslagen op de server.
    -   **Output**: De tool retourneert een publiek toegankelijke URL naar het gegenereerde bestand.
    -   **Frontend**: De UI toont een link naar het rapport in de chat.

## 4. Applicaties Bouwen

Dit is een zeer geavanceerde functie. We interpreteren dit als het genereren van code voor UI-componenten.

1.  **Doel**: De agent in staat stellen om op verzoek een simpel React-component te genereren en te tonen.
2.  **Implementatieplan**:
    -   **Tool Definitie**: Creëer een backend tool `create_react_component`.
    -   **Parameters**: `componentName` (string) en `prompt` (string).
    -   **Logica**:
        1.  De tool roept een LLM aan met een system prompt die is geoptimaliseerd voor het genereren van React/TypeScript code.
        2.  De gegenereerde code wordt gevalideerd (bv. op syntaxfouten).
        3.  De code wordt opgeslagen in een specifieke, vooraf gedefinieerde map, bv. `apps/my-langgraph-agent/components/generated/`.
    -   **Dynamisch Laden (Frontend)**:
        -   Dit is de grootste uitdaging. Een mogelijke aanpak is om een `GeneratedComponentLoader` te bouwen.
        -   Deze loader ontvangt de `componentName` van de tool-respons.
        -   Het gebruikt `next/dynamic` om het component dynamisch te importeren.
        -   Het gerenderde component wordt getoond in een speciale `GenerativeUI` tool-kaart.
    -   **Scope**: De eerste versie focust op het genereren en opslaan van het bestand. Het dynamisch laden wordt in een latere fase geïmplementeerd.

# 03 - UI Functionaliteiten

Uitbreiding van de gebruikersinterface met rijke, interactieve features.

## 1. Message Branching

Hiermee kunnen gebruikers verschillende conversatiepaden verkennen.

1.  **Doel**: De gebruiker in staat stellen om te navigeren tussen verschillende "takken" van een gesprek die ontstaan door het bewerken of herladen van berichten.
2.  **Implementatieplan**:
    -   `assistant-ui` houdt branching automatisch bij. De belangrijkste taak is het toevoegen van de UI-elementen.
    -   Voeg de `BranchPickerPrimitive` componenten toe binnen de `Message` component om de navigatieknoppen (vorige/volgende, teller) te tonen.
    ```tsx
    import { BranchPickerPrimitive } from "@assistant-ui/react";

    const BranchPicker = () => {
      return (
        <BranchPickerPrimitive.Root hideWhenSingleBranch>
          <BranchPickerPrimitive.Previous />
          <BranchPickerPrimitive.Number /> / <BranchPickerPrimitive.Count />
          <BranchPickerPrimitive.Next />
        </BranchPickerPrimitive.Root>
      );
    };
    ```
3.  **Referenties**:
    -   Documentatie: `guides/Branching`

## 2. Message Editing

Geeft gebruikers de mogelijkheid om hun eerdere berichten aan te passen.

1.  **Doel**: Een "Edit" knop toevoegen aan gebruikersberichten en een bewerkingsinterface tonen.
2.  **Implementatieplan**:
    -   **Edit Knop**: Voeg `<ActionBarPrimitive.Edit />` toe aan de `ActionBar` binnen de `UserMessage` component.
    -   **Edit Composer**: Creëer een `EditComposer` component (zoals beschreven in de documentatie) die een `ComposerPrimitive` bevat voor de bewerkingsmodus.
    -   **Registreren**: Geef de `EditComposer` component door aan de `components` prop van `<ThreadPrimitive.Messages />`.
3.  **Referenties**:
    -   Documentatie: `guides/Editing`

## 3. Spraak (Text-to-Speech)

Laat de agent zijn antwoorden voorlezen.

1.  **Doel**: Een "Read aloud" knop toevoegen aan assistent-berichten.
2.  **Implementatieplan**:
    -   **Adapter**: `assistant-ui` ondersteunt dit via een `SpeechSynthesisAdapter`. We gebruiken de ingebouwde `WebSpeechSynthesisAdapter` die de Web Speech API van de browser gebruikt.
    -   **Runtime Configuratie**: Voeg de adapter toe aan de configuratie van de `useChatRuntime` (of vergelijkbare hook).
    ```tsx
    import { WebSpeechSynthesisAdapter } from "@assistant-ui/react";

    const runtime = useChatRuntime({
      api: "/api/chat",
      adapters: {
        speech: new WebSpeechSynthesisAdapter(),
      },
    });
    ```
    -   **UI**: De `Read aloud` knop (`ActionBarPrimitive.Speak`) wordt automatisch getoond in de `ActionBar` van assistent-berichten wanneer de adapter is geconfigureerd.
3.  **Referenties**:
    -   Documentatie: `guides/Speech`

## 4. LaTeX Ondersteuning

Render wiskundige formules in de chat.

1.  **Doel**: LaTeX-expressies, zowel inline als in blokken, correct weergeven.
2.  **Implementatieplan**:
    -   **Dependencies**: Installeer `katex`, `rehype-katex`, en `remark-math`.
    -   **CSS**: Importeer `katex/dist/katex.min.css` in de `layout.tsx` van de applicatie.
    -   **Markdown Component Aanpassen**: Update de `markdown-text.tsx` component om de `remarkMath` en `rehypeKatex` plugins te gebruiken.
    -   **Pre-processing**: Implementeer een `preprocess` functie om niet-standaard LaTeX-delimiters (zoals `\\[ ... \\]`) om te zetten naar het formaat dat `remark-math` verwacht (`$$ ... $$`).
3.  **Referenties**:
    -   Documentatie: `guides/Latex`

## 5. Generatieve UI

Toon aangepaste UI-componenten voor de resultaten van tool-aanroepen.

1.  **Doel**: Een rijke, visuele weergave tonen wanneer een tool wordt uitgevoerd, in plaats van alleen een JSON-object.
2.  **Implementatieplan**:
    -   **Tool Definitie (Backend)**: Definieer een tool op de backend, bijvoorbeeld `get_stock_price`, die de aandelenkoers voor een symbool retourneert.
    -   **UI Component (Frontend)**: Gebruik de `makeAssistantToolUI` functie om een React-component te maken die is gekoppeld aan de `get_stock_price` tool.
    -   **Render Logic**: De `render` functie van de UI-component zal de verschillende statussen van de tool-aanroep afhandelen:
        -   `status.type === 'running'`: Toon een laad-indicator.
        -   `status.type === 'incomplete'`: Toon een foutmelding.
        -   `status.type === 'complete'`: Toon het resultaat in een opgemaakte kaart met het aandeelsymbool en de prijs.
    -   **Registreren**: Plaats het gecreëerde UI-component (`<StockPriceToolUI />`) binnen de `AssistantRuntimeProvider`.
3.  **Referenties**:
    -   Documentatie: `guides/ToolUI`

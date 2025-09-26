import {
  StreamEvent,
  streamEvents,
  DataStream,
} from "ai/rsc";
import {
  AIMessage,
  BaseMessage,
  HumanMessage,
} from "@langchain/core/messages";
import { END, StateGraph } from "@langchain/langgraph";
import { AssistantStream } from "assistant-stream";

export const dynamic = "force-dynamic";

interface AgentState {
  messages: BaseMessage[];
}

const graph = new StateGraph<AgentState>({
  channels: {
    messages: {
      value: (x, y) => x.concat(y),
      default: () => [],
    },
  },
})
  .addNode("echo", async (state) => {
    const lastMessage = state.messages[state.messages.length - 1];
    return {
      messages: [new AIMessage(lastMessage.content)],
    };
  })
  .addEdge("echo", END);

const app = graph.compile();

function createStream(
  stream: AsyncGenerator<StreamEvent>,
): ReadableStream<Uint8Array> {
  const dataStream = new DataStream();
  (async () => {
    for await (const event of stream) {
      dataStream.append(event);
    }
    dataStream.close();
  })();
  return dataStream.toReadableStream();
}

export async function POST(req: Request) {
  const { messages } = await req.json();

  const inputs = {
    messages: (messages as BaseMessage[]).map((msg) =>
      msg.role === "user"
        ? new HumanMessage({ content: msg.content })
        : new AIMessage({ content: msg.content }),
    ),
  };

  const stream = await app.stream(inputs, {
    streamMode: "values",
  });

  const messageStream = AssistantStream.fromReadableStream(
    stream as any,
  ).pipeThrough(
    streamEvents,
  );

  return new Response(createStream(messageStream));
}

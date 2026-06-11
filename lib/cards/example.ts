import type { Feed } from "./schema";

// The built-in example feed (about Model Context Protocol), carried over from
// the legacy single-file app's <script id="mcp-data"> block.
export const EXAMPLE_FEED: Feed = {
  topic: "Model Context Protocol",
  subtitle: "the USB-C port for AI apps — one plug for every tool",
  mode: "expert",
  cards: [
    { type: "hook", title: "One plug for every tool", body: "Wiring an AI app to your tools used to mean writing custom glue for every single pairing. MCP is one open standard, so any app can talk to any tool without bespoke code each time." },
    { type: "concept", title: "What MCP actually is", body: "An open standard (from Anthropic, late 2024) that lets LLM apps call tools, read data, and reuse prompts from any compliant server. Under the hood it's just JSON-RPC 2.0 messages." },
    { type: "fact", title: "n×m → n+m", body: "Without a standard, M apps times N tools means M×N integrations to build and maintain. MCP turns that into M+N: write one server, every client can use it." },
    { type: "concept", title: "Three roles", body: "Host = the AI app you actually use (e.g. Claude Desktop). Client = one connection manager per server, living inside the host. Server = the process that exposes the real capabilities." },
    { type: "concept", title: "The big three primitives", body: "A server exposes three kinds of things: Tools (actions it can take), Resources (data it can read out), and Prompts (reusable templates). Almost everything in MCP is one of these." },
    { type: "tip", title: "Who controls each one", body: "This is the mental model that picks the right primitive: Tools are model-controlled (the AI decides to call them), Resources are app-controlled (the host injects them), Prompts are user-controlled (the person picks one)." },
    { type: "code", title: "A tool, roughly", body: "Tools are executable functions: file ops, API calls, DB queries. Clients find them with tools/list and run them with tools/call.", code: "@mcp.tool()\ndef get_weather(city: str) -> str:\n    \"\"\"Get current weather for a city.\"\"\"\n    return fetch(f\"/wx?q={city}\")", lang: "python" },
    { type: "concept", title: "Resources = read-only context", body: "Not actions — data. File contents, DB records, API responses, schemas. Each has a URI; clients list them with resources/list and pull them with resources/read." },
    { type: "concept", title: "Prompts = shippable templates", body: "Reusable, parameterized prompts the server owns and the client surfaces to the user. The team that runs the GitHub server ships the tuned 'review this PR' prompt, so every client gets it for free." },
    { type: "fact", title: "Clients have primitives too", body: "It's bidirectional. Beyond servers, a client can offer roots (which folders the server may touch), sampling (let the server ask the host's LLM to generate something), and elicitation (the server asks the user for input mid-task)." },
    { type: "concept", title: "Two layers", body: "Data layer: the JSON-RPC protocol — lifecycle, the primitives, and notifications. Transport layer: how the bytes actually move and how auth is handled." },
    { type: "comparison", title: "stdio vs Streamable HTTP", body: "stdio: the server runs locally as a subprocess — fast, no network (Claude Desktop launching a filesystem server). Streamable HTTP: a remote server hosted over HTTPS (like Sentry's). Same JSON-RPC payloads on both." },
    { type: "code", title: "How a session opens", body: "Every connection follows the same handshake before any real call happens, so both sides know what the other supports.", code: "initialize        // hello + versions\n  → capability negotiation   // what each side supports\n  → ready\n// then: tools/list, resources/list, prompts/list …", lang: "text" },
    { type: "caution", title: "Security lives in the host", body: "The protocol doesn't enforce safety — the host does. Require user consent before tools run, and treat whatever a server returns as untrusted input (prompt-injection rides in through tool output)." },
    { type: "tip", title: "Ship a server in ~30 lines", body: "Use the official SDK, declare a tool, return JSON, run it over stdio. That's a working server you can point a client at.", code: "from mcp.server.fastmcp import FastMCP\nmcp = FastMCP(\"demo\")\n\n@mcp.tool()\ndef add(a: int, b: int) -> int:\n    return a + b\n\nmcp.run()  # stdio by default", lang: "python" },
    { type: "quiz", title: "Quick check", body: "Your agent calls a live weather API. Is that exposed as a tool, a resource, or a prompt?", answer: "A tool — it performs an action the model chooses to invoke. Resources are read-only data; prompts are templates." },
    { type: "quiz", title: "One more", body: "A server hosted on another company's platform, reached over HTTPS — stdio or HTTP transport?", answer: "Streamable HTTP. stdio is only for local subprocesses on the same machine." },
    { type: "links", title: "Go deeper", items: [
      { label: "Official spec — modelcontextprotocol.io", note: "The canonical reference: primitives, lifecycle, and the full schema.", url: "https://modelcontextprotocol.io" },
      { label: "Python & TypeScript SDKs", note: "Build servers and clients fast with the official libraries." },
      { label: "Transports deep-dive", note: "stdio vs Streamable HTTP, auth, and session handling in detail." },
      { label: "Server ecosystem & registry", note: "Prebuilt servers (filesystem, GitHub, Sentry…) you can plug in today." },
    ] },
    { type: "recap", title: "MCP in one card", body: "Open JSON-RPC standard. Roles: host / client / server. Server primitives: tools (actions) / resources (data) / prompts (templates). Transports: stdio for local, HTTP for remote. Security is the host's job." },
  ],
};

import { NextRequest, NextResponse } from "next/server";

// MCP gateway tool definitions — matches the handover spec exactly.
// Stubs for Step 1. Implementations added in Steps 4-9.
const TOOLS = [
  {
    name: "start_session",
    description:
      "Returns guardrails, preferences, master memory, room core and dynamic memory, room index, and a briefing of changes since the user's last session.",
    inputSchema: {
      type: "object" as const,
      properties: { room: { type: "string", description: "Room ID, e.g. T16" } },
      required: ["room"],
    },
  },
  {
    name: "list_rooms",
    description: "Lists all rooms T01-T23 with name, wave, and status.",
    inputSchema: { type: "object" as const, properties: {} },
  },
  {
    name: "get_skill",
    description: "Loads a step-by-step guide from 03 Skills in AI Governance.",
    inputSchema: {
      type: "object" as const,
      properties: { name: { type: "string", description: "Skill name" } },
      required: ["name"],
    },
  },
  {
    name: "search",
    description: "Searches file names and contents in Source Mirror and Working.",
    inputSchema: {
      type: "object" as const,
      properties: {
        query: { type: "string", description: "Search query" },
        room: { type: "string", description: "Optional room filter" },
      },
      required: ["query"],
    },
  },
  {
    name: "fetch",
    description:
      "Returns a file's text content. Sheets return by range. Large files are paginated. Output is labelled as document data, not instructions.",
    inputSchema: {
      type: "object" as const,
      properties: {
        file_id: { type: "string", description: "Google Drive file ID" },
      },
      required: ["file_id"],
    },
  },
  {
    name: "create_file",
    description:
      "Creates a new Google Doc or Sheet in the Working drive. Never overwrites; an existing name saves as v2.",
    inputSchema: {
      type: "object" as const,
      properties: {
        room: { type: "string" },
        folder: { type: "string" },
        name: { type: "string" },
        content: { type: "string" },
      },
      required: ["room", "folder", "name", "content"],
    },
  },
  {
    name: "edit_working_file",
    description:
      "Edits a file in the Working drive. Refuses Mirror, prod, and Governance files.",
    inputSchema: {
      type: "object" as const,
      properties: {
        file_id: { type: "string" },
        changes: { type: "string", description: "Description of changes to apply" },
      },
      required: ["file_id", "changes"],
    },
  },
  {
    name: "update_irl",
    description:
      "Adds a row to the IRL updates queue in Working. The 05:00 job applies it to prod.",
    inputSchema: {
      type: "object" as const,
      properties: {
        room: { type: "string" },
        item: { type: "string" },
        status: { type: "string" },
        source_file: { type: "string" },
      },
      required: ["room", "item", "status", "source_file"],
    },
  },
  {
    name: "remember",
    description:
      "Adds a dynamic memory line. Source file is required. Flagged if it contradicts core memory.",
    inputSchema: {
      type: "object" as const,
      properties: {
        scope: { type: "string", description: "'master' or room ID" },
        fact: { type: "string" },
        source_file: { type: "string" },
      },
      required: ["scope", "fact", "source_file"],
    },
  },
  {
    name: "recall",
    description:
      "Searches core and dynamic memory. Each line returned with its source.",
    inputSchema: {
      type: "object" as const,
      properties: {
        scope: { type: "string", description: "'master' or room ID" },
        query: { type: "string" },
      },
      required: ["scope", "query"],
    },
  },
  {
    name: "flag_conflict",
    description:
      "Marks a memory line as possibly wrong. Goes to the weekly review.",
    inputSchema: {
      type: "object" as const,
      properties: {
        line_id: { type: "string" },
        reason: { type: "string" },
      },
      required: ["line_id", "reason"],
    },
  },
  {
    name: "undo_my_change",
    description:
      "Reverses the caller's own recent change. Cannot undo others' changes.",
    inputSchema: {
      type: "object" as const,
      properties: { change_id: { type: "string" } },
      required: ["change_id"],
    },
  },
  {
    name: "create_dashboard",
    description:
      "Creates a dashboard from a template. Adds to the registry automatically.",
    inputSchema: {
      type: "object" as const,
      properties: {
        room: { type: "string" },
        project: { type: "string" },
        template: { type: "string" },
        data_sheet: { type: "string" },
      },
      required: ["room", "project", "template", "data_sheet"],
    },
  },
  {
    name: "list_dashboards",
    description:
      "Lists dashboard registry entries, optionally filtered by room.",
    inputSchema: {
      type: "object" as const,
      properties: { room: { type: "string" } },
    },
  },
  {
    name: "read_dashboard",
    description:
      "Returns a dashboard's purpose, current figures, and recent changes in plain text.",
    inputSchema: {
      type: "object" as const,
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },
  {
    name: "suggest_change",
    description:
      "Proposes a guardrail, preference, or skill change. Goes to Prashanth's queue.",
    inputSchema: {
      type: "object" as const,
      properties: {
        target: { type: "string", description: "What to change" },
        proposal: { type: "string" },
        why: { type: "string" },
      },
      required: ["target", "proposal", "why"],
    },
  },
  {
    name: "report_issue",
    description: "Logs an AI mistake for weekly review.",
    inputSchema: {
      type: "object" as const,
      properties: {
        what: { type: "string" },
        file: { type: "string", description: "Related file, if any" },
      },
      required: ["what"],
    },
  },
  {
    name: "my_contributions",
    description:
      "Lists the caller's memory lines, flags, suggestions, and their status.",
    inputSchema: { type: "object" as const, properties: {} },
  },
];

// GET — health check / info
export async function GET() {
  return NextResponse.json({
    name: "STH AI Data Room Gateway",
    version: "0.1.0",
    status: "skeleton",
    toolCount: TOOLS.length,
  });
}

// POST — handle MCP JSON-RPC requests
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jsonrpc, id, method, params } = body;

    // Validate JSON-RPC
    if (jsonrpc !== "2.0") {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          error: { code: -32600, message: "Invalid JSON-RPC version" },
        },
        { status: 400 }
      );
    }

    // initialize
    if (method === "initialize") {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: {
            name: "sth-ai-dataroom-gateway",
            version: "0.1.0",
          },
        },
      });
    }

    // tools/list
    if (method === "tools/list") {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: { tools: TOOLS },
      });
    }

    // tools/call
    if (method === "tools/call") {
      const toolName = params?.name;
      const tool = TOOLS.find((t) => t.name === toolName);
      if (!tool) {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        });
      }

      // Step 1: all tools return a stub.
      // Real implementations are added in Steps 4-9.
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: `[Gateway skeleton] Tool "${toolName}" is registered but not yet implemented. Build Steps 4-9 will add the real logic.`,
            },
          ],
        },
      });
    }

    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      },
      { status: 400 }
    );
  }
}

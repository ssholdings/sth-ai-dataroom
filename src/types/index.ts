// STH AI Data Room — shared types

export interface STHUser {
  id: string;
  name: string;
  email: string;
  image?: string;
}

// MCP tool call request
export interface MCPToolCall {
  jsonrpc: "2.0";
  id: string | number;
  method: "tools/call";
  params: {
    name: string;
    arguments: Record<string, unknown>;
  };
}

// MCP tool list request
export interface MCPToolList {
  jsonrpc: "2.0";
  id: string | number;
  method: "tools/list";
}

// Room info
export interface Room {
  id: string; // e.g. "T16"
  name: string; // e.g. "zvky"
  fullName: string; // e.g. "T16 zvky"
  wave: number; // 1 for pilot rooms
  folderId: string; // Google Drive folder ID
}

// Memory line format per handover spec:
// [Project tag, optional] Fact in one sentence · source: <file path or link> · added by <name>, <date>
export interface MemoryLine {
  id: string;
  scope: string; // "master" or room ID (e.g. "T16")
  layer: "core" | "dynamic";
  tag?: string; // project tag, optional
  fact: string;
  sourceFile: string;
  addedBy: string;
  addedDate: string; // ISO date
  challengesCore: boolean;
  status: "live" | "reverted";
}

// Activity log entry
export interface ActivityLogEntry {
  timestamp: string;
  userEmail: string;
  via: "gateway" | "drive" | "other";
  client: string;
  action: string;
  item: string; // file or memory line
  room: string;
  details: string;
}

// Dashboard registry entry
export interface Dashboard {
  id: string;
  room: string;
  project: string;
  template: string;
  dataSheetId: string;
  createdBy: string;
  createdDate: string;
}

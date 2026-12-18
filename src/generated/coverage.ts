/* eslint-disable */
/**
 * Generated from openapi/openapi.json — do not edit by hand.
 * Re-run with: npm run generate
 */
export interface CoveredOperation {
  method: string;
  path: string;
  operationId: string | null;
  tags: string[];
}

export const OPENAPI_OPERATIONS: CoveredOperation[] = [
  {
    "method": "GET",
    "path": "/analyses",
    "operationId": "list_analyses",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "DELETE",
    "path": "/analyses/{id}",
    "operationId": "delete_analysis",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/analyses/{id}",
    "operationId": "get_analysis",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "PATCH",
    "path": "/analyses/{id}",
    "operationId": "update_analysis",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/analyses/{id}/export",
    "operationId": "export_analysis",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/api_keys",
    "operationId": "list_api_keys",
    "tags": [
      "API keys"
    ]
  },
  {
    "method": "POST",
    "path": "/api_keys",
    "operationId": "create_api_key",
    "tags": [
      "API keys"
    ]
  },
  {
    "method": "DELETE",
    "path": "/api_keys/{id}",
    "operationId": "delete_api_key",
    "tags": [
      "API keys"
    ]
  },
  {
    "method": "GET",
    "path": "/api_keys/{id}",
    "operationId": "get_api_key",
    "tags": [
      "API keys"
    ]
  },
  {
    "method": "POST",
    "path": "/audio/transcriptions",
    "operationId": "transcriptions",
    "tags": [
      "OpenAI-compatible"
    ]
  },
  {
    "method": "GET",
    "path": "/automations",
    "operationId": "list_automations",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "POST",
    "path": "/automations",
    "operationId": "create_automation",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "DELETE",
    "path": "/automations/{id}",
    "operationId": "delete_automation",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "GET",
    "path": "/automations/{id}",
    "operationId": "get_automation",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "PATCH",
    "path": "/automations/{id}",
    "operationId": "update_automation",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "GET",
    "path": "/automations/{id}/runs",
    "operationId": "list_runs",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "POST",
    "path": "/automations/{id}/runs",
    "operationId": "start_automation_run",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "DELETE",
    "path": "/automations/{id}/runs/{run}",
    "operationId": "delete_run",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "GET",
    "path": "/automations/{id}/runs/{run}",
    "operationId": "get_run",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "POST",
    "path": "/automations/{id}/runs/{run}/answer",
    "operationId": "answer_run",
    "tags": [
      "Automations"
    ]
  },
  {
    "method": "GET",
    "path": "/boards",
    "operationId": "list_boards",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "DELETE",
    "path": "/boards/{id}",
    "operationId": "delete_board",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/boards/{id}",
    "operationId": "get_board",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "PATCH",
    "path": "/boards/{id}",
    "operationId": "update_board",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/boards/{id}/export",
    "operationId": "export_board",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/chat/completions",
    "operationId": "chat_completions",
    "tags": [
      "OpenAI-compatible"
    ]
  },
  {
    "method": "GET",
    "path": "/checks",
    "operationId": "list_checks",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "POST",
    "path": "/checks/{id}/answer",
    "operationId": "answer_check",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "GET",
    "path": "/connections",
    "operationId": "list_connections",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "DELETE",
    "path": "/connections/{id}",
    "operationId": "delete_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "GET",
    "path": "/connections/{id}",
    "operationId": "get_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "POST",
    "path": "/connections/{id}/pause",
    "operationId": "pause_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "POST",
    "path": "/connections/{id}/resume",
    "operationId": "resume_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "GET",
    "path": "/connections/{id}/shape",
    "operationId": "connection_shape",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "POST",
    "path": "/connections/{id}/sync",
    "operationId": "sync_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "POST",
    "path": "/connections/{id}/test",
    "operationId": "test_connection",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "GET",
    "path": "/connectors",
    "operationId": "list_connectors",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "GET",
    "path": "/connectors/{id}",
    "operationId": "get_connector",
    "tags": [
      "Connections"
    ]
  },
  {
    "method": "GET",
    "path": "/decks",
    "operationId": "list_decks",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "DELETE",
    "path": "/decks/{id}",
    "operationId": "delete_deck",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/decks/{id}",
    "operationId": "get_deck",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "PATCH",
    "path": "/decks/{id}",
    "operationId": "update_deck",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/decks/{id}/export",
    "operationId": "export_deck",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/documents/{id}",
    "operationId": "get_document",
    "tags": [
      "Documents"
    ]
  },
  {
    "method": "GET",
    "path": "/documents/{id}/elements",
    "operationId": "document_elements",
    "tags": [
      "Documents"
    ]
  },
  {
    "method": "GET",
    "path": "/documents/{id}/pages",
    "operationId": "document_pages",
    "tags": [
      "Documents"
    ]
  },
  {
    "method": "POST",
    "path": "/documents/passages",
    "operationId": "document_passages",
    "tags": [
      "Documents"
    ]
  },
  {
    "method": "POST",
    "path": "/embed_tokens",
    "operationId": "create_embed_token",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/events",
    "operationId": "list_events",
    "tags": [
      "Events"
    ]
  },
  {
    "method": "GET",
    "path": "/events/{id}",
    "operationId": "get_event",
    "tags": [
      "Events"
    ]
  },
  {
    "method": "GET",
    "path": "/events/stream",
    "operationId": "stream_events",
    "tags": [
      "Events"
    ]
  },
  {
    "method": "GET",
    "path": "/issues",
    "operationId": "list_issues",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "POST",
    "path": "/issues",
    "operationId": "create_issue",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "GET",
    "path": "/issues/{number}",
    "operationId": "get_issue",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "PATCH",
    "path": "/issues/{number}",
    "operationId": "update_issue",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "GET",
    "path": "/issues/{number}/comments",
    "operationId": "list_issue_comments",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "POST",
    "path": "/issues/{number}/comments",
    "operationId": "comment_issue",
    "tags": [
      "Issues"
    ]
  },
  {
    "method": "POST",
    "path": "/knowledge/ask",
    "operationId": "ask",
    "tags": [
      "Knowledge"
    ]
  },
  {
    "method": "GET",
    "path": "/knowledge/drift",
    "operationId": "drift",
    "tags": [
      "Knowledge"
    ]
  },
  {
    "method": "POST",
    "path": "/knowledge/query",
    "operationId": "query",
    "tags": [
      "Knowledge"
    ]
  },
  {
    "method": "GET",
    "path": "/knowledge/schema",
    "operationId": "schema",
    "tags": [
      "Knowledge"
    ]
  },
  {
    "method": "POST",
    "path": "/knowledge/search",
    "operationId": "search",
    "tags": [
      "Knowledge"
    ]
  },
  {
    "method": "GET",
    "path": "/me",
    "operationId": "get_me",
    "tags": [
      "Account"
    ]
  },
  {
    "method": "GET",
    "path": "/members",
    "operationId": "list_members",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "POST",
    "path": "/members",
    "operationId": "create_member",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "DELETE",
    "path": "/members/{id}",
    "operationId": "delete_member",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "PATCH",
    "path": "/members/{id}",
    "operationId": "update_member",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "GET",
    "path": "/models",
    "operationId": "list_models",
    "tags": [
      "OpenAI-compatible"
    ]
  },
  {
    "method": "GET",
    "path": "/ontology/draft",
    "operationId": "get_draft",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "PATCH",
    "path": "/ontology/settings",
    "operationId": "update_settings",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "GET",
    "path": "/operations",
    "operationId": "list_ops",
    "tags": [
      "Operations"
    ]
  },
  {
    "method": "GET",
    "path": "/operations/{id}",
    "operationId": "get_op",
    "tags": [
      "Operations"
    ]
  },
  {
    "method": "POST",
    "path": "/operations/{id}/cancel",
    "operationId": "cancel_op",
    "tags": [
      "Operations"
    ]
  },
  {
    "method": "GET",
    "path": "/operations/{id}/events",
    "operationId": "op_events",
    "tags": [
      "Operations"
    ]
  },
  {
    "method": "GET",
    "path": "/pages",
    "operationId": "list_pages",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "DELETE",
    "path": "/pages/{id}",
    "operationId": "delete_page",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/pages/{id}",
    "operationId": "get_page",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "PATCH",
    "path": "/pages/{id}",
    "operationId": "update_page",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/pages/{id}/export",
    "operationId": "export_page",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/proposals",
    "operationId": "list_proposals",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "GET",
    "path": "/proposals/{id}",
    "operationId": "get_proposal",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "POST",
    "path": "/proposals/{id}/approve",
    "operationId": "approve_proposal",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "POST",
    "path": "/proposals/{id}/reject",
    "operationId": "reject_proposal",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "GET",
    "path": "/reads/{id}",
    "operationId": "get_read",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "GET",
    "path": "/releases",
    "operationId": "list_releases",
    "tags": [
      "Releases"
    ]
  },
  {
    "method": "GET",
    "path": "/releases/{version}",
    "operationId": "get_release",
    "tags": [
      "Releases"
    ]
  },
  {
    "method": "POST",
    "path": "/releases/{version}/use",
    "operationId": "use_release",
    "tags": [
      "Releases"
    ]
  },
  {
    "method": "POST",
    "path": "/responses",
    "operationId": "responses",
    "tags": [
      "OpenAI-compatible"
    ]
  },
  {
    "method": "POST",
    "path": "/sculpt_runs",
    "operationId": "start_sculpt_run",
    "tags": [
      "Sculpt"
    ]
  },
  {
    "method": "GET",
    "path": "/service_accounts",
    "operationId": "list_service_accounts",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "POST",
    "path": "/service_accounts",
    "operationId": "create_service_account",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "DELETE",
    "path": "/service_accounts/{id}",
    "operationId": "delete_service_account",
    "tags": [
      "Members"
    ]
  },
  {
    "method": "GET",
    "path": "/sessions",
    "operationId": "list_sessions",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "POST",
    "path": "/sessions",
    "operationId": "create_session",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "GET",
    "path": "/sessions/{id}",
    "operationId": "get_session",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "POST",
    "path": "/sessions/{id}/cancel",
    "operationId": "cancel_session",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "GET",
    "path": "/sessions/{id}/events",
    "operationId": "session_events",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "POST",
    "path": "/sessions/{id}/interactions/{interaction_id}/respond",
    "operationId": "respond",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "POST",
    "path": "/sessions/{id}/messages",
    "operationId": "send_message",
    "tags": [
      "Assistant"
    ]
  },
  {
    "method": "GET",
    "path": "/sheets",
    "operationId": "list_sheets",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "DELETE",
    "path": "/sheets/{id}",
    "operationId": "delete_sheet",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/sheets/{id}",
    "operationId": "get_sheet",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "PATCH",
    "path": "/sheets/{id}",
    "operationId": "update_sheet",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "POST",
    "path": "/sheets/{id}/export",
    "operationId": "export_sheet",
    "tags": [
      "Artifacts"
    ]
  },
  {
    "method": "GET",
    "path": "/skills",
    "operationId": "list_skills",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "POST",
    "path": "/skills",
    "operationId": "create_skill",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "DELETE",
    "path": "/skills/{id}",
    "operationId": "delete_skill",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "GET",
    "path": "/skills/{id}",
    "operationId": "get_skill",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "PATCH",
    "path": "/skills/{id}",
    "operationId": "update_skill",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "POST",
    "path": "/skills/import",
    "operationId": "import_skill",
    "tags": [
      "Skills"
    ]
  },
  {
    "method": "GET",
    "path": "/slices",
    "operationId": "list_slices",
    "tags": [
      "Slices"
    ]
  },
  {
    "method": "POST",
    "path": "/slices",
    "operationId": "create_slice",
    "tags": [
      "Slices"
    ]
  },
  {
    "method": "DELETE",
    "path": "/slices/{id}",
    "operationId": "delete_slice",
    "tags": [
      "Slices"
    ]
  },
  {
    "method": "GET",
    "path": "/slices/{id}",
    "operationId": "get_slice",
    "tags": [
      "Slices"
    ]
  },
  {
    "method": "PATCH",
    "path": "/slices/{id}",
    "operationId": "update_slice",
    "tags": [
      "Slices"
    ]
  },
  {
    "method": "GET",
    "path": "/sources",
    "operationId": "list_sources",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "POST",
    "path": "/sources",
    "operationId": "create_source",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "DELETE",
    "path": "/sources/{id}",
    "operationId": "delete_source",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "GET",
    "path": "/sources/{id}",
    "operationId": "get_source",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "PATCH",
    "path": "/sources/{id}",
    "operationId": "update_source",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "POST",
    "path": "/sources/{id}/read",
    "operationId": "read_source",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "POST",
    "path": "/sources/{id}/upload_url",
    "operationId": "source_upload_url",
    "tags": [
      "Sources"
    ]
  },
  {
    "method": "POST",
    "path": "/tools/crawl",
    "operationId": "crawl",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "POST",
    "path": "/tools/extract",
    "operationId": "extract",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "POST",
    "path": "/tools/read",
    "operationId": "read",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "GET",
    "path": "/tools/results/{id}",
    "operationId": "result",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "POST",
    "path": "/tools/transcribe",
    "operationId": "transcribe",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "POST",
    "path": "/tools/upload_url",
    "operationId": "tool_upload_url",
    "tags": [
      "Tools"
    ]
  },
  {
    "method": "GET",
    "path": "/usage",
    "operationId": "get_usage",
    "tags": [
      "Usage"
    ]
  },
  {
    "method": "GET",
    "path": "/webhook_endpoints",
    "operationId": "list_endpoints",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "POST",
    "path": "/webhook_endpoints",
    "operationId": "create_endpoint",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "DELETE",
    "path": "/webhook_endpoints/{id}",
    "operationId": "delete_endpoint",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "GET",
    "path": "/webhook_endpoints/{id}",
    "operationId": "get_endpoint",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "PATCH",
    "path": "/webhook_endpoints/{id}",
    "operationId": "update_endpoint",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "GET",
    "path": "/webhook_endpoints/{id}/deliveries",
    "operationId": "list_deliveries",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "GET",
    "path": "/webhook_endpoints/{id}/deliveries/{delivery}",
    "operationId": "get_delivery",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "POST",
    "path": "/webhook_endpoints/{id}/replay",
    "operationId": "replay",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "POST",
    "path": "/webhook_endpoints/{id}/roll_secret",
    "operationId": "roll_secret",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "POST",
    "path": "/webhook_endpoints/{id}/test",
    "operationId": "test_endpoint",
    "tags": [
      "Webhooks"
    ]
  },
  {
    "method": "GET",
    "path": "/workspaces",
    "operationId": "list_workspaces",
    "tags": [
      "Workspaces"
    ]
  },
  {
    "method": "POST",
    "path": "/workspaces",
    "operationId": "create_workspace",
    "tags": [
      "Workspaces"
    ]
  },
  {
    "method": "DELETE",
    "path": "/workspaces/{ws}",
    "operationId": "delete_workspace",
    "tags": [
      "Workspaces"
    ]
  },
  {
    "method": "GET",
    "path": "/workspaces/{ws}",
    "operationId": "get_workspace",
    "tags": [
      "Workspaces"
    ]
  },
  {
    "method": "PATCH",
    "path": "/workspaces/{ws}",
    "operationId": "update_workspace",
    "tags": [
      "Workspaces"
    ]
  }
] as const;

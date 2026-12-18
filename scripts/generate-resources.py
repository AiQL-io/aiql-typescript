#!/usr/bin/env python3
"""Generate src/resources/*.ts with full OpenAPI path coverage."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / "openapi" / "openapi.json").read_text())
OUT_DIR = ROOT / "src" / "resources"
OUT_DIR.mkdir(parents=True, exist_ok=True)

OPS: dict[tuple[str, str], dict] = {}
for path, methods in SPEC["paths"].items():
    for method, op in methods.items():
        if method not in {"get", "post", "put", "patch", "delete", "head", "options"}:
            continue
        OPS[(method.upper(), path)] = op


def path_params(path: str) -> list[str]:
    params: list[str] = []
    for seg in path.strip("/").split("/"):
        if seg.startswith("{") and seg.endswith("}"):
            name = seg[1:-1]
            if name == "interaction_id":
                name = "interactionId"
            params.append(name)
    return params


def path_js(path: str) -> str:
    out = "`"
    for seg in path.strip("/").split("/"):
        if seg.startswith("{") and seg.endswith("}"):
            name = seg[1:-1]
            if name == "interaction_id":
                name = "interactionId"
            out += f"/${{encodeURIComponent({name})}}"
        else:
            out += "/" + seg
    return out + "`"


def has_json_body(op: dict) -> bool:
    rb = op.get("requestBody") or {}
    return "application/json" in (rb.get("content") or {})


def has_multipart(op: dict) -> bool:
    rb = op.get("requestBody") or {}
    return "multipart/form-data" in (rb.get("content") or {})


def query_params(op: dict) -> list[dict]:
    return [p for p in op.get("parameters", []) if p.get("in") == "query"]


HEADER = '''import type { HttpClient } from "../core/http.js";
import type { ListParams, QueryParams, RequestOptions } from "../types.js";

function asQuery(params?: Record<string, unknown> | null): QueryParams | undefined {
  if (!params) return undefined;
  const out: QueryParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    out[key] = value as QueryParams[string];
  }
  return out;
}
'''

COVERED: list[tuple[str, str]] = []


def emit_method(lines: list[str], method: str, path: str, name: str, indent: int = 2) -> None:
    op = OPS[(method, path)]
    params = path_params(path)
    qparams = query_params(op)
    body = has_json_body(op)
    multipart = has_multipart(op)
    stream = path.endswith("/stream") or path == "/events/stream"
    sp = " " * indent

    args: list[str] = [f"{p}: string" for p in params]

    # Avoid reserved word for method name `import`
    method_name = name
    if method_name == "import":
        method_name = "import_"
        # We'll export as import via quoted property instead
        method_name = 'import'

    needs_query = bool(qparams)
    needs_body = body or multipart or (
        method in {"POST", "PATCH", "PUT"} and bool(op.get("requestBody"))
    )

    # signature building
    sig_parts: list[str] = list(args)
    if needs_query and method == "GET":
        sig_parts.append("query?: ListParams & Record<string, unknown>")
    if needs_body:
        if multipart:
            sig_parts.append("body?: FormData | Record<string, unknown>")
        else:
            sig_parts.append("body?: unknown")
    elif method in {"POST", "PATCH", "PUT"} and not needs_body:
        # allow optional empty body posts
        pass
    if needs_query and method != "GET":
        sig_parts.append("query?: Record<string, unknown>")
    sig_parts.append("options?: RequestOptions")

    # For `import` use quoted method
    if name == "import":
        lines.append(f'{sp}"import"({", ".join(sig_parts)}): Promise<unknown> {{')
    else:
        lines.append(f"{sp}{name}({', '.join(sig_parts)}): Promise<unknown> {{")

    lines.append(f"{sp}  return this.http.request({{")
    lines.append(f'{sp}    method: "{method}",')
    lines.append(f"{sp}    path: {path_js(path)},")
    if needs_query:
        lines.append(f"{sp}    query: asQuery(query),")
    if multipart:
        lines.append(f"{sp}    ...(body instanceof FormData ? {{ formData: body }} : body !== undefined ? {{ body }} : {{}}),")
    elif needs_body:
        lines.append(f"{sp}    body,")
    if stream:
        lines.append(f"{sp}    stream: true,")
    lines.append(f"{sp}    ...options,")
    lines.append(f"{sp}  }});")
    lines.append(f"{sp}}}")
    lines.append("")
    COVERED.append((method, path))


def write_resource(filename: str, class_name: str, methods: list[tuple[str, str, str]], extras: str = "") -> None:
    lines = [HEADER, extras, f"export class {class_name} {{"] if extras else [HEADER, f"export class {class_name} {{"]
    # cleanup empty extras
    lines = [HEADER]
    if extras:
        lines.append(extras.rstrip() + "\n")
    lines.append(f"export class {class_name} {{")
    lines.append("  constructor(private readonly http: HttpClient) {}")
    lines.append("")
    for method, path, name in methods:
        emit_method(lines, method, path, name)
    lines.append("}")
    lines.append("")
    (OUT_DIR / filename).write_text("\n".join(lines))


# --- Individual resources ---

write_resource(
    "account.ts",
    "AccountResource",
    [("GET", "/me", "me")],
)

write_resource(
    "api-keys.ts",
    "ApiKeysResource",
    [
        ("GET", "/api_keys", "list"),
        ("POST", "/api_keys", "create"),
        ("GET", "/api_keys/{id}", "get"),
        ("DELETE", "/api_keys/{id}", "delete"),
    ],
)

write_resource(
    "workspaces.ts",
    "WorkspacesResource",
    [
        ("GET", "/workspaces", "list"),
        ("POST", "/workspaces", "create"),
        ("GET", "/workspaces/{ws}", "get"),
        ("PATCH", "/workspaces/{ws}", "update"),
        ("DELETE", "/workspaces/{ws}", "delete"),
    ],
)

write_resource(
    "members.ts",
    "MembersResource",
    [
        ("GET", "/members", "list"),
        ("POST", "/members", "create"),
        ("PATCH", "/members/{id}", "update"),
        ("DELETE", "/members/{id}", "delete"),
    ],
)

write_resource(
    "service-accounts.ts",
    "ServiceAccountsResource",
    [
        ("GET", "/service_accounts", "list"),
        ("POST", "/service_accounts", "create"),
        ("DELETE", "/service_accounts/{id}", "delete"),
    ],
)

write_resource(
    "sources.ts",
    "SourcesResource",
    [
        ("GET", "/sources", "list"),
        ("POST", "/sources", "create"),
        ("GET", "/sources/{id}", "get"),
        ("PATCH", "/sources/{id}", "update"),
        ("DELETE", "/sources/{id}", "delete"),
        ("POST", "/sources/{id}/read", "read"),
        ("POST", "/sources/{id}/upload_url", "uploadUrl"),
        ("GET", "/reads/{id}", "getRead"),
    ],
)

write_resource(
    "documents.ts",
    "DocumentsResource",
    [
        ("GET", "/documents/{id}", "get"),
        ("GET", "/documents/{id}/elements", "elements"),
        ("GET", "/documents/{id}/pages", "pages"),
        ("POST", "/documents/passages", "passages"),
    ],
)

write_resource(
    "knowledge.ts",
    "KnowledgeResource",
    [
        ("POST", "/knowledge/ask", "ask"),
        ("POST", "/knowledge/search", "search"),
        ("POST", "/knowledge/query", "query"),
        ("GET", "/knowledge/schema", "schema"),
        ("GET", "/knowledge/drift", "drift"),
    ],
)

write_resource(
    "tools.ts",
    "ToolsResource",
    [
        ("POST", "/tools/read", "read"),
        ("POST", "/tools/transcribe", "transcribe"),
        ("POST", "/tools/crawl", "crawl"),
        ("POST", "/tools/extract", "extract"),
        ("POST", "/tools/upload_url", "uploadUrl"),
        ("GET", "/tools/results/{id}", "result"),
    ],
)

# OpenAI nested
openai_lines = [HEADER]
openai_lines.append(
    """export class OpenAIChatResource {
  constructor(private readonly http: HttpClient) {}

  completions(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/chat/completions`,
      body,
      ...options,
    });
  }
}

export class OpenAIAudioResource {
  constructor(private readonly http: HttpClient) {}

  transcriptions(body?: FormData | Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/audio/transcriptions`,
      ...(body instanceof FormData ? { formData: body } : body !== undefined ? { body } : {}),
      ...options,
    });
  }
}

export class OpenAIResource {
  readonly chat: OpenAIChatResource;
  readonly audio: OpenAIAudioResource;

  constructor(private readonly http: HttpClient) {
    this.chat = new OpenAIChatResource(http);
    this.audio = new OpenAIAudioResource(http);
  }

  responses(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/responses`,
      body,
      ...options,
    });
  }

  models(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/models`,
      query: asQuery(query),
      ...options,
    });
  }
}
"""
)
COVERED.extend(
    [
        ("POST", "/chat/completions"),
        ("POST", "/audio/transcriptions"),
        ("POST", "/responses"),
        ("GET", "/models"),
    ]
)
(OUT_DIR / "openai.ts").write_text("\n".join(openai_lines))

write_resource(
    "sessions.ts",
    "SessionsResource",
    [
        ("GET", "/sessions", "list"),
        ("POST", "/sessions", "create"),
        ("GET", "/sessions/{id}", "get"),
        ("POST", "/sessions/{id}/cancel", "cancel"),
        ("GET", "/sessions/{id}/events", "events"),
        ("POST", "/sessions/{id}/messages", "sendMessage"),
        ("POST", "/sessions/{id}/interactions/{interaction_id}/respond", "respond"),
    ],
)

# Artifacts
artifacts = [HEADER]
artifacts.append(
    """class ArtifactCollection {
  constructor(protected readonly http: HttpClient, private readonly basePath: string) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: this.basePath, query: asQuery(query), ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `${this.basePath}/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `${this.basePath}/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `${this.basePath}/${encodeURIComponent(id)}`, ...options });
  }

  export(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `${this.basePath}/${encodeURIComponent(id)}/export`, body, ...options });
  }
}

export class AnalysesResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/analyses"); }
}
export class BoardsResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/boards"); }
}
export class DecksResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/decks"); }
}
export class PagesResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/pages"); }
}
export class SheetsResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/sheets"); }
}

export class EmbedTokensResource {
  constructor(private readonly http: HttpClient) {}

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/embed_tokens`, body, ...options });
  }
}

export class ArtifactsResource {
  readonly analyses: AnalysesResource;
  readonly boards: BoardsResource;
  readonly decks: DecksResource;
  readonly sheets: SheetsResource;
  readonly pages: PagesResource;
  readonly embedTokens: EmbedTokensResource;

  constructor(http: HttpClient) {
    this.analyses = new AnalysesResource(http);
    this.boards = new BoardsResource(http);
    this.decks = new DecksResource(http);
    this.sheets = new SheetsResource(http);
    this.pages = new PagesResource(http);
    this.embedTokens = new EmbedTokensResource(http);
  }
}
"""
)
for kind in ["analyses", "boards", "decks", "pages", "sheets"]:
    COVERED.extend(
        [
            ("GET", f"/{kind}"),
            ("GET", f"/{kind}/{{id}}"),
            ("PATCH", f"/{kind}/{{id}}"),
            ("DELETE", f"/{kind}/{{id}}"),
            ("POST", f"/{kind}/{{id}}/export"),
        ]
    )
COVERED.append(("POST", "/embed_tokens"))
(OUT_DIR / "artifacts.ts").write_text("\n".join(artifacts))

write_resource(
    "operations.ts",
    "OperationsResource",
    [
        ("GET", "/operations", "list"),
        ("GET", "/operations/{id}", "get"),
        ("POST", "/operations/{id}/cancel", "cancel"),
        ("GET", "/operations/{id}/events", "events"),
    ],
)

write_resource(
    "events.ts",
    "EventsResource",
    [
        ("GET", "/events", "list"),
        ("GET", "/events/{id}", "get"),
        ("GET", "/events/stream", "stream"),
    ],
)

# Webhooks with nested deliveries
webhooks = [HEADER]
webhooks.append(
    """export class WebhookDeliveriesResource {
  constructor(private readonly http: HttpClient) {}

  list(id: string, query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/webhook_endpoints/${encodeURIComponent(id)}/deliveries`,
      query: asQuery(query),
      ...options,
    });
  }

  get(id: string, delivery: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/webhook_endpoints/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(delivery)}`,
      ...options,
    });
  }
}

export class WebhooksResource {
  readonly deliveries: WebhookDeliveriesResource;

  constructor(private readonly http: HttpClient) {
    this.deliveries = new WebhookDeliveriesResource(http);
  }

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/webhook_endpoints`, query: asQuery(query), ...options });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints`, body, ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/webhook_endpoints/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/webhook_endpoints/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `/webhook_endpoints/${encodeURIComponent(id)}`, ...options });
  }

  replay(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/replay`, body, ...options });
  }

  rollSecret(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/roll_secret`, body, ...options });
  }

  test(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/test`, body, ...options });
  }
}
"""
)
COVERED.extend(
    [
        ("GET", "/webhook_endpoints"),
        ("POST", "/webhook_endpoints"),
        ("GET", "/webhook_endpoints/{id}"),
        ("PATCH", "/webhook_endpoints/{id}"),
        ("DELETE", "/webhook_endpoints/{id}"),
        ("GET", "/webhook_endpoints/{id}/deliveries"),
        ("GET", "/webhook_endpoints/{id}/deliveries/{delivery}"),
        ("POST", "/webhook_endpoints/{id}/replay"),
        ("POST", "/webhook_endpoints/{id}/roll_secret"),
        ("POST", "/webhook_endpoints/{id}/test"),
    ]
)
(OUT_DIR / "webhooks.ts").write_text("\n".join(webhooks))

write_resource(
    "connections.ts",
    "ConnectionsResource",
    [
        ("GET", "/connections", "list"),
        ("GET", "/connections/{id}", "get"),
        ("DELETE", "/connections/{id}", "delete"),
        ("POST", "/connections/{id}/pause", "pause"),
        ("POST", "/connections/{id}/resume", "resume"),
        ("POST", "/connections/{id}/sync", "sync"),
        ("POST", "/connections/{id}/test", "test"),
        ("GET", "/connections/{id}/shape", "shape"),
    ],
)

write_resource(
    "connectors.ts",
    "ConnectorsResource",
    [
        ("GET", "/connectors", "list"),
        ("GET", "/connectors/{id}", "get"),
    ],
)

# Sculpt nested
sculpt = [HEADER]
sculpt.append(
    """export class SculptRunsResource {
  constructor(private readonly http: HttpClient) {}

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/sculpt_runs`, body, ...options });
  }
}

export class OntologyResource {
  constructor(private readonly http: HttpClient) {}

  getDraft(options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/ontology/draft`, ...options });
  }

  updateSettings(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/ontology/settings`, body, ...options });
  }
}

export class ChecksResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/checks`, query: asQuery(query), ...options });
  }

  answer(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/checks/${encodeURIComponent(id)}/answer`, body, ...options });
  }
}

export class ProposalsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/proposals`, query: asQuery(query), ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/proposals/${encodeURIComponent(id)}`, ...options });
  }

  approve(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/proposals/${encodeURIComponent(id)}/approve`, body, ...options });
  }

  reject(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/proposals/${encodeURIComponent(id)}/reject`, body, ...options });
  }
}

export class SculptResource {
  readonly runs: SculptRunsResource;
  readonly ontology: OntologyResource;
  readonly checks: ChecksResource;
  readonly proposals: ProposalsResource;

  constructor(http: HttpClient) {
    this.runs = new SculptRunsResource(http);
    this.ontology = new OntologyResource(http);
    this.checks = new ChecksResource(http);
    this.proposals = new ProposalsResource(http);
  }
}
"""
)
COVERED.extend(
    [
        ("POST", "/sculpt_runs"),
        ("GET", "/ontology/draft"),
        ("PATCH", "/ontology/settings"),
        ("GET", "/checks"),
        ("POST", "/checks/{id}/answer"),
        ("GET", "/proposals"),
        ("GET", "/proposals/{id}"),
        ("POST", "/proposals/{id}/approve"),
        ("POST", "/proposals/{id}/reject"),
    ]
)
(OUT_DIR / "sculpt.ts").write_text("\n".join(sculpt))

write_resource(
    "releases.ts",
    "ReleasesResource",
    [
        ("GET", "/releases", "list"),
        ("GET", "/releases/{version}", "get"),
        ("POST", "/releases/{version}/use", "use"),
    ],
)

write_resource(
    "issues.ts",
    "IssuesResource",
    [
        ("GET", "/issues", "list"),
        ("POST", "/issues", "create"),
        ("GET", "/issues/{number}", "get"),
        ("PATCH", "/issues/{number}", "update"),
        ("GET", "/issues/{number}/comments", "listComments"),
        ("POST", "/issues/{number}/comments", "createComment"),
    ],
)

write_resource(
    "slices.ts",
    "SlicesResource",
    [
        ("GET", "/slices", "list"),
        ("POST", "/slices", "create"),
        ("GET", "/slices/{id}", "get"),
        ("PATCH", "/slices/{id}", "update"),
        ("DELETE", "/slices/{id}", "delete"),
    ],
)

write_resource(
    "skills.ts",
    "SkillsResource",
    [
        ("GET", "/skills", "list"),
        ("POST", "/skills", "create"),
        ("POST", "/skills/import", "import"),
        ("GET", "/skills/{id}", "get"),
        ("PATCH", "/skills/{id}", "update"),
        ("DELETE", "/skills/{id}", "delete"),
    ],
)

# Automations with nested runs
automations = [HEADER]
automations.append(
    """export class AutomationRunsResource {
  constructor(private readonly http: HttpClient) {}

  list(id: string, query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/automations/${encodeURIComponent(id)}/runs`,
      query: asQuery(query),
      ...options,
    });
  }

  create(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/automations/${encodeURIComponent(id)}/runs`,
      body,
      ...options,
    });
  }

  get(id: string, run: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}`,
      ...options,
    });
  }

  delete(id: string, run: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}`,
      ...options,
    });
  }

  answer(id: string, run: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}/answer`,
      body,
      ...options,
    });
  }
}

export class AutomationsResource {
  readonly runs: AutomationRunsResource;

  constructor(private readonly http: HttpClient) {
    this.runs = new AutomationRunsResource(http);
  }

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/automations`, query: asQuery(query), ...options });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/automations`, body, ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/automations/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/automations/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `/automations/${encodeURIComponent(id)}`, ...options });
  }
}
"""
)
COVERED.extend(
    [
        ("GET", "/automations"),
        ("POST", "/automations"),
        ("GET", "/automations/{id}"),
        ("PATCH", "/automations/{id}"),
        ("DELETE", "/automations/{id}"),
        ("GET", "/automations/{id}/runs"),
        ("POST", "/automations/{id}/runs"),
        ("GET", "/automations/{id}/runs/{run}"),
        ("DELETE", "/automations/{id}/runs/{run}"),
        ("POST", "/automations/{id}/runs/{run}/answer"),
    ]
)
(OUT_DIR / "automations.ts").write_text("\n".join(automations))

write_resource(
    "usage.ts",
    "UsageResource",
    [("GET", "/usage", "get")],
)

# Coverage file used by tests + client wiring check
coverage_path = ROOT / "src" / "generated" / "sdk-coverage.ts"
coverage_path.parent.mkdir(parents=True, exist_ok=True)
unique = sorted(set(COVERED))
coverage_path.write_text(
    "/* Generated by scripts/generate-resources.py — do not edit by hand. */\n"
    "export const SDK_COVERED_OPERATIONS: Array<{ method: string; path: string }> = "
    + json.dumps([{"method": m, "path": p} for m, p in unique], indent=2)
    + " as const;\n"
)

missing = []
for path, methods in SPEC["paths"].items():
    for method in methods:
        if method not in {"get", "post", "put", "patch", "delete", "head", "options"}:
            continue
        key = (method.upper(), path)
        if key not in set(unique):
            missing.append(key)

print(f"covered {len(unique)} operations")
if missing:
    print("MISSING:")
    for m in missing:
        print(" ", m)
    raise SystemExit(1)
print("all openapi operations covered")

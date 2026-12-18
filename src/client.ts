import {
  HttpClient,
  resolveApiKey,
  resolveBaseUrl,
  resolveWorkspace,
  extractResponseMetadata,
  DEFAULT_VERSION,
} from "./core/http.js";
import type { AiQLOptions, RequestOptions, ResponseMetadata } from "./types.js";
import type { InternalRequest } from "./core/http.js";

import { AccountResource } from "./resources/account.js";
import { ApiKeysResource } from "./resources/api-keys.js";
import { WorkspacesResource } from "./resources/workspaces.js";
import { MembersResource } from "./resources/members.js";
import { ServiceAccountsResource } from "./resources/service-accounts.js";
import { SourcesResource } from "./resources/sources.js";
import { DocumentsResource } from "./resources/documents.js";
import { KnowledgeResource } from "./resources/knowledge.js";
import { ToolsResource } from "./resources/tools.js";
import { OpenAIResource } from "./resources/openai.js";
import { SessionsResource } from "./resources/sessions.js";
import { ArtifactsResource } from "./resources/artifacts.js";
import { OperationsResource } from "./resources/operations.js";
import { EventsResource } from "./resources/events.js";
import { WebhooksResource } from "./resources/webhooks.js";
import { ConnectionsResource } from "./resources/connections.js";
import { ConnectorsResource } from "./resources/connectors.js";
import { SculptResource } from "./resources/sculpt.js";
import { ReleasesResource } from "./resources/releases.js";
import { IssuesResource } from "./resources/issues.js";
import { SlicesResource } from "./resources/slices.js";
import { SkillsResource } from "./resources/skills.js";
import { AutomationsResource } from "./resources/automations.js";
import { UsageResource } from "./resources/usage.js";
import {
  constructWebhookEvent,
  verifyWebhookSignature,
} from "./webhooks.js";

export class AiQL {
  readonly account: AccountResource;
  readonly apiKeys: ApiKeysResource;
  readonly workspaces: WorkspacesResource;
  readonly members: MembersResource;
  readonly serviceAccounts: ServiceAccountsResource;
  readonly sources: SourcesResource;
  readonly documents: DocumentsResource;
  readonly knowledge: KnowledgeResource;
  readonly tools: ToolsResource;
  readonly openai: OpenAIResource;
  readonly sessions: SessionsResource;
  readonly artifacts: ArtifactsResource;
  readonly operations: OperationsResource;
  readonly events: EventsResource;
  readonly webhooks: WebhooksResource;
  readonly connections: ConnectionsResource;
  readonly connectors: ConnectorsResource;
  readonly sculpt: SculptResource;
  readonly releases: ReleasesResource;
  readonly issues: IssuesResource;
  readonly slices: SlicesResource;
  readonly skills: SkillsResource;
  readonly automations: AutomationsResource;
  readonly usage: UsageResource;

  readonly webhooksCrypto = {
    verifySignature: verifyWebhookSignature,
    constructEvent: constructWebhookEvent,
  };

  private readonly http: HttpClient;

  constructor(options: AiQLOptions = {}) {
    this.http = new HttpClient({
      apiKey: resolveApiKey(options.apiKey),
      baseUrl: resolveBaseUrl(options.baseUrl),
      workspace: resolveWorkspace(options.workspace),
      version: options.version ?? DEFAULT_VERSION,
      maxRetries: options.maxRetries,
      fetch: options.fetch,
      defaultHeaders: options.defaultHeaders,
    });

    this.account = new AccountResource(this.http);
    this.apiKeys = new ApiKeysResource(this.http);
    this.workspaces = new WorkspacesResource(this.http);
    this.members = new MembersResource(this.http);
    this.serviceAccounts = new ServiceAccountsResource(this.http);
    this.sources = new SourcesResource(this.http);
    this.documents = new DocumentsResource(this.http);
    this.knowledge = new KnowledgeResource(this.http);
    this.tools = new ToolsResource(this.http);
    this.openai = new OpenAIResource(this.http);
    this.sessions = new SessionsResource(this.http);
    this.artifacts = new ArtifactsResource(this.http);
    this.operations = new OperationsResource(this.http);
    this.events = new EventsResource(this.http);
    this.webhooks = new WebhooksResource(this.http);
    this.connections = new ConnectionsResource(this.http);
    this.connectors = new ConnectorsResource(this.http);
    this.sculpt = new SculptResource(this.http);
    this.releases = new ReleasesResource(this.http);
    this.issues = new IssuesResource(this.http);
    this.slices = new SlicesResource(this.http);
    this.skills = new SkillsResource(this.http);
    this.automations = new AutomationsResource(this.http);
    this.usage = new UsageResource(this.http);
  }

  get baseUrl(): string {
    return this.http.baseUrl;
  }

  get version(): string {
    return this.http.version;
  }

  get workspace(): string | undefined {
    return this.http.workspace;
  }

  get lastResponse(): ResponseMetadata | null {
    return this.http.lastResponse;
  }

  request<T>(input: InternalRequest): Promise<T> {
    return this.http.request<T>(input);
  }

  requestWithResponse<T>(
    input: InternalRequest,
  ): Promise<{ data: T; response: ResponseMetadata }> {
    return this.http.requestWithResponse<T>(input);
  }
}

export { extractResponseMetadata };
export type { RequestOptions, ResponseMetadata };

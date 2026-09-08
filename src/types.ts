export type { Page, PaginationParams } from "./core/pagination";
export type { FetchLike } from "./core/http";

export interface AiQLOptions {
  apiKey?: string;
  baseUrl?: string;
  workspaceId?: string;
  fetch?: import("./core/http").FetchLike;
}

export interface WorkspaceScoped {
  workspaceId?: string;
}

export interface IngestionDeleteParams extends WorkspaceScoped {
  force?: boolean;
}

export interface ListParams extends WorkspaceScoped {
  limit?: number;
  cursor?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceCreateParams {
  name: string;
  description?: string | null;
}

export interface WorkspaceUpdateParams {
  name?: string | null;
  description?: string | null;
}

export interface StageTimestamps {
  started_at: string | null;
  completed_at: string | null;
  failed_at: string | null;
}

export interface StageProgress {
  completed: number;
  total: number;
  is_approximate: boolean;
  eta_at: string | null;
}

export interface ProcessingState {
  current_step: string | null;
  percent_complete: number | null;
  steps: Record<string, StageTimestamps>;
  progress: Record<string, StageProgress>;
}

export interface Ingestion {
  id: string;
  url: string;
  status: string;
  name: string | null;
  filename: string | null;
  size: number | null;
  mime_type: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string | null;
  updated_at: string | null;
  processing: ProcessingState;
}

export type IngestionFile = Blob | File | Uint8Array | ArrayBuffer;

export interface IngestionCreateParams extends WorkspaceScoped {
  url?: string;
  file?: IngestionFile;
  filename?: string;
  metadata?: Record<string, unknown>;
}

export interface QueryTextStep {
  text: string;
}

export interface QueryToolStep {
  tool: string;
}

export type QueryStep = QueryTextStep | QueryToolStep;

export interface Query {
  id: string;
  content: string;
  output: string | null;
  steps: QueryStep[];
  status: string;
}

export interface QueryCreateParams extends WorkspaceScoped {
  content: string;
  parent_id?: string;
  mode?: "ask" | "reason" | "build";
  visualize?: boolean;
  interactive?: boolean;
  context?: {
    canvasId?: string;
    deckId?: string;
    writtenDocumentId?: string;
    appId?: string;
    dashboardId?: string;
    documentId?: string;
    contextNodes?: Record<string, unknown>[];
  };
  tool_results?: Record<string, unknown>;
}

export interface QuerySource {
  id: string;
  filename: string | null;
  title: string | null;
  summary: string | null;
  metadata: Record<string, unknown> | null;
  url: string;
  reference_count: number;
}

export interface Source {
  id: string;
  filename: string | null;
  url: string | null;
  title: string | null;
  summary: string | null;
  pages_count: number;
  chunks_count: number;
  classes_count: number;
  object_properties_count: number;
  data_properties_count: number;
  nodes_count: number;
  relationships_count: number;
  created_at: string | null;
}

export type SourceDetail = Source;

export interface ChunkPage {
  id: string;
  number: number;
}

export interface SourceChunk {
  id: string;
  number: number;
  content: string | null;
  pages: ChunkPage[];
}

export interface SourcePage {
  id: string;
  page_number: number;
  content: string | null;
}

export interface BoundingBox {
  x_min: number;
  y_min: number;
  x_max: number;
  y_max: number;
}

export interface SourceElement {
  id: string;
  type: string | null;
  content: string | null;
  bounding_box: BoundingBox | null;
}

export interface GraphNode {
  id: string;
  name: string;
}

export interface GraphRelationship {
  id: string;
  name: string;
  source: string;
  target: string;
}

export interface SourceGraph {
  nodes: GraphNode[];
  relationships: GraphRelationship[];
}

export interface Canvas {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CanvasCreateParams extends WorkspaceScoped {
  title: string;
  description?: string | null;
}

export interface CanvasUpdateParams {
  title?: string | null;
  description?: string | null;
}

export interface Dashboard {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardCreateParams extends WorkspaceScoped {
  title: string;
  description?: string | null;
}

export interface DashboardUpdateParams {
  title?: string | null;
  description?: string | null;
}

export interface UserRef {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

export interface SourceRef {
  id: string;
  title: string | null;
  filename: string | null;
  size: number | null;
  total_pages: number | null;
  folder_name: string | null;
  summary: string | null;
  connector_type: string | null;
  connector_name: string | null;
}

export interface ChangeResponse {
  id: string;
  type: string;
  description: string | null;
  source: SourceRef | null;
  created_at: string;
  updated_at: string;
}

export interface CommentResponse {
  id: string;
  content: string;
  author: UserRef | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewResponse {
  id: string;
  status: string;
  description: string | null;
  reviewer: UserRef | null;
  comments: CommentResponse[];
  created_at: string;
  updated_at: string;
  changes_requested_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
}

export interface RequestResponse {
  id: string;
  title: string;
  description: string | null;
  status: string;
  labels: string[];
  author: UserRef | null;
  assignees: UserRef[];
  created_at: string;
  updated_at: string;
  opened_at: string | null;
  changes_requested_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  approval_count: number;
  required_approvals: number;
  comment_count: number;
}

export interface RequestDetail extends RequestResponse {
  changes: ChangeResponse[];
  reviews: ReviewResponse[];
}

export interface RequestCreateParams extends WorkspaceScoped {
  title: string;
  description?: string | null;
  labels?: string[];
  assigneeIds?: string[];
}

export interface RequestUpdateParams {
  title?: string | null;
  description?: string | null;
  labels?: string[] | null;
  assigneeIds?: string[] | null;
}

export type RequestTransitionEvent = "submit" | "close" | "reopen";

export interface RequestTransitionParams {
  event: RequestTransitionEvent;
}

export type RequestInvolvement = "any" | "author" | "assignee";

export interface RequestMineParams extends ListParams {
  role?: RequestInvolvement;
}

export type ChangeType = "SOURCE_ADD" | "SOURCE_REMOVE";

export interface ChangeCreateParams {
  type: ChangeType;
  description?: string | null;
  sourceId: string;
}

export interface ReviewCreateParams {
  description?: string | null;
}

export interface ReviewUpdateParams {
  description?: string | null;
}

export type ReviewSubmitEvent = "approve" | "request_changes" | "reject";

export interface ReviewSubmitParams {
  event: ReviewSubmitEvent;
}

export interface CommentCreateParams {
  content: string;
}

export interface SchemaClass {
  name: string;
  definition?: string;
}

export interface SchemaProperty {
  name: string;
  definition?: string;
  type?: string;
  domain: string[];
}

export interface SchemaRelationship {
  name: string;
  definition?: string;
  domain: string[];
  range: string[];
}

export interface Schema {
  classes: SchemaClass[];
  properties: SchemaProperty[];
  relationships: SchemaRelationship[];
}

export interface ExtractNode {
  id: string;
  name: string;
  properties: Record<string, unknown>;
}

export interface ExtractRelation {
  id: string;
  name: string;
  source: string;
  target: string;
}

export interface ExtractResponse {
  nodes: ExtractNode[];
  relationships: ExtractRelation[];
}

export interface ConvertParams {
  url: string;
}

export interface SplitParams {
  markdown: string;
}

export interface ShapeParams {
  markdown: string;
}

export interface ExtractParams {
  markdown: string;
  schema: Schema;
}

export type HealthStatus = "ok" | "degraded" | "down";

export interface HealthCheck {
  status: HealthStatus;
  detail: string | null;
}

export interface HealthResponse {
  status: HealthStatus;
  checks: Record<string, HealthCheck>;
}

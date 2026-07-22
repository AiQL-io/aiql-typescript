import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  ChangeCreateParams,
  ChangeResponse,
  CommentCreateParams,
  CommentResponse,
  ListParams,
  RequestCreateParams,
  RequestDetail,
  RequestMineParams,
  RequestResponse,
  RequestTransitionParams,
  RequestUpdateParams,
  ReviewCreateParams,
  ReviewResponse,
  ReviewSubmitParams,
  ReviewUpdateParams,
  WorkspaceScoped,
} from "../types";

export class RequestCommentsResource {
  constructor(private readonly http: HttpClient) {}

  create(
    requestId: string,
    reviewId: string,
    params: CommentCreateParams & WorkspaceScoped,
  ): Promise<CommentResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/requests/${encodeURIComponent(requestId)}/reviews/${encodeURIComponent(reviewId)}/comments`,
      workspaceId,
      body: { content: params.content },
    });
  }
}

export class RequestReviewsResource {
  readonly comments: RequestCommentsResource;

  constructor(private readonly http: HttpClient) {
    this.comments = new RequestCommentsResource(http);
  }

  list(
    requestId: string,
    params: WorkspaceScoped = {},
  ): Promise<ReviewResponse[]> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/requests/${encodeURIComponent(requestId)}/reviews`,
      workspaceId,
    });
  }

  create(
    requestId: string,
    params: ReviewCreateParams & WorkspaceScoped,
  ): Promise<ReviewResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/requests/${encodeURIComponent(requestId)}/reviews`,
      workspaceId,
      body: { description: params.description },
    });
  }

  update(
    requestId: string,
    reviewId: string,
    params: ReviewUpdateParams & WorkspaceScoped,
  ): Promise<ReviewResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "PATCH",
      path: `/requests/${encodeURIComponent(requestId)}/reviews/${encodeURIComponent(reviewId)}`,
      workspaceId,
      body: { description: params.description },
    });
  }

  submit(
    requestId: string,
    reviewId: string,
    params: ReviewSubmitParams & WorkspaceScoped,
  ): Promise<ReviewResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/requests/${encodeURIComponent(requestId)}/reviews/${encodeURIComponent(reviewId)}/submit`,
      workspaceId,
      body: { event: params.event },
    });
  }
}

export class RequestChangesResource {
  constructor(private readonly http: HttpClient) {}

  create(
    requestId: string,
    params: ChangeCreateParams & WorkspaceScoped,
  ): Promise<ChangeResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/requests/${encodeURIComponent(requestId)}/changes`,
      workspaceId,
      body: {
        type: params.type,
        description: params.description,
        source_id: params.sourceId,
      },
    });
  }

  delete(
    requestId: string,
    changeId: string,
    params: WorkspaceScoped = {},
  ): Promise<void> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "DELETE",
      path: `/requests/${encodeURIComponent(requestId)}/changes/${encodeURIComponent(changeId)}`,
      workspaceId,
    });
  }
}

export class RequestsResource {
  readonly changes: RequestChangesResource;
  readonly reviews: RequestReviewsResource;

  constructor(private readonly http: HttpClient) {
    this.changes = new RequestChangesResource(http);
    this.reviews = new RequestReviewsResource(http);
  }

  list(params: ListParams = {}): Promise<Page<RequestResponse>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/requests",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  mine(params: RequestMineParams = {}): Promise<Page<RequestResponse>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/requests/mine",
      workspaceId,
      query: {
        role: params.role,
        limit: params.limit,
        cursor: params.cursor,
      },
    });
  }

  create(params: RequestCreateParams): Promise<RequestResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: "/requests",
      workspaceId,
      body: {
        title: params.title,
        description: params.description,
        labels: params.labels,
        assignee_ids: params.assigneeIds,
      },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<RequestDetail> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/requests/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  update(
    id: string,
    params: RequestUpdateParams & WorkspaceScoped,
  ): Promise<RequestResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    const body: Record<string, unknown> = {};
    if (params.title !== undefined) body.title = params.title;
    if (params.description !== undefined) body.description = params.description;
    if (params.labels !== undefined) body.labels = params.labels;
    if (params.assigneeIds !== undefined) body.assignee_ids = params.assigneeIds;
    return this.http.request({
      method: "PATCH",
      path: `/requests/${encodeURIComponent(id)}`,
      workspaceId,
      body,
    });
  }

  transition(
    id: string,
    params: RequestTransitionParams & WorkspaceScoped,
  ): Promise<RequestResponse> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/requests/${encodeURIComponent(id)}/transition`,
      workspaceId,
      body: { event: params.event },
    });
  }

  delete(id: string, params: WorkspaceScoped = {}): Promise<void> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "DELETE",
      path: `/requests/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }
}

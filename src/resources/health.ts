import type { HttpClient } from "../core/http";
import type { HealthResponse } from "../types";

export class HealthResource {
  constructor(private readonly http: HttpClient) {}

  check(): Promise<HealthResponse> {
    return this.http.request({
      method: "GET",
      path: "/health",
      auth: false,
    });
  }
}

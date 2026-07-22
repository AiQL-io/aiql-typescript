import type { HttpClient } from "../core/http";
import type {
  ConvertParams,
  ExtractParams,
  ExtractResponse,
  Schema,
  ShapeParams,
  SplitParams,
} from "../types";

export class ToolsResource {
  constructor(private readonly http: HttpClient) {}

  convert(params: ConvertParams): Promise<string> {
    return this.http.request({
      method: "POST",
      path: "/convert",
      body: { url: params.url },
    });
  }

  split(params: SplitParams): Promise<string[]> {
    return this.http.request({
      method: "POST",
      path: "/split",
      body: { markdown: params.markdown },
    });
  }

  shape(params: ShapeParams): Promise<Schema> {
    return this.http.request({
      method: "POST",
      path: "/shape",
      body: { markdown: params.markdown },
    });
  }

  extract(params: ExtractParams): Promise<ExtractResponse> {
    return this.http.request({
      method: "POST",
      path: "/extract",
      body: {
        markdown: params.markdown,
        schema: params.schema,
      },
    });
  }
}

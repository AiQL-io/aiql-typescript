export class AiqlError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, detail: unknown, message?: string) {
    super(
      message ??
        (typeof detail === "string"
          ? detail
          : `AiQL API request failed with status ${status}`),
    );
    this.name = "AiqlError";
    this.status = status;
    this.detail = detail;
  }
}

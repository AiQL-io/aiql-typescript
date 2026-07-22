export interface Page<T> {
  data: T[];
  next_cursor: string | null;
  has_more: boolean;
}

export interface PaginationParams {
  limit?: number;
  cursor?: string | null;
}

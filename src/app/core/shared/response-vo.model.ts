import { ResponseErrorVO } from "./response-error-vo.model";

export interface ResponseVO<T> {
  status: string;
  result: string;
  error?: ResponseErrorVO | null;
  data: T;
}

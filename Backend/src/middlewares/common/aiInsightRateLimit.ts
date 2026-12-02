import rateLimit from "express-rate-limit";
import { HttpStatusCode } from "../../utils/enum";

export const aiInsightRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "AI_RATE_LIMITED",
      message: "Too many AI insight requests. Please try again in a few minutes.",
    },
  },
  statusCode: HttpStatusCode.TOO_MANY_REQUESTS,
});

import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { agenciesRouter } from "./routes/agencies.routes.js";
import { aiRouter } from "./routes/ai.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { chatRouter } from "./routes/chat.routes.js";
import { compareRouter } from "./routes/compare.routes.js";
import { enquiriesRouter } from "./routes/enquiries.routes.js";
import { matchRouter } from "./routes/match.routes.js";
import { paymentsRouter } from "./routes/payments.routes.js";
import { policiesRouter } from "./routes/policies.routes.js";
import { profileRouter } from "./routes/profile.routes.js";
import { shortlistRouter } from "./routes/shortlist.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/policies", policiesRouter);
app.use("/api/agencies", agenciesRouter);
app.use("/api/match", matchRouter);
app.use("/api/compare", compareRouter);
app.use("/api/shortlist", shortlistRouter);
app.use("/api/enquiries", enquiriesRouter);
app.use("/api/ai", aiRouter);
app.use("/api/chat", chatRouter);
app.use("/api/payments", paymentsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

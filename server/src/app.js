import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// import Routes
import { authRouter } from "./routes/userAuth.route.js";
import { userRouter } from "./routes/user.route.js";
import { courseRouter } from "./routes/course.route.js";
import { paymentRouter } from "./routes/payment.route.js";
import { reviewRouter } from "./routes/review.route.js";
import { testRouter } from "./routes/test.route.js";
import { chatRouter } from "./routes/chat.route.js";
import { adminRouter } from "./routes/admin.router.js";


import { sitemap } from "./controllers/seo.controller.js";
const app = express();
const allowedOrigins = new Set(
  ( process.env.CLIENT_URLS || "http://localhost:5173")
    .split(",")
    .map((x) => x.trim().replace(/\/+$/, "")),
);
app.disable("x-powered-by");

app.use(express.json());
app.use(
  cors({
    origin: (origin, callback) =>
      callback(null, !origin || allowedOrigins.has(origin)),
    credentials: true,
  }),
);
app.use(
  express.urlencoded({
    extended: true,
    limit: "60kb",
  }),
);
app.use(express.static("public"));
app.use(cookieParser());

//use Router
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/course", courseRouter);
app.use("/api/v1/order", paymentRouter);
app.use("/api/v1/review", reviewRouter);
app.use("/api/v1/test", testRouter);
app.use("/api/v1/chat", chatRouter);
app.use("/api/v1/admin", adminRouter);
// Public health and sitemap endpoints
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.get("/sitemap.xml", sitemap);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.name === "CastError" ? 400 : 500);
  res
    .status(status)
    .json({
      success: false,
      message: status >= 500 ? "Internal server error" : err.message,
    });
});

export { app };

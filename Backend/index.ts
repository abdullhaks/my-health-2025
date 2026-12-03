import express from "express";
import http from "http";
import { Server } from "socket.io";
import { setupSocket } from "./src/middlewares/common/socket";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import dns from "node:dns";
import userRoutes from "./src/routes/user/userRoutes";
// import logger from "./src/utils/logs/logger";
import connectDB from "./src/config/connectDB";
import cors from "cors";
import adminRoutes from "./src/routes/admin/adminRoutes";
import doctorRoutes from "./src/routes/doctor/doctorRoutes";
// import { stripeWebhookController } from './src/controllers/common/implementations/paymentCtrl';
import IPaymentController from "./src/controllers/common/interfaces/IPaymentController";
import container from "./src/config/inversify";
import { errorHandler } from "./src/middlewares/common/errorMiddleware";

interface CustomError extends Error {
  statusCode?: number;
  code?: string;
  details?: string;
}

const paymentCtrl = container.get<IPaymentController>("IPaymentController");

dotenv.config();

// MongoDB Atlas mongodb+srv URIs need SRV DNS lookups. This permits a public
// resolver to be configured when a local network resolver refuses those lookups.
const dnsServers = (process.env.DNS_SERVERS || "8.8.8.8,8.8.4.4")
  .split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

const app = express();

// Trust reverse proxy (Render, AWS ALB, Cloudflare) for secure cookies over HTTPS
app.set("trust proxy", 1);
const port = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      process.env.CLIENT_URL as string,
      "https://www.myhealthcarelive.in",
      "https://myhealthcarelive.in",
      "https://myhealth.abdullhakalamban.online",
      'https://www.myhealth.abdullhakalamban.online',
      "https://my-health-2025.vercel.app"
    ],
    credentials: true,
  },
});
setupSocket(io, container);

app.use(
  cors({
     origin: [
      process.env.CLIENT_URL as string,
      "https://www.myhealthcarelive.in",
      "https://myhealthcarelive.in",
      "https://myhealth.abdullhakalamban.online",
      "https://www.myhealth.abdullhakalamban.online",
      "https://my-health-2025.vercel.app"
    ],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  })
);

app.get("/", (req, res) => {
  console.log("my health is running....");
  res.send("my health is running....");
});


app.get("/api", (req, res) => {
  console.log("Health check endpoint hit");
  res.send("my health is running....");
});

connectDB();

app.post(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    // DEBUG — KEEP TEMPORARILY
    console.log("Webhook body is Buffer:", Buffer.isBuffer(req.body));
    paymentCtrl.stripeWebhookController(req as any, res);
  }
);

app.use(express.json());
app.use(cookieParser());
// app.use(logger);

app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor", doctorRoutes);

// Error handling middleware
app.use(
  (
    err: CustomError,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    errorHandler(err, req, res, next);
  }
);

server.listen(port, () => {
  console.log(`MyHealth is running on port 3000 http://localhost:${port}`);
});

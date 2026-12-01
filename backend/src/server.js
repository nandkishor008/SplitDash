import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import friendRoutes from "./routes/friendRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import balanceRoutes from "./routes/balanceRoutes.js";

dotenv.config();

const app = express();


app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://main.d2ohij8v8olini.amplifyapp.com",
    "https://splitdash.app",
    "https://www.splitdash.app",
    "https://split-dash-gqnf.vercel.app"
  ],
  credentials: true
}));

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Splitwise clone backend running");
});

app.use("/api/auth", authRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/balances", balanceRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
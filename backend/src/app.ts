import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import registerRoutes from "./routes";

dotenv.config({ path: path.resolve(process.cwd(), "backend/.env") });

const app = express();
const port = Number(process.env.PORT || 8084);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:8083";

app.disable("x-powered-by");
app.use(
    cors({
        origin: frontendOrigin,
        credentials: true,
    }),
);
app.use(express.json());
app.use(cookieParser());

registerRoutes(app);

console.log(process.env.POLO_APP_API_KEY);

app.listen(port, () => {
    console.log(`Backend listening at http://localhost:${port}`);
});

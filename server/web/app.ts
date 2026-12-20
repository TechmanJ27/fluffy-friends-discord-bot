import express, { type Express } from 'express';
import apiRoutes from "./routes/api.js";
import authRoutes from "./routes/auth.js";

const app: Express = express();
export const port = 3000;

app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

export default app;
import express, { type Express } from 'express';
import apiRoutes from "./routes/api.js";
import authRoutes from "./routes/auth.js";
import cors from 'cors';
import session from 'express-session';
import requirePerms from "./middleware/requireAllowed.js";

const app: Express = express();
export const port = 3000;

app.use(cors({
  origin: 'http://fluffy-friends.techmanj27.com',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

app.use(
    session({
      secret: process.env.SESSION_SECRET || 'replace-with-a-strong-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7,
        sameSite: "lax",
      },
    })
);

app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

app.get('/dashboard', requirePerms, (req, res) => {
  res.send("Successfully redirected to the dashboard!");
});

export default app;
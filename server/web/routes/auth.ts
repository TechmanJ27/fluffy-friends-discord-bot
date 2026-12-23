import express, {type Request, type Response} from 'express';
import 'express-session';

export interface DiscordUser {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  email?: string;
  permissions: string;
}

declare module 'express-session' {
  interface SessionData {
    user?: DiscordUser;
  }
}

interface DiscordTokenResponse {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
  error?: string;
  error_description?: string;
}

const authRoutes = express.Router();

const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:3000/auth/discord/callback';
const GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!CLIENT_ID || !CLIENT_SECRET || !GUILD_ID) {
  throw new Error('Missing DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, or DISCORD_GUILD_ID.');
}

authRoutes.get('/discord', (req: Request, res: Response) => {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: 'identify email guilds.members.read',
  });

  res.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
});

authRoutes.get('/discord/callback', async (req: Request, res: Response) => {
  const code = req.query.code;
  if (typeof code !== 'string') {
    return res.status(400).send('No valid code provided');
  }

  try {

    const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const tokenData = (await tokenResponse.json()) as DiscordTokenResponse;

    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(400).json(tokenData);
    }

    const userResponse = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userResponse.ok) {
      return res.status(400).send('Failed to fetch Discord user');
    }

    const userData = await userResponse.json() as DiscordUser;

    const memberResponse = await fetch(
        `https://discord.com/api/v10/users/@me/guilds/${GUILD_ID}/member`,
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
    );

    if (!memberResponse.ok) {
      return res.status(403).send('You are not a member of the required Discord server.');
    }

    const memberData = await memberResponse.json() as DiscordUser;

    req.session.user = {
      ...userData,
      permissions: memberData.permissions ?? '0',
    } as DiscordUser;

    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        return res.status(500).send('Failed to save session');
      }
      res.redirect('http://fluffy-friends.techmanj27.com/dashboard');
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Authentication failed');
  }
});

authRoutes.get('/me', (req: Request, res: Response) => {
  if (!req.session.user) {
    return res.status(401).json({ authenticated: false });
  }
  res.json({ authenticated: true, user: req.session.user });
});

authRoutes.post('/logout', (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

export default authRoutes;
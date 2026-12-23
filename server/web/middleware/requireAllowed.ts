import { type Request, type Response, type NextFunction } from "express";

function requireAllowed(req: Request, res: Response, next: NextFunction) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }

  const ADMINISTRATOR = 0x8n;
  const MANAGE_GUILD = 0x20n;
  const userPermissions = BigInt(req.session.user.permissions || 0);

  const hasPerms =
      (userPermissions & ADMINISTRATOR) === ADMINISTRATOR ||
      (userPermissions & MANAGE_GUILD) === MANAGE_GUILD;

  if (!hasPerms) {
    return res.redirect('/login');
  }

  next();
}

export default requireAllowed;
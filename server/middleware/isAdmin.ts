import { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';

export async function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // Fetch full user record from database to get isAdmin field
    const user = req.user as any;
    const dbUser = await storage.getUser(user.claims.sub);
    
    if (!dbUser || !dbUser.isAdmin) {
      return res.status(403).json({ message: 'Forbidden - Admin access required' });
    }

    next();
  } catch (error) {
    console.error('Error checking admin status:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

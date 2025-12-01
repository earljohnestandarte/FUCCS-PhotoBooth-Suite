export const staticAuth = (req, res, next) => {
  // Get password from request header (you can change this to query/body if you prefer)
  const password = req.headers['x-admin-password'];

  // Predefined password
  const ADMIN_PASSWORD = 'admin123';

  if (!password) {
    return res.status(401).json({ error: 'No password provided' });
  }

  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: 'Invalid password' });
  }

  // Password is correct → continue
  next();
};
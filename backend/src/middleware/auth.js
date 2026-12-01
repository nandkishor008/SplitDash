import jwt from "jsonwebtoken";

export const requireAuth = (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload || typeof payload === "string" || !payload.id) {
      return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
    }

    req.userId = String(payload.id);
    next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired. Please sign in again." });
  }
};

export const optionalAuth = (req, res, next) => {
  if (!req.get("authorization")) return next();
  return requireAuth(req, res, next);
};

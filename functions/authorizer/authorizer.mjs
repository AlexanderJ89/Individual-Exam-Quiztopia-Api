import jwt from "jsonwebtoken"

export const handler = async (event) => {
  try {
    console.log("Auth event.headers:", event.headers);
    
    const authHeader = event.headers.authorization;
    console.log("Authorization header:", authHeader);
    
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "").trim();
    console.log("Token extracted:", token);

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) throw new Error("JWT_SECRET is not defined")

    const decoded = jwt.verify(token, jwtSecret);
    console.log("Decoded JWT:", decoded);

    return {
      isAuthorized: true,
      context: {
        userId: decoded.userId,
        username: decoded.username,
      },
    };
  } catch (error) {
    console.log("Authorization error:", error.message);

    return {
      isAuthorized: false,
      context: {},
    };
  }
};

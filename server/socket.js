
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

export const initializeSocket = (httpServer) => {
  const allowedOrigins = (
    process.env.FRONTEND_URLS || "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"]
    }
  });

  // Authenticate socket connections using JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required."));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
        { algorithms: ["HS256"] }
      );

      if (!decoded.id) {
        return next(new Error("Invalid authentication token."));
      }

      socket.user = {
        id: decoded.id.toString(),
        role: decoded.role
      };

      next();

    } catch (error) {
      next(new Error("Invalid or expired token."));
    }
  });

  // Connect authenticated user to personal room
  io.on("connection", (socket) => {
    socket.join(socket.user.id);

    console.log(
      `User connected to notifications: ${socket.user.id}`
    );

    socket.on("disconnect", () => {
      console.log(
        `User disconnected: ${socket.user.id}`
      );
    });
  });

  return io;
};

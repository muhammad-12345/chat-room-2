import type { Server, Socket } from "socket.io";

export function registerRoomNamespace(io: Server) {
  const nsp = io.of("/room");
  nsp.on("connection", (socket: Socket) => {
    socket.on("room:join", ({ roomId }) => {
      socket.join(roomId);
      socket.to(roomId).emit("user:join", { sid: socket.id });
    });
    socket.on("room:leave", ({ roomId }) => {
      socket.leave(roomId);
      socket.to(roomId).emit("user:leave", { sid: socket.id });
    });
    socket.on("chat:message", ({ roomId, text }) => {
      // TODO: persist Message.create(...)
      nsp.to(roomId).emit("chat:message", { sid: socket.id, text, ts: Date.now() });
    });
    // WebRTC signaling passthrough
    socket.on("signal:offer", ({ roomId, targetSid, sdp }) => nsp.to(targetSid).emit("signal:offer", { from: socket.id, sdp }));
    socket.on("signal:answer", ({ roomId, targetSid, sdp }) => nsp.to(targetSid).emit("signal:answer", { from: socket.id, sdp }));
    socket.on("signal:ice", ({ roomId, targetSid, candidate }) => nsp.to(targetSid).emit("signal:ice", { from: socket.id, candidate }));
  });
}

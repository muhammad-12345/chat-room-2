/* eslint-disable @typescript-eslint/no-explicit-any */
// src/pages/Room.tsx
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useWebRTC } from "../hooks/useWebRTC";

interface RoomProps {
  user: any;
  onLogout: () => void;
}

function AudioPlayer({ stream, muted = false }: { stream: MediaStream | null; muted?: boolean }) {
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (ref.current && stream) {
      // srcObject is not a JSX prop, set it via ref
      (ref.current as any).srcObject = stream;
      // ensure playback (some browsers need an explicit play call)
      ref.current.play().catch(() => {});
    }
  }, [stream]);

  return <audio ref={ref} autoPlay muted={muted} />;
}

export default function RoomPage({ user, onLogout }: RoomProps) {
  const roomId = new URLSearchParams(location.search).get("id") || "demo-room";
  const { socket, localStream, peers } = useWebRTC(roomId);

  const [text, setText] = useState("");
  const [messages, setMessages] = useState<{ sid: string; text: string; ts: number }[]>([]);

  // Subscribe to chat on the SAME socket namespace managed by the hook
  useEffect(() => {
    const s = socket.current;
    if (!s) return;

    const onChat = (msg: any) => setMessages(m => [...m, msg]);
    s.on("chat:message", onChat);

    return () => {
      s.off("chat:message", onChat); // cleanup returns void (✅)
    };
  }, [socket]);

  function send() {
    if (!text.trim()) return;
    socket.current?.emit("chat:message", { roomId, text });
    setText("");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white shadow-sm border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Chat Room</h1>
                <p className="text-sm text-gray-500">Room: {roomId}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.displayName}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
              >
                Logout
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Audio Players Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Voice Participants</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Local User */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200"
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">You</p>
                      <p className="text-xs text-blue-600">{user?.displayName}</p>
                    </div>
                  </div>
                  <AudioPlayer stream={localStream} muted />
                  <div className="mt-2 text-xs text-blue-600">
                    {localStream ? "🎤 Connected" : "🔴 Connecting..."}
                  </div>
                </motion.div>

                {/* Remote Users */}
                {Object.entries(peers).map(([sid, stream]) => (
                  <motion.div
                    key={sid}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200"
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-green-900">User</p>
                        <p className="text-xs text-green-600">{sid.slice(0, 6)}</p>
                      </div>
                    </div>
                    <AudioPlayer stream={stream} />
                    <div className="mt-2 text-xs text-green-600">🎤 Connected</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Chat Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Chat</h3>
            
            {/* Messages */}
            <div className="h-80 overflow-y-auto border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs">Start the conversation!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-lg p-3 shadow-sm border border-gray-100"
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">
                            {m.sid?.slice(0, 2) ?? "U"}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {m.sid?.slice(0, 6) ?? "User"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(m.ts).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-800">{m.text}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="flex space-x-3">
              <input
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === 'Enter' && send()}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={send}
                disabled={!text.trim()}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 disabled:cursor-not-allowed"
              >
                Send
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

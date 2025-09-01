/* eslint-disable @typescript-eslint/no-explicit-any */
// src/hooks/useWebRTC.ts
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

type PeerMap = Record<string, MediaStream>;

export function useWebRTC(roomId: string) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [peers, setPeers] = useState<PeerMap>({});

  const socketRef = useRef<Socket | null>(null);
  const pcRefs = useRef<Record<string, RTCPeerConnection>>({});
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL as string;
    const socket = io(`${wsUrl}/room`, { withCredentials: true });
    socketRef.current = socket;

    let mounted = true;

    (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted) return;
      localStreamRef.current = stream;
      setLocalStream(stream);
      socket.emit("room:join", { roomId });
    })();

    function createPC(peerSid: string) {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }]
      });
      const stream = localStreamRef.current;
      stream?.getTracks().forEach(t => pc.addTrack(t, stream));

      pc.ontrack = (e) =>
        setPeers(p => ({ ...p, [peerSid]: e.streams[0] }));

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit("signal:ice", { roomId, targetSid: peerSid, candidate: e.candidate });
        }
      };

      pcRefs.current[peerSid] = pc;
      return pc;
    }

    const onUserJoin = async ({ sid }: { sid: string }) => {
      const pc = createPC(sid);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("signal:offer", { roomId, targetSid: sid, sdp: offer });
    };

    const onUserLeave = ({ sid }: { sid: string }) => {
      pcRefs.current[sid]?.close();
      delete pcRefs.current[sid];
      setPeers(p => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [sid]: _drop, ...rest } = p;
        return rest;
      });
    };

    const onOffer = async ({ from, sdp }: any) => {
      const pc = createPC(from);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("signal:answer", { roomId, targetSid: from, sdp: answer });
    };

    const onAnswer = async ({ from, sdp }: any) => {
      await pcRefs.current[from]?.setRemoteDescription(new RTCSessionDescription(sdp));
    };

    const onIce = ({ from, candidate }: any) => {
      if (candidate) {
        pcRefs.current[from]?.addIceCandidate(new RTCIceCandidate(candidate));
      }
    };

    socket.on("user:join", onUserJoin);
    socket.on("user:leave", onUserLeave);
    socket.on("signal:offer", onOffer);
    socket.on("signal:answer", onAnswer);
    socket.on("signal:ice", onIce);

    return () => {
      mounted = false;
      socket.off("user:join", onUserJoin);
      socket.off("user:leave", onUserLeave);
      socket.off("signal:offer", onOffer);
      socket.off("signal:answer", onAnswer);
      socket.off("signal:ice", onIce);

      socket.emit("room:leave", { roomId });
      socket.disconnect(); // <-- cleanup returns void
      Object.values(pcRefs.current).forEach(pc => pc.close());
      pcRefs.current = {};
    };
  }, [roomId]);

  return { socket: socketRef, localStream, peers };
}

import { io, Socket } from "socket.io-client";

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: Date;
  room: string;
}

interface User {
  username: string;
  id: string;
}

class SocketService {
  private socket: Socket | null = null;
  private url = import.meta.env.VITE_BASE_URL;

  connect(): Socket {
    this.socket = io(this.url, {
      transports: ["websocket"],
      upgrade: false,
    });

    this.socket.on("connect", () => {
      console.log("Connected to server");
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from server");
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoom(username: string, room: string): void {
    if (this.socket) {
      this.socket.emit("joinRoom", { username, room });
    }
  }

  sendMessage(message: string): void {
    if (this.socket) {
      this.socket.emit("sendMessage", { message });
    }
  }

  sendTyping(isTyping: boolean): void {
    if (this.socket) {
      this.socket.emit("typing", { isTyping });
    }
  }

  onNewMessage(callback: (message: ChatMessage) => void): void {
    if (this.socket) {
      this.socket.on("newMessage", callback);
    }
  }

  onMessageHistory(callback: (messages: ChatMessage[]) => void): void {
    if (this.socket) {
      this.socket.on("messageHistory", callback);
    }
  }

  onUserJoined(callback: (data: { username: string; timestamp: Date }) => void): void {
    if (this.socket) {
      this.socket.on("userJoined", callback);
    }
  }

  onUserLeft(callback: (data: { username: string; timestamp: Date }) => void): void {
    if (this.socket) {
      this.socket.on("userLeft", callback);
    }
  }

  onRoomUsers(callback: (users: User[]) => void): void {
    if (this.socket) {
      this.socket.on("roomUsers", callback);
    }
  }

  onUserTyping(callback: (data: { username: string; isTyping: boolean }) => void): void {
    if (this.socket) {
      this.socket.on("userTyping", callback);
    }
  }
}

export const socketService = new SocketService();
export type { ChatMessage, User };

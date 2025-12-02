"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function Home() {
  const [socket, setSocket] = useState<any>(null);
  const [text, setText] = useState("");
  const [live, setLive] = useState("");

  useEffect(() => {
    fetch("/api/socket"); // Initialize backend

    const s = io({
      path: "/api/socket",
    });

    setSocket(s);

    s.on("update-text", (updatedText: string) => {
      setLive(updatedText);
    });

    return () => s.disconnect();
  }, []);

  const handleChange = (e: any) => {
    const value = e.target.value;
    setText(value);

    if (socket) {
      socket.emit("typing", value);
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>Real-time Text with WebSockets</h1>

      <input
        type="text"
        value={text}
        onChange={handleChange}
        placeholder="Type something..."
        style={{
          padding: "10px",
          width: "280px",
          fontSize: "16px",
          marginBottom: "20px",
        }}
      />

      <h3>Live Output:</h3>

      <div
        style={{
          padding: "10px",
          border: "1px solid #ccc",
          width: "280px",
          minHeight: "40px",
          fontSize: "18px",
        }}
      >
        {live}
      </div>
    </div>
  );
}

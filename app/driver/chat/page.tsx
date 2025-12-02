"use client";

import React, { useEffect, useRef, useState } from "react";

export default function ChatPage({
  wsUrl = process.env.NEXT_PUBLIC_WS_URL || "wss://example.com/ws",
  currentUser = { id: "admin-1", role: "admin", name: "Backoffice" },
}) {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]); // { id, sender, text, ts, file }
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [imageModalSrc, setImageModalSrc] = useState(null); // image lightbox
  const wsRef = useRef(null);
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  // Open WebSocket and setup handlers
  useEffect(() => {
    const protocol =
      typeof window !== "undefined" && window.location.protocol === "https:"
        ? "wss"
        : "ws";
    const url = wsUrl.startsWith("ws")
      ? wsUrl
      : `${protocol}://${window.location.host}${wsUrl}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setError(null);
        console.log("WebSocket connected");
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data?.type === "message") {
            setMessages((m) => [...m, data]);
          }
        } catch (e) {
          console.warn("Non-JSON message or parse error", e);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        console.log("WebSocket closed");
      };

      ws.onerror = (e) => {
        console.error("WebSocket error", e);
        setError("WebSocket connection error");
      };

      return () => {
        try {
          ws.close();
        } catch (e) {}
      };
    } catch (e) {
      console.error("WS init failed", e);
      setError("WebSocket init failed");
    }
  }, [wsUrl]);

  // auto-scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // close modal on Esc
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") setImageModalSrc(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const fmtTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const fmtDate = (ts) => new Date(ts).toLocaleDateString();

  const groupedByDate = () => {
    const groups = [];
    messages.forEach((m) => {
      const d = fmtDate(m.ts);
      const last = groups[groups.length - 1];
      if (!last || last.date !== d) groups.push({ date: d, messages: [m] });
      else last.messages.push(m);
    });
    return groups;
  };

  const sendMessage = async (payload) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError("Not connected");
      return;
    }
    try {
      wsRef.current.send(JSON.stringify(payload));
    } catch (e) {
      console.error("Send failed", e);
      setError("Send failed");
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setSending(true);
    const msg = {
      type: "message",
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: currentUser.id,
      text: input.trim(),
      ts: new Date().toISOString(),
    };
    setMessages((m) => [...m, msg]); // optimistic
    setInput("");
    await sendMessage(msg);
    setSending(false);
  };

  const handleFile = async (file) => {
    if (!file) return;
    setSending(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      const msg = {
        type: "message",
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender: currentUser.id,
        text: "",
        ts: new Date().toISOString(),
        file: { name: file.name, size: file.size, mime: file.type, dataUrl },
      };
      setMessages((m) => [...m, msg]);
      await sendMessage(msg);
      setSending(false);
    };
    reader.onerror = () => {
      setError("Failed to read file");
      setSending(false);
    };
    reader.readAsDataURL(file);
  };

  const onAttachClick = () => fileInputRef.current?.click();

  // open file: images -> modal, others -> new tab
  const openFile = (file) => {
    if (!file) return;
    if (file.mime?.startsWith("image/")) {
      setImageModalSrc(file.dataUrl);
    } else {
      // open in new tab for other file types
      const win = window.open();
      if (win) {
        win.document.write(
          `<html><head><title>${file.name}</title></head><body style="margin:0"><iframe src="${file.dataUrl}" style="width:100%;height:100vh;border:none"></iframe></body></html>`
        );
        win.document.close();
      } else {
        // fallback
        window.open(file.dataUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white shadow-lg rounded-2xl overflow-hidden flex flex-col h-[80vh]">
        {/* Top bar: avatar + name (left) | status (right) */}
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
              {currentUser.name?.charAt(0) || "U"}
            </div>
            <div>
              <div className="text-lg font-semibold">
                {/* driver name (left) */}
                Driver TRK123
              </div>
              {/* <div className="text-sm text-gray-500">Realtime two-way messaging</div> */}
            </div>
          </div>

          <div className="text-sm">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                connected ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full mr-2 ${connected ? "bg-green-500" : "bg-gray-400"}`}
              />
              {connected ? "Online" : "Offline"}
            </span>
          </div>
        </div>

        {/* Messages area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-auto p-6 space-y-6 bg-gradient-to-b from-white to-gray-50"
        >
          {groupedByDate().length === 0 && (
            <div className="text-center text-gray-400 mt-20">No messages yet. Say hello 👋</div>
          )}

          {groupedByDate().map((group) => (
            <div key={group.date}>
              <div className="flex items-center justify-center mb-4">
                <div className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {group.date}
                </div>
              </div>

              <div className="space-y-4">
                {group.messages.map((m) => {
                  const mine = m.sender === currentUser.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className="max-w-[75%]">
                        {/* message bubble */}
                        <div
                          className={`p-3 rounded-2xl ${
                            mine ? "bg-indigo-600 text-white rounded-br-none" : "bg-white border text-gray-800 rounded-bl-none shadow-sm"
                          }`}
                        >
                          {m.file ? (
                            <div className="flex items-center gap-3">
                              {/* small icon + filename */}
                              <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-600 text-sm">
                                {m.file.mime?.startsWith("image/") ? "🖼" : "📎"}
                              </div>
                              <button
                                onClick={() => openFile(m.file)}
                                className={`text-sm font-medium underline ${
                                  mine ? "text-indigo-100" : "text-indigo-700"
                                }`}
                              >
                                {m.file.name}
                              </button>
                              <div className="text-xs text-gray-400 ml-2">{Math.round((m.file.size || 0) / 1024)} KB</div>
                            </div>
                          ) : (
                            <div className="whitespace-pre-wrap">{m.text}</div>
                          )}
                        </div>

                        {/* timestamp below message */}
                        <div className={`text-[11px] mt-1 ${mine ? "text-right text-gray-500" : "text-left text-gray-500"}`}>
                          {fmtTime(m.ts)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="p-4 border-t">
          <div className="flex items-center gap-3">
            <button onClick={onAttachClick} className="p-2 rounded-md hover:bg-gray-100" title="Attach file">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828L20 9.828a4 4 0 10-5.656-5.656L7 11.515" />
              </svg>
            </button>

            <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
              placeholder="Type a message..."
              className="flex-1 rounded-xl border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              aria-label="Message"
            />

            <button onClick={handleSend} disabled={sending || !input.trim()} className="ml-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl">
              Send
            </button>
          </div>

          {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
        </div>
      </div>

      {/* Image modal/lightbox */}
      {imageModalSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setImageModalSrc(null)}
        >
          <img
            src={imageModalSrc}
            alt="preview"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded"
            onClick={(e) => e.stopPropagation()} // prevent closing when clicking image
          />
          <button
            onClick={() => setImageModalSrc(null)}
            className="absolute top-6 right-6 text-white bg-black/40 rounded-full p-2"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
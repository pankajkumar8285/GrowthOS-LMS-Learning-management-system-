import { useState, useCallback, useRef } from "react";
import { serverUrl } from "../App";

export function useChat(context) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const messagesRef = useRef([]);
  const abortRef = useRef(null);

  const syncMessages = (newMsgs) => {
    messagesRef.current = newMsgs;
    setMessages(newMsgs);
  };

  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim() || isTyping) return;

    // ❌ cancel previous request
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg = {
      role: "user",
      content: userText,
      id: Date.now(),
    };

    const updatedMessages = [...messagesRef.current, userMsg];
    syncMessages(updatedMessages);

    setIsTyping(true);
    setError(null);

    const history = updatedMessages.map(({ role, content }) => ({
      role,
      content,
    }));

    try {
      const res = await fetch(`${serverUrl}/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history,
          context: {
            courseName: context.courseName,
            lectureTitle: context.lectureTitle,
            courseContent: context.courseContent,
            studentLevel: context.studentLevel,
          },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error ${res.status}`);
      }

      const data = await res.json();

      const botMsg = {
        role: "assistant",
        content: data.reply,
        id: Date.now() + 1,
      };

      syncMessages([...messagesRef.current, botMsg]);

    } catch (err) {
      if (err.name === "AbortError") return;

      setError(err.message);

      syncMessages([
        ...messagesRef.current,
        {
          role: "assistant",
          content: `⚠️ ${err.message || "AI not responding"}`,
          id: Date.now() + 1,
          isError: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [isTyping, context]);

  const clearChat = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();

    messagesRef.current = [];
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isTyping,
    error,
    sendMessage,
    clearChat,
  };
}
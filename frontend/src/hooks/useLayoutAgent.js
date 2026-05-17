import { useState, useRef } from "react";
import initialLayout from "../data/initialLayout.json";
import { sendChatMessage } from "../utils/api";

export function useLayoutAgent() {
  const [layout, setLayout] = useState(initialLayout);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        'Hello! I can transform this layout for you. Try: "Convert to 9:16", "Move the headline to the top", or "Make the discount badge bigger".',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = async (text) => {
    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const history = messagesRef.current.slice(-6);
      const data = await sendChatMessage(text, layout, history);
      setLayout(data.updatedLayout);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.explanation },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err.message}. Please try again.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetLayout = () => {
    setLayout(initialLayout);
    setMessages([
      {
        role: "assistant",
        content: "Layout reset to original. What would you like to change?",
      },
    ]);
  };

  return { layout, messages, loading, sendMessage, resetLayout };
}

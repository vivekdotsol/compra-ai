export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`msg-row ${isUser ? "msg-row--user" : "msg-row--assistant"}`}
    >
      <div
        className={`msg-avatar ${isUser ? "msg-avatar--user" : "msg-avatar--assistant"}`}
      >
        {isUser ? "U" : "AI"}
      </div>
      <div
        className={`msg-bubble ${isUser ? "msg-bubble--user" : "msg-bubble--assistant"}`}
      >
        {message.content}
      </div>
    </div>
  );
}

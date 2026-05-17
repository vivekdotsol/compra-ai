import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import WireframePreview from "./components/WireframePreview";
import JsonViewer from "./components/JsonViewer";
import { useLayoutAgent } from "./hooks/useLayoutAgent";

export default function App() {
  const { layout, messages, loading, sendMessage, resetLayout } =
    useLayoutAgent();

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo-mark">LA</div>
          <div className="header-title-group">
            <span className="header-title">Layout Agent</span>
            <span className="header-sub">AI-powered design transformer</span>
          </div>
        </div>
        <button className="reset-btn" onClick={resetLayout}>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
          </svg>
          Reset
        </button>
      </header>

      <main className="app-main">
        <section className="panel panel--chat">
          <div className="panel-label">
            <span className="panel-dot" />
            Chat
          </div>
          <ChatWindow messages={messages} loading={loading} />
          <ChatInput onSend={sendMessage} loading={loading} />
        </section>

        <section className="panel panel--preview">
          <div className="panel-label">
            <span className="panel-dot panel-dot--green" />
            Preview
          </div>
          <div className="preview-scroll">
            <WireframePreview layout={layout} />
          </div>
        </section>

        <section className="panel panel--json">
          <div className="panel-label">
            <span className="panel-dot panel-dot--amber" />
            JSON
          </div>
          <div className="json-scroll">
            <JsonViewer layout={layout} />
          </div>
        </section>
      </main>
    </div>
  );
}

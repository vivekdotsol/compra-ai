export default function WireframePreview({ layout }) {
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];
  const aspectRatio = artboard.height / artboard.width;

  const getNodeStyle = (node) => {
    const base = {
      position: "absolute",
      left: `${node.nx * 100}%`,
      top: `${node.ny * 100}%`,
      width: `${node.nw * 100}%`,
      height: `${node.nh * 100}%`,
    };

    if (node.type === "image") {
      return {
        ...base,
        backgroundImage: node.data?.src ? `url(${node.data.src})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundColor: node.data?.src ? "transparent" : "#2a2a4a",
        border: "1px solid rgba(255,255,255,0.08)",
      };
    }

    if (node.type === "text") {
      const fs = node.style?.visual?.fontSize || 16;
      const artboardPreviewWidth = 300;
      const scale = artboardPreviewWidth / artboard.width;
      return {
        ...base,
        display: "flex",
        alignItems: "center",
        justifyContent:
          node.style?.visual?.textAlign === "center" ? "center" : "flex-start",
        color: node.style?.visual?.color || "#ffffff",
        fontSize: `${Math.max(6, fs * scale)}px`,
        fontWeight: node.style?.visual?.fontWeight || "400",
        fontFamily: '"Syne", sans-serif',
        lineHeight: 1.2,
        overflow: "hidden",
        padding: "1px 2px",
      };
    }

    if (node.type === "shape") {
      return {
        ...base,
        backgroundColor: node.style?.visual?.backgroundColor || "#e63946",
        borderRadius: node.data?.shape === "circle" ? "50%" : "4px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: node.style?.visual?.color || "#fff",
        fontSize: `${Math.max(6, (node.style?.visual?.fontSize || 14) * (300 / artboard.width))}px`,
        fontWeight: node.style?.visual?.fontWeight || "700",
        fontFamily: '"Syne", sans-serif',
      };
    }

    return base;
  };

  return (
    <div className="preview-container">
      <div className="preview-label">
        {artboard.name} — {artboard.width} × {artboard.height}
      </div>
      <div
        className="artboard-wrapper"
        style={{ paddingBottom: `${aspectRatio * 100}%` }}
      >
        <div
          className="artboard-inner"
          style={{
            backgroundColor: artboard.data?.backgroundColor || "#1a1a2e",
          }}
        >
          {artboard.children?.map((id) => {
            const node = layout.nodes[id];
            if (!node) return null;
            return (
              <div key={id} style={getNodeStyle(node)} title={node.name}>
                {node.type === "text" && (node.data?.content || node.name)}
                {node.type === "shape" && (node.data?.content || "")}
              </div>
            );
          })}
        </div>
      </div>
      <div className="preview-nodes">
        {artboard.children?.map((id) => {
          const node = layout.nodes[id];
          if (!node) return null;
          return (
            <div key={id} className="node-pill">
              <span className={`node-type-dot type-${node.type}`} />
              <span className="node-name">{node.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

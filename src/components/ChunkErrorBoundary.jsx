import React from "react";

// Detects the specific "failed to fetch a lazy-loaded chunk" error that
// happens when a visitor's browser has an old index.html cached, referencing
// a JS chunk filename that no longer exists on the server after a new deploy.
function isChunkLoadError(error) {
  const msg = String(error?.message || error || "");
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("Loading chunk") ||
    msg.includes("Loading CSS chunk")
  );
}

const RELOAD_FLAG_KEY = "chunk_error_auto_reloaded";

export default class ChunkErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, isChunkError: isChunkLoadError(error) };
  }

  componentDidCatch(error, info) {
    console.error("App crashed:", error, info);

    if (isChunkLoadError(error)) {
      // Only attempt ONE silent auto-reload per browser session, so a
      // genuinely broken deploy doesn't reload-loop forever.
      const alreadyTried = sessionStorage.getItem(RELOAD_FLAG_KEY);
      if (!alreadyTried) {
        sessionStorage.setItem(RELOAD_FLAG_KEY, "1");
        window.location.reload();
      }
    }
  }

  handleManualReload = () => {
    sessionStorage.removeItem(RELOAD_FLAG_KEY);
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: 40,
            textAlign: "center",
            fontFamily: "'DM Sans', sans-serif",
            background: "#f4f1ea",
            color: "#17140f",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 500 }}>
            {this.state.isChunkError
              ? "A new version of the site is available."
              : "Something went wrong loading this page."}
          </div>
          <div style={{ fontSize: 13, color: "#948a79", maxWidth: 360 }}>
            {this.state.isChunkError
              ? "Refreshing will load the latest version."
              : "Please try refreshing the page. If this keeps happening, let us know."}
          </div>
          <button
            onClick={this.handleManualReload}
            style={{
              padding: "10px 24px",
              borderRadius: 3,
              border: "none",
              background: "#17140f",
              color: "white",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
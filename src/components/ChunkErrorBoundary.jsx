import React from "react";
import "../design/theme.css";
import "../pages/simple.css";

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
        <div className="mc sp-crash">
          <h1 className="mc-h mc-h1">{this.state.isChunkError ? "There is a newer version" : "That page tore"}</h1>
          <p className="mc-lead">{this.state.isChunkError ? "Reload to get it." : "Reload and it usually comes right. If it keeps happening, email support@memoirecreate.co.za."}</p>
          <button type="button" className="mc-btn" onClick={this.handleManualReload}>Reload the page</button>
        </div>
      );
    }

    return this.props.children;
  }
}
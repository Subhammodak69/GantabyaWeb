import { Component } from "react";

const CHUNK_RETRY_KEY = "gantabya_chunk_retry";

export function isChunkLoadError(error) {
  const name = error?.name || "";
  const message = error?.message || "";
  return name === "ChunkLoadError"
    || /\bLoading chunk\b/i.test(message)
    || /\bLoading CSS chunk\b/i.test(message);
}

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    if (!isChunkLoadError(error)) return;

    let hasRetried = false;
    try {
      hasRetried = sessionStorage.getItem(CHUNK_RETRY_KEY) === "1";
      if (!hasRetried) {
        sessionStorage.setItem(CHUNK_RETRY_KEY, "1");
        window.setTimeout(() => {
          try {
            sessionStorage.removeItem(CHUNK_RETRY_KEY);
          } catch {
            // Ignore storage restrictions; the reload retry already uses the one-shot guard.
          }
        }, 60000);
        window.location.reload();
      }
    } catch {
      if (!hasRetried) window.location.reload();
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="grid min-h-[60vh] place-items-center bg-slate-50 px-4 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-2xl font-bold text-navy">This page could not be loaded</h1>
          <p className="mt-2 text-sm text-slate-600">
            The website was updated while this tab was open. Reloading should restore the page.
          </p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </div>
      </main>
    );
  }
}

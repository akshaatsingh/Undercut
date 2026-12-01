"use client";

import React, { Component, type ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallbackLabel: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#0a0a0d] p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-f1)]">
            3D Viewport Unavailable
          </p>
          <p className="mt-2 max-w-sm text-sm text-zinc-400">
            {this.props.fallbackLabel}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function LazyCanvasShell({
  children,
  fallbackLabel = "WebGL 3D acceleration is disabled or unsupported in this browser.",
}: {
  children: ReactNode;
  fallbackLabel?: string;
}) {
  return (
    <WebGLErrorBoundary fallbackLabel={fallbackLabel}>
      {children}
    </WebGLErrorBoundary>
  );
}

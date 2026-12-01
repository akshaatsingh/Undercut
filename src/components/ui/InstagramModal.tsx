"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ExternalLink, Info, X } from "lucide-react";
import { useTeamTheme } from "@/components/layout/TeamThemeContext";
import { useScrollContext } from "@/components/layout/ScrollProvider";
import { SocialPlatformIcon } from "@/components/ui/SocialPlatformIcon";

export interface InstagramPreviewTarget {
  name: string;
  role: string;
  teamName: string;
  accentColor: string;
  bio: string;
  image?: string;
  handle?: string;
  url?: string;
  todo?: string;
}

export function InstagramModal() {
  const { instagramTarget, setInstagramTarget } = useTeamTheme();
  const { prefersReducedMotion } = useScrollContext();

  return (
    <AnimatePresence>
      {instagramTarget && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setInstagramTarget(null)}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b0f] p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setInstagramTarget(null)}
              aria-label="Close Instagram profile preview"
              className="absolute right-4 top-4 rounded-full border border-white/10 p-1.5 text-zinc-400 transition hover:border-white/30 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Top Instagram Header */}
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              <SocialPlatformIcon platform="instagram" />
              <span>Instagram Profile</span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 p-0.5"
                style={{ borderColor: instagramTarget.accentColor }}
              >
                {instagramTarget.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={instagramTarget.image}
                    alt={`${instagramTarget.name} portrait`}
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full font-display text-xl font-bold text-white"
                    style={{ backgroundColor: `${instagramTarget.accentColor}33` }}
                  >
                    {instagramTarget.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate font-display text-lg font-bold text-white">
                    {instagramTarget.handle ?? instagramTarget.name}
                  </h3>
                  {instagramTarget.url && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                </div>
                <p
                  className="text-xs font-semibold"
                  style={{ color: instagramTarget.accentColor }}
                >
                  {instagramTarget.name}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {instagramTarget.role} · {instagramTarget.teamName}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-zinc-300">
              {instagramTarget.bio}
            </p>

            {/* Stylized Paddock Feed Preview Grid */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["Paddock Telemetry", "Trackside Setup", "Race Weekend"].map(
                (label) => (
                  <div
                    key={label}
                    className="flex aspect-square flex-col items-center justify-center rounded-xl border border-white/10 p-2 text-center"
                    style={{
                      background: `linear-gradient(135deg, ${instagramTarget.accentColor}22, rgba(15,15,20,0.9))`,
                    }}
                  >
                    <SocialPlatformIcon platform="instagram" />
                    <span className="mt-1.5 font-mono text-[9px] text-zinc-300">
                      {label}
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Action / Verification Status */}
            <div className="mt-5 border-t border-white/10 pt-4">
              {instagramTarget.url ? (
                <a
                  href={instagramTarget.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: instagramTarget.accentColor }}
                  className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <SocialPlatformIcon platform="instagram" />
                  <span>Open Official Instagram ({instagramTarget.handle})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-3 text-[11px] text-zinc-300">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>
                      {instagramTarget.todo ??
                        "TODO: confirm official Instagram handle (no unverified handle linked)."}
                    </span>
                  </div>
                  <a
                    href={`https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(
                      instagramTarget.name
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
                  >
                    <span>Search {instagramTarget.name} on Instagram</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { MediaType } from "@/types/tmdb";

/** Either a known YouTube key, or a title to resolve lazily through `/api/trailer`. */
export type TrailerRequest =
  | { title: string; videoKey: string; mediaType?: undefined; id?: undefined }
  | { title: string; mediaType: MediaType; id: number; videoKey?: undefined };

interface TrailerContextValue {
  openTrailer: (request: TrailerRequest) => void;
  closeTrailer: () => void;
}

const TrailerContext = createContext<TrailerContextValue | null>(null);

// The modal (and react-player inside it) is only downloaded on first use.
const VideoModal = dynamic(() => import("@/components/media/VideoModal"), { ssr: false });

export function TrailerProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<TrailerRequest | null>(null);
  const [hasOpened, setHasOpened] = useState(false);

  const openTrailer = useCallback((next: TrailerRequest) => {
    setHasOpened(true);
    setRequest(next);
  }, []);
  const closeTrailer = useCallback(() => setRequest(null), []);

  const value = useMemo(
    () => ({ openTrailer, closeTrailer }),
    [openTrailer, closeTrailer],
  );

  return (
    <TrailerContext.Provider value={value}>
      {children}
      {hasOpened && <VideoModal request={request} onClose={closeTrailer} />}
    </TrailerContext.Provider>
  );
}

export function useTrailerContext(): TrailerContextValue {
  const context = useContext(TrailerContext);
  if (!context) throw new Error("useTrailer must be used inside <TrailerProvider>.");
  return context;
}

"use client";

import { Film } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { useTrailerVideo } from "@/hooks/useTrailer";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";
import type { TrailerRequest } from "@/providers/TrailerProvider";

function PlayerLoading() {
  const { dict } = useI18n();
  return (
    <div className="flex h-full items-center justify-center">
      <Spinner className="h-8 w-8" label={dict.detail.loadingPlayer} />
    </div>
  );
}

// react-player is heavy and browser-only: load it on demand.
const ReactPlayer = dynamic(() => import("react-player"), {
  ssr: false,
  loading: () => <PlayerLoading />,
});

interface VideoModalProps {
  request: TrailerRequest | null;
  onClose: () => void;
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted">
      <Film className="h-10 w-10" aria-hidden="true" />
      {children}
    </div>
  );
}

/**
 * Global YouTube trailer player. The player only exists while the modal is open,
 * so closing it (button, ESC or backdrop click) always stops playback.
 */
export default function VideoModal({ request, onClose }: VideoModalProps) {
  // Keep showing the last title while the closing animation runs.
  const { dict } = useI18n();
  const t = dict.detail;
  const [shown, setShown] = useState(request);
  if (request !== null && request !== shown) setShown(request);

  const open = request !== null;
  const needsLookup = open && !request.videoKey;
  const lookup = useTrailerVideo(shown?.mediaType, shown?.id, needsLookup);
  const videoKey = shown?.videoKey ?? lookup.data?.video?.key ?? null;
  const title = shown?.title ?? t.trailer;

  let content: React.ReactNode;
  if (!open) {
    content = null;
  } else if (needsLookup && lookup.isPending) {
    content = (
      <div className="flex h-full items-center justify-center">
        <Spinner className="h-8 w-8" label={t.loadingTrailer} />
      </div>
    );
  } else if (needsLookup && lookup.isError) {
    content = (
      <Message>
        <p className="text-base font-semibold text-white">{t.trailerFailed}</p>
        <Button variant="secondary" size="sm" onClick={() => void lookup.refetch()}>
          {dict.common.tryAgain}
        </Button>
      </Message>
    );
  } else if (!videoKey) {
    content = (
      <Message>
        <p className="text-base font-semibold text-white">{t.trailerUnavailable}</p>
      </Message>
    );
  } else {
    content = (
      <ReactPlayer
        src={`https://www.youtube.com/watch?v=${videoKey}`}
        playing
        controls
        width="100%"
        height="100%"
        style={{ width: "100%", height: "100%" }}
        config={{ youtube: { rel: 0, iv_load_policy: 3 } }}
      />
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={fmt(t.trailerFor, { title })}
      hideTitle
      size="video"
      bodyClassName="p-0"
    >
      <div className="aspect-video w-full bg-black">{content}</div>
    </Modal>
  );
}

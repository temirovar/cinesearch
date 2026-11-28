"use client";

import Lightbox, { type SlideImage } from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";

import { useI18n } from "@/providers/I18nProvider";

interface LightboxViewerProps {
  open: boolean;
  index: number;
  slides: SlideImage[];
  onClose: () => void;
}

/** Fullscreen image viewer. Loaded lazily by ImageGallery on first open. */
export default function LightboxViewer({
  open,
  index,
  slides,
  onClose,
}: LightboxViewerProps) {
  const { dict } = useI18n();
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Counter, Zoom]}
      labels={{
        Close: dict.common.close,
        Previous: dict.common.previous,
        Next: dict.common.next,
      }}
      controller={{ closeOnBackdropClick: true }}
      carousel={{ finite: slides.length <= 1 }}
      styles={{ container: { backgroundColor: "rgba(10, 10, 10, 0.96)" } }}
    />
  );
}

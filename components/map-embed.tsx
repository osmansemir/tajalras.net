import { MapPin } from "lucide-react";

// Google Maps embed. Until an embed src is provided, shows a placeholder
// that fills the same space.
export default function MapEmbed({ src }: { src?: string }) {
  if (src) {
    return (
      <iframe
        src={src}
        title="Taj Alras location"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="w-full h-full min-h-[280px] rounded-lg border-0"
      />
    );
  }

  return (
    <div className="w-full h-full min-h-[280px] rounded-lg border-2 border-dashed bg-muted flex flex-col items-center justify-center gap-2 text-muted-foreground">
      <MapPin className="size-8" aria-hidden="true" />
      <p>Map coming soon</p>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";

const STORY_IMAGE = {
  src: "/images/story-handshake.webp",
  alt: "Two businessmen shaking hands across an office desk, with a stocked warehouse visible through the glass behind them",
};

export default function Story() {
  return (
    <section className="mx-auto w-full max-w-5xl px-5 grid gap-8 md:grid-cols-2 md:items-center">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border">
        <Image
          src={STORY_IMAGE.src}
          alt={STORY_IMAGE.alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 90vw, 512px"
          loading="lazy"
        />
      </div>
      <div>
        <p className="text-sm text-primary">
          Our story
        </p>
        <h2 className="mt-2 font-sans text-2xl md:text-3xl">
          A legacy of reliable supply
        </h2>
        <p className="mt-4 text-muted-foreground">
          Since 2003, Taj Alras has earned the trust of its customers through a
          strong global supplier network and consistently reliable service. We
          pay attention to every detail and stand by our partners—quality you
          can rely on, trust you can count on.
        </p>
        <Link
          href="/about"
          className="mt-4 inline-block text-primary hover:underline"
        >
          Read our story →
        </Link>
      </div>
    </section>
  );
}

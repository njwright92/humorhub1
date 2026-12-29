import Image from "next/image";

export default function RoundImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      className="round-image"
      width={168}
      height={168}
      sizes="(min-width: 768px) 168px, 128px"
    />
  );
}

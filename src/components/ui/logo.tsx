import Image from "next/image";
import Link from "next/link";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="ScootOver home" className={className}>
      <Image src="/brand/scootover-logo.svg" alt="ScootOver" width={140} height={27.313} priority />
    </Link>
  );
}

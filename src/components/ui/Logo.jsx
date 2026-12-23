"use client";

import Link from "next/link";
import Image from "next/image";
import { brand, routes } from "@/config/site";
import { getBasePath } from "@/lib/basePath";

export function LogoMark({ className = "size-6" }) {
  const basePath = getBasePath();
  return (
    <Image
      src={`${basePath}/xectec-icon.png`}
      alt={brand.name}
      width={28}
      height={28}
      className={`object-contain shrink-0 ${className}`}
    />
  );
}

export default function Logo({ className = "", imgClassName = "" }) {
  const basePath = getBasePath();

  return (
    <Link
      href={routes.home}
      aria-label={`${brand.name} home`}
      className={`inline-flex items-center transition-opacity hover:opacity-90 ${className}`}
    >
      {/* Light mode: full XecTec wordmark logo */}
      <Image
        src={`${basePath}/xectec-logo.png`}
        alt={brand.name}
        width={136}
        height={32}
        className={`h-7 w-auto object-contain theme-logo-light ${imgClassName}`}
        priority
      />
      {/* Dark mode: XecTec blue icon + high-contrast white wordmark */}
      <span className="theme-logo-dark items-center gap-1.5">
        <span className="inline-flex items-center gap-1">
          <Image
            src={`${basePath}/xectec-icon.png`}
            alt={brand.name}
            width={28}
            height={28}
            className={`h-6.5 w-auto object-contain ${imgClassName}`}
            priority
          />
          <span className="text-[19px] font-extrabold leading-none tracking-[0.04em] text-white">
            ECTEC
          </span>
        </span>
      </span>
    </Link>
  );
}

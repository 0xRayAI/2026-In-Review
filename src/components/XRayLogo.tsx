import type { SVGProps } from "react";

type XRayLogoProps = Omit<SVGProps<SVGSVGElement>, "width" | "height"> & {
  variant?: "wordmark" | "mark";
  width?: number;
};

/**
 * Canonical 0xRay stencil wordmark & mark (digit 0 + xRay + #E45809 hazard slash).
 */
export function XRayLogo({
  variant = "wordmark",
  width = variant === "wordmark" ? 96 : 40,
  className,
  ...rest
}: XRayLogoProps) {
  if (variant === "mark") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width={width}
        height={width}
        role="img"
        aria-label="0xRay mark"
        className={className}
        {...rest}
      >
        <defs>
          <linearGradient id="xray-mark-frame" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#32363E" />
            <stop offset="100%" stopColor="#121418" />
          </linearGradient>
          <linearGradient id="xray-mark-slash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F06818" />
            <stop offset="100%" stopColor="#DC5812" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="10"
          fill="#08090B"
          stroke="url(#xray-mark-frame)"
          strokeWidth="2.5"
        />
        <rect
          x="6"
          y="6"
          width="52"
          height="52"
          rx="6"
          fill="none"
          stroke="rgba(90,214,222,0.28)"
          strokeWidth="1"
        />
        {/* Stencil digit 0 */}
        <path
          d="M13 18h10c3.3 0 5 1.8 5 5v18c0 3.2-1.7 5-5 5H13c-3.3 0-5-1.8-5-5V23c0-3.2 1.7-5 5-5zm2.2 5.2v17.6h5.6V23.2h-5.6z"
          fill="#EBEBEB"
        />
        {/* Stencil bridge cut on 0 */}
        <rect x="16.5" y="16" width="3" height="8" fill="#08090B" />
        <rect x="16.5" y="40" width="3" height="8" fill="#08090B" />
        {/* Stencil x */}
        <path
          d="M33.5 21h6.8l4.7 8.2 4.7-8.2h6.6l-7.9 11.4L56.6 45h-6.8l-4.9-8.6L40 45h-6.6l8.1-12.5L33.5 21z"
          fill="#EBEBEB"
        />
        {/* Diagonal hazard-orange slash through x */}
        <polygon points="31,47 53,16 58,19 36,50" fill="url(#xray-mark-slash)" />
        {/* Subtle hazard spatter on 0 */}
        <circle cx="12.5" cy="15.5" r="1.6" fill="#E45809" />
      </svg>
    );
  }

  const height = Math.round((width * 100) / 254);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 254 100"
      width={width}
      height={height}
      role="img"
      aria-label="0xRay"
      className={className}
      {...rest}
    >
      <defs>
        <linearGradient id="xray-slash-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F06818" />
          <stop offset="55%" stopColor="#E45809" />
          <stop offset="100%" stopColor="#DC5812" />
        </linearGradient>
        <mask id="xray-stencil-bridges">
          <rect x="0" y="0" width="254" height="100" fill="#FFFFFF" />
          {/* Stencil bridge cuts on 0 */}
          <rect x="26" y="14" width="5" height="16" fill="#000000" />
          <rect x="26" y="70" width="5" height="16" fill="#000000" />
          {/* Stencil bridge cuts on R */}
          <rect x="122" y="16" width="4" height="68" fill="#000000" />
          {/* Stencil bridge cuts on a */}
          <rect x="172" y="54" width="3.5" height="16" fill="#000000" />
          {/* Stencil bridge cuts on y */}
          <rect x="220" y="66" width="4" height="12" fill="#000000" />
        </mask>
      </defs>
      <g mask="url(#xray-stencil-bridges)">
        {/* Digit 0 */}
        <path
          d="M16 18h25c8 0 13 5 13 13v38c0 8-5 13-13 13H16c-8 0-13-5-13-13V31c0-8 5-13 13-13zm3 12v40h19V30H19z"
          fill="#EBEBEB"
        />
        {/* Lowercase stencil x */}
        <path
          d="M61 36h15l10 15.5L96 36h14.5L94 58.5 111.5 82H96.5L86 66 75.5 82H60.5L78 58.5 61 36z"
          fill="#EBEBEB"
        />
        {/* Capital stencil R */}
        <path
          d="M115 18h30c9 0 15 5.5 15 14.5 0 7.5-4.2 12.6-10.5 14.3L162 82h-15.5l-10.5-32h-7v32H115V18zm14 11.5v13.5h13.5c3.8 0 6-2.2 6-6.7 0-4.6-2.2-6.8-6-6.8H129z"
          fill="#EBEBEB"
        />
        {/* Lowercase stencil a */}
        <path
          d="M167 45.5c3.8-6.4 10.6-9.5 19.5-9.5 11.5 0 18.5 5.8 18.5 17.5V82h-13v-5.5c-3.2 4.3-8.2 6.5-14.2 6.5-9.2 0-15.8-5.5-15.8-14.2 0-9.2 6.8-14.3 18.8-15l11.2-.7v-1.3c0-4.2-2.6-6.6-7.4-6.6-4.4 0-7.2 1.8-8.8 5.2l-8.8-4.9zm25 16.3-9.2.6c-4.9.4-7.4 2.2-7.4 5.5 0 3.2 2.4 5.2 6.2 5.2 5.8 0 10.4-3.7 10.4-9.8v-1.5z"
          fill="#EBEBEB"
        />
        {/* Lowercase stencil y */}
        <path
          d="M208 36h14.5l10 28.5L242 36h12l-19.5 52c-3 8-8 11.5-16.5 11.5h-5.5V88.5h3.5c4.2 0 6.5-1.5 8-5.5l1.2-3.2L208 36z"
          fill="#EBEBEB"
        />
      </g>
      {/* Bold diagonal #E45809 hazard-orange slash bands through x */}
      <polygon points="56,84 101,18 111,24 66,90" fill="url(#xray-slash-grad)" />
      <polygon points="73,88 109,35 115,39 79,92" fill="#E45809" opacity="0.82" />
      {/* Subtle hazard accent spatters on 0 and y */}
      <circle cx="11" cy="21" r="3" fill="#E45809" />
      <rect x="46" y="79" width="7" height="3.2" rx="1" fill="#DC5812" />
      <circle cx="243" cy="29" r="2.6" fill="#E45809" />
    </svg>
  );
}

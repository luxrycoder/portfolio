import { site } from "@/content/site";

// Coordinates are pixels of the 1254px square photo
const CIRCLE = { cx: 650, cy: 834, r: 420 };
/** The same photo with the wall removed, used for the part above the circle. */
const HEAD = "/me-head.webp";

/** A round photo inside an orbit ring, with the head popping out of the top. */
export function Portrait() {
  const photo = (clip: string) => <image href={site.photo} width="1254" height="1254" clipPath={`url(#${clip})`} />;

  return (
    <svg viewBox="100 150 1100 1130" className="w-48 shrink-0 md:w-64" role="img" aria-label={site.name}>
      <clipPath id="portrait-body">
        <circle {...CIRCLE} />
      </clipPath>
      {/* Outline: the cutout's shape grown outwards, shown only outside the circle */}
      <mask id="portrait-outside" maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
        <rect width="1254" height="1254" fill="white" />
        <circle {...CIRCLE} fill="black" />
      </mask>
      <filter id="portrait-outline" filterUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" />
        <feGaussianBlur stdDeviation="1.5" result="grown" />
        <feFlood style={{ floodColor: "var(--primary)" }} />
        <feComposite in2="grown" operator="in" />
      </filter>

      {/* Tilted orbit with a small moon */}
      <g transform={`rotate(-12 ${CIRCLE.cx} ${CIRCLE.cy})`} className="stroke-primary/50">
        <ellipse cx={CIRCLE.cx} cy={CIRCLE.cy} rx="535" ry="200" fill="none" strokeWidth="9" />
        <circle cx={CIRCLE.cx + 535} cy={CIRCLE.cy} r="26" className="fill-primary" stroke="none" />
      </g>
      <circle {...CIRCLE} className="fill-card" />
      {site.photo && photo("portrait-body")}
      <circle {...CIRCLE} fill="none" className="stroke-primary" strokeWidth="10" />
      {site.photo && (
        // Drawn over the ring so the head sits in front of it
        <>
          <g mask="url(#portrait-outside)">
            <image href={HEAD} width="1254" height="1254" filter="url(#portrait-outline)" />
          </g>
          <image href={HEAD} width="1254" height="1254" />
        </>
      )}
    </svg>
  );
}

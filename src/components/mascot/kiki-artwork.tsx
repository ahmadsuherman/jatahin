import type { ReactNode, SVGProps } from "react";
import { KikiSpoon } from "./kiki-spoon";
import { kikiColors as c } from "@/lib/brand";

export type KikiPose = "ready" | "eating" | "full";

export function KikiArtwork({
  pose = "ready",
  spoon,
  ...props
}: SVGProps<SVGSVGElement> & { pose?: KikiPose; spoon?: ReactNode }) {
  const full = pose === "full";
  return (
    <svg
      width="240"
      height="220"
      viewBox="0 0 240 220"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <ellipse cx="124" cy="204" rx="89" ry="8" fill={c.ink} opacity=".09" />
      <path
        d="M168 169c53 24 59-22 35-28"
        stroke={c.ink}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M168 169c53 24 59-22 35-28"
        stroke={c.orange}
        strokeWidth="17"
        strokeLinecap="round"
      />
      <path
        d="m197 176 10-7m-1-23 4 7"
        stroke={c.stripe}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <ellipse
        cx="111"
        cy="150"
        rx={full ? 71 : 66}
        ry="53"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
      />
      <ellipse cx="109" cy="157" rx={full ? 47 : 42} ry="34" fill={c.cream} />
      <path
        d="m50 137 12 5m-13 8 12 4m92-18 12-5m-10 20 13-4"
        stroke={c.stripe}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse
        cx="77"
        cy="195"
        rx="21"
        ry="11"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
      />
      <ellipse
        cx="139"
        cy="195"
        rx="21"
        ry="11"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
      />
      <path
        d="M74 194v4m7-4v4m55-4v4m7-4v4"
        stroke={c.stripe}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M51 67 59 21q3-7 9-2l30 28m72 20-8-46q-3-7-9-2l-30 28"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="m61 51 4-21 18 23m75-2-4-21-18 23" fill={c.blush} />
      <path
        d="M47 83c0-32 24-43 63-43s65 11 65 43c0 29-22 49-65 49S47 112 47 83Z"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
      />
      <path
        d="m99 43 3 14m9-16v14m12-12-3 14"
        stroke={c.stripe}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse cx="110" cy="106" rx="33" ry="22" fill={c.cream} />
      <ellipse cx="70" cy="100" rx="10" ry="5" fill={c.blush} opacity=".7" />
      <ellipse cx="150" cy="100" rx="10" ry="5" fill={c.blush} opacity=".7" />
      {full ? (
        <path
          d="m78 84 13 4m-13 0 13-4m39 4 13-4m-13 0 13 4"
          stroke={c.ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M79 88q6-9 12 0m38 0q6-9 12 0"
          stroke={c.ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      <path d="m105 96 5 5 5-5Z" fill={c.ink} />
      {pose === "eating" ? (
        <ellipse cx="110" cy="110" rx="7" ry="8" fill={c.ink} />
      ) : (
        <path
          d={
            full
              ? "M105 110q5-5 10 0"
              : "M110 101v5m0 0q-5 7-10 0m10 0q5 7 10 0"
          }
          stroke={c.ink}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
      <path
        d="m47 96 23 3m-19 7 18-3m102-7-23 3m19 7-18-3"
        stroke={c.ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round">
        <path
          d="M162 148v-10q0-12 13-12t13 12v10"
          stroke={c.lunchbox}
          strokeWidth="5"
        />
        <rect x="151" y="150" width="48" height="43" rx="9" fill={c.lunchbox} />
        <path d="M152 168h46m-46 13h46" stroke={c.lid} />
        <rect x="149" y="145" width="52" height="11" rx="5" fill={c.lid} />
        <path d="M173 160h4v8h-4Zm0 17h4v8h-4Z" fill={c.lid} stroke="none" />
      </g>
      {full ? (
        <g stroke={c.ink} strokeWidth="3" strokeLinecap="round">
          <path d="M58 131q-2 30 31 31m74-32q-6 26-31 32" />
          <ellipse
            cx="93"
            cy="162"
            rx="15"
            ry="10"
            fill={c.orange}
            transform="rotate(15 93 162)"
          />
          <ellipse
            cx="130"
            cy="162"
            rx="15"
            ry="10"
            fill={c.orange}
            transform="rotate(-15 130 162)"
          />
        </g>
      ) : (
        <g>
          <path
            d="M158 127q-1 11 11 14"
            stroke={c.ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse
            cx="170"
            cy="141"
            rx="12"
            ry="9"
            fill={c.orange}
            stroke={c.ink}
            strokeWidth="3"
          />
          {spoon ?? KikiSpoon()}
        </g>
      )}
    </svg>
  );
}

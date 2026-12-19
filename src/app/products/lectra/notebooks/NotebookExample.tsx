"use client";

import { useState } from "react";

export default function NotebookExample() {
  const [cycles, setCycles] = useState(2);
  const points = Array.from({ length: 361 }, (_, x) => {
    const y = 69 - 52 * Math.sin((x / 180) * Math.PI * cycles);
    return x + "," + y.toFixed(2);
  });

  return (
    <figure className="mx-auto max-w-[760px] rounded-[20px] border border-line">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-5 py-4 sm:px-7">
        <span className="font-medium">waves.ipynb</span>
        <span className="text-sm text-stone">Example notebook</span>
      </figcaption>
      <pre className="overflow-x-auto bg-wash px-5 py-5 text-[13px] leading-6 sm:px-7 sm:text-[15px]">
        <code>
          {`import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2*np.pi, 361)
y = np.sin(`}
          <strong className="text-red">{cycles}</strong>
          {` * x)
plt.plot(x, y)`}
        </code>
      </pre>
      <div className="px-6 pt-4 pb-6 sm:px-10">
        <svg
          role="img"
          aria-label={`Sine wave with ${cycles} complete cycles from zero to two pi`}
          className="mx-auto block w-full max-w-[580px]"
          viewBox="-5 0 375 157"
        >
          <path
            stroke="var(--color-line)"
            fill="none"
            d="M0 17H360 M0 69H360 M0 121H360 M0 6V133 M180 6V133 M360 6V133"
          />
          <polyline
            fill="none"
            stroke="var(--color-pen)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            points={points.join(" ")}
          />
          <g textAnchor="middle" fontSize="11" fill="var(--color-stone)">
            <text x="0" y="148">
              0
            </text>
            <text x="180" y="148">
              π
            </text>
            <text x="360" y="148">
              2π
            </text>
          </g>
        </svg>
        <label className="mx-auto mt-4 flex max-w-sm items-center gap-4 text-[15px] font-medium">
          Cycles
          <input
            className="min-w-0 flex-1 cursor-pointer accent-ink"
            type="range"
            min="1"
            max="5"
            value={cycles}
            onChange={(event) => setCycles(event.target.valueAsNumber)}
          />
          <output className="tabular-nums">{cycles}</output>
        </label>
      </div>
    </figure>
  );
}

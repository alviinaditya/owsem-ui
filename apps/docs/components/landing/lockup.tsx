import { useId } from "react";
import { GLASSES } from "../logo";

/** "owsem", then "UI" in the accent, as outlines: the wordmark's own letters. */
const LETTERS = [
  "M77.32 76.39C83.78 76.39 88.65 71.65 88.65 64.02C88.65 56.37 83.78 51.61 77.32 51.61C70.86 51.61 66.01 56.37 66.01 64.02C66.01 71.62 70.86 76.39 77.32 76.39ZM77.32 72.01C73.62 72.01 71.01 69.11 71.01 64.02C71.01 58.89 73.62 55.99 77.32 55.99C81.03 55.99 83.65 58.89 83.65 64.02C83.65 69.11 81.03 72.01 77.32 72.01Z",
  "M94.69 76H99.57L101.57 69.23C101.99 67.8 102.37 66.29 102.76 64.77C103.14 66.29 103.53 67.8 103.93 69.23L105.92 76H110.83L116.06 58.99H111.02L109.48 64.93C108.98 66.95 108.52 69.09 108.06 71.2C107.56 69.09 107.04 66.93 106.51 64.93L104.9 58.99H100.62L98.99 64.93C98.46 66.95 97.94 69.11 97.43 71.22C96.96 69.11 96.49 66.95 95.98 64.93L94.41 58.99H89.45Z",
  "M124.6 76.42C129.05 76.42 132.14 74.2 132.14 70.8C132.14 68.3 130.56 66.82 127.13 66.14L123.91 65.51C122.61 65.24 121.85 64.68 121.85 63.81C121.85 62.79 122.83 62 124.46 62C126.13 62 127.29 63.02 127.32 64.39H131.72C131.63 60.84 128.73 58.64 124.33 58.64C119.9 58.64 117.11 60.76 117.11 63.98C117.11 66.63 118.87 68.3 122.17 68.94L125.15 69.52C126.54 69.8 127.36 70.33 127.36 71.23C127.36 72.28 126.28 73.02 124.52 73.02C122.67 73.02 121.57 72.13 121.4 70.65H116.73C117.02 74.31 120.19 76.42 124.6 76.42Z",
  "M142.05 76.39C146.17 76.39 149.46 74.03 150.09 70.65H145.75C145.32 71.97 144.05 72.83 142.19 72.83C139.7 72.83 138.25 71.2 138.17 68.69H150.26V67.41C150.26 62.23 146.9 58.6 141.89 58.6C137.01 58.6 133.54 62.32 133.54 67.51C133.54 72.68 136.9 76.39 142.05 76.39ZM138.2 65.66C138.46 63.53 139.86 62.21 141.99 62.21C144.13 62.21 145.54 63.53 145.79 65.66Z",
  "M152.41 76H157.16V65.97C157.16 63.77 158.51 62.55 160.21 62.55C161.86 62.55 163.02 63.69 163.02 65.47V76H167.6V65.76C167.6 63.86 168.74 62.55 170.58 62.55C172.21 62.55 173.46 63.55 173.46 65.59V76H178.2V64.72C178.2 60.83 175.77 58.64 172.5 58.64C170.03 58.64 167.94 59.88 167.05 61.95C166.34 59.88 164.43 58.64 162.14 58.64C159.98 58.64 158 59.75 156.98 62.05V58.99H152.41Z",
  "M191.1 76.39C197.09 76.39 200.99 72.83 200.99 67.64V52H196.14V67.24C196.14 70.07 194.16 72.1 191.1 72.1C188.06 72.1 186.08 70.06 186.08 67.24V52H181.23V67.64C181.23 72.84 185.11 76.39 191.1 76.39Z",
  "M209.06 52H204.1V76H209.06Z",
];
const MOUTH =
  "M21.14 32.14C23.05 33.71 24.95 33.71 26.86 32.14C27.22 31.85 27.76 31.9 28.06 32.26C28.35 32.62 28.3 33.16 27.94 33.46C25.31 35.62 22.69 35.62 20.06 33.46C19.7 33.16 19.65 32.62 19.94 32.26C20.24 31.9 20.78 31.85 21.14 32.14Z";

/**
 * The mascot and the wordmark, cropped to their box. Finished at rest; under
 * <html data-intro="play"> landing.css runs the intro on these same parts (a ball bounces in, grows
 * a face, winks, catches its shades, and the name slides out), so the logo that plays in the middle
 * of the screen is the one that lands in the header.
 */
export function Lockup() {
  const clipId = `lockup-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  return (
    <svg
      className="lk"
      viewBox="6 40 204 48"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
    >
      <clipPath id={clipId}>
        {GLASSES.map((d) => (
          <path key={d} d={d} />
        ))}
      </clipPath>
      <g className="lk-slide">
        {LETTERS.map((d, i) => (
          <path key={d} className={i < 5 ? "lk-letter" : "lk-letter lk-accent"} d={d} />
        ))}
        <g transform="translate(6 40)">
          <g className="lk-x">
            <ellipse className="lk-shadow" cx="24" cy="42.5" rx="15.5" ry="1.9" />
            <circle className="lk-dust" cx="20.5" cy="41.4" r="1.2" />
            <circle className="lk-dust" cx="27.5" cy="41.4" r="1.2" />
            <g className="lk-y">
              <g className="lk-squash">
                <g className="lk-grow">
                  <g className="lk-thud">
                    <g className="lk-boing">
                      <path
                        className="lk-ink"
                        d="M24 6.5C34.5 6.5 42 14.5 42 25C42 35.5 35.5 42 24 42C12.5 42 6 35.5 6 25C6 14.5 13.5 6.5 24 6.5Z"
                      />
                      {[17.4, 30.6].map((cx) => (
                        <g key={cx} className="lk-eye">
                          <g className="lk-blink">
                            <circle className="lk-paper" cx={cx} cy="23.2" r="3.4" />
                            <circle className="lk-ink lk-pupil" cx={cx} cy="23.6" r="1.8" />
                          </g>
                        </g>
                      ))}
                      <path className="lk-wink" d="M27.5 24.6Q30.6 20.8 33.7 24.6" />
                      <path className="lk-paper lk-mouth" d={MOUTH} />
                    </g>
                  </g>
                </g>
                <path
                  className="lk-accent lk-spark"
                  d="M41.5 6.3L42.7 10.3L46.7 11.5L42.7 12.7L41.5 16.7L40.3 12.7L36.3 11.5L40.3 10.3Z"
                />
                <g className="lk-drop">
                  <g className="lk-shades">
                    <g className="lk-accent">
                      {GLASSES.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </g>
                    <path className="lk-bridge" d="M22.1 23.1Q24 20.7 25.9 23.1" />
                    <g clipPath={`url(#${clipId})`}>
                      <path className="lk-glint" d="M-8 15h5l-7 16h-5zM-0.5 15h1.8l-7 16h-1.8z" />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

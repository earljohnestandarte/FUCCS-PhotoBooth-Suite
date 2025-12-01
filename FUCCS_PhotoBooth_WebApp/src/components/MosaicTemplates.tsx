import React, { useState, useEffect, useCallback, useMemo } from "react";
import photoService, { Photo } from "../services/photoService";
import { kasadyaanPaths } from "./KasadyaanSVGPaths";
import { fu76Paths } from "./FU76SVGPaths";
import fu76SvgUrl from "../assets/images/ui/fu@76.svg";
import fuccsSvgUrl from "../assets/images/ui/fuccs.svg";
import d5SvgUrl from "../assets/images/ui/D5.svg";
import { fuccsPaths } from "./FUCCSSVGPaths";
import { d5Paths } from "./D5SVGPaths";
import { Waves } from "lucide-react";

interface MosaicTemplateProps {
  photos: Photo[];
  setSelectedPhoto: (photo: Photo) => void;
  isFullscreen?: boolean;
}

// Template uses SVG clipPath masking with a 50-tile grid for "Kasadyaan 2025" text
export const KasadyaanMosaic: React.FC<MosaicTemplateProps> = ({
  photos,
  setSelectedPhoto,
  isFullscreen = false,
}) => {
  // Masking approach: clip a small image grid to the full Kasadyaan SVG text shape
  const VIEW_W = 1834;
  const VIEW_H = 633;
  const COLS = 10;
  const ROWS = 5;
  const TOTAL_SLOTS = COLS * ROWS; // 50 placeholders
  const tileW = VIEW_W / COLS;
  const tileH = VIEW_H / ROWS;
  const cornerR = Math.min(tileW, tileH) * 0.08;

  // Wave animation state
  const [isWaveActive, setIsWaveActive] = useState(false);
  const [waveIndex, setWaveIndex] = useState(-1);
  const [rainbowGlowOpacity, setRainbowGlowOpacity] = useState(1);
  const [nextWaveIn, setNextWaveIn] = useState(35); // Countdown timer in seconds

  // Trigger wave animation
  const triggerWave = useCallback(() => {
    if (isWaveActive) return;
    // Fade out rainbow glow
    setRainbowGlowOpacity(0);
    // Start wave after fade out
    setTimeout(() => {
      setIsWaveActive(true);
      setWaveIndex(0);
    }, 300); // Wait for fade out
  }, [isWaveActive]);

  // Memoized click handler to prevent recreating function
  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      setSelectedPhoto(photo);
    },
    [setSelectedPhoto],
  );

  // Wave propagation effect - horizontal from left to right
  useEffect(() => {
    if (isWaveActive && waveIndex >= 0) {
      const timer = setTimeout(() => {
        if (waveIndex < TOTAL_SLOTS - 1) {
          setWaveIndex(waveIndex + 1);
        } else {
          // Reset after wave completes with 5-second viewing period
          setTimeout(() => {
            // Wait 5 seconds for viewing before resetting
            setTimeout(() => {
              setIsWaveActive(false);
              setWaveIndex(-1);
              // Fade rainbow glow back in
              setTimeout(() => {
                setRainbowGlowOpacity(1);
              }, 100);
            }, 5000); // 5 seconds viewing time
          }, 1500); // Wait for last photo animation to finish
        }
      }, 25); // Reduced delay for smoother wave

      return () => clearTimeout(timer);
    }
  }, [isWaveActive, waveIndex, TOTAL_SLOTS, photos.length]);

  // Auto-trigger wave animation every 35 seconds with optimized countdown
  useEffect(() => {
    // Only start auto-trigger if there are photos
    if (photos.length === 0) return;

    let countdownValue = 35;

    // Update countdown display every 5 seconds to reduce re-renders
    const countdownInterval = setInterval(() => {
      countdownValue -= 5;
      setNextWaveIn(Math.max(0, countdownValue));
    }, 5000);

    // Trigger wave every 35 seconds
    const waveInterval = setInterval(() => {
      triggerWave();
      countdownValue = 35;
      setNextWaveIn(35);
    }, 35000);

    // Cleanup intervals on unmount or when dependencies change
    return () => {
      clearInterval(countdownInterval);
      clearInterval(waveInterval);
    };
  }, [photos.length, triggerWave]); // Dependencies

  // Collect animated photos to render on top
  const animatedPhotos: React.ReactElement[] = [];

  // Memoize SVG paths to prevent recalculation
  const memoizedPaths = useMemo(() => kasadyaanPaths.filter(Boolean), []);

  return (
    <div
      className="mosaic-container"
      style={{
        position: "relative",
        willChange: "auto",
        paddingLeft: "20px",
        paddingRight: "20px",
      }}
    >
      <svg
        viewBox="0 0 1834 633"
        className="mosaic-svg"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: 0,
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "100%",
          transform: "translateZ(0)", // Force GPU acceleration
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          {/* Shadow filter for photos */}
          <filter id="photoShadow">
            <feDropShadow dx="4" dy="4" stdDeviation="6" floodOpacity="0.3" />
          </filter>
          {/* Combined clipPath for all Kasadyaan paths */}
          <clipPath id="kasadyaan-clip" clipPathUnits="userSpaceOnUse">
            {memoizedPaths.map((d, i) => (
              <path key={`mask-path-${i}`} d={d} />
            ))}
          </clipPath>
        </defs>

        {/* Render SVG paths as subtle guides */}
        <g opacity="0.1">
          {memoizedPaths.map((path, index) => (
            <path
              key={`guide-${index}`}
              d={path}
              fill="none"
              stroke="#A78BFA"
              strokeWidth="1"
              strokeDasharray="5,5"
              opacity="0.3"
            />
          ))}
        </g>

        {/* Grid of tiles clipped to the Kasadyaan shape */}
        <g clipPath="url(#kasadyaan-clip)">
          {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
            const col = index % COLS;
            const row = Math.floor(index / COLS);
            const x = col * tileW;
            const y = row * tileH;
            const photo = photos[index];

            if (!photo) {
              return (
                <g key={`placeholder-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="rgba(167, 139, 250, 0.1)"
                    stroke="rgba(167, 139, 250, 0.3)"
                    strokeWidth={2}
                    strokeDasharray="5,3"
                  />
                  <text
                    x={x + tileW / 2}
                    y={y + tileH / 2}
                    fontSize={30}
                    fill="rgba(167, 139, 250, 0.3)"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    +
                  </text>
                </g>
              );
            }

            // Check if this tile should animate based on wave progression
            const shouldAnimate = isWaveActive && index <= waveIndex;
            // Calculate delay based on position for smooth left-to-right wave
            const animationDelay = shouldAnimate ? `${index * 0.02}s` : "0s";

            // Add animated version to separate array for rendering on top
            if (shouldAnimate) {
              animatedPhotos.push(
                <g
                  key={`animated-${index}`}
                  onClick={() => handlePhotoClick(photo)}
                  style={{
                    cursor: "pointer",
                    animation: `photoWave 1.2s ease-out ${animationDelay} forwards`,
                    transformOrigin: `${x + tileW / 2}px ${y + tileH / 2}px`,
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={6}
                    style={{
                      animation: `photoWaveBorder 1.2s ease-out ${animationDelay} forwards`,
                    }}
                  />
                </g>,
              );
            }

            return (
              <g
                key={`photo-${index}`}
                onClick={() => handlePhotoClick(photo)}
                style={{ cursor: "pointer" }}
              >
                <defs>
                  <clipPath
                    id={`tile-clip-${index}`}
                    clipPathUnits="userSpaceOnUse"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={tileW}
                      height={tileH}
                      rx={cornerR}
                    />
                  </clipPath>
                </defs>
                <g
                  filter="url(#photoShadow)"
                  style={{
                    opacity: shouldAnimate ? 0 : 1,
                    transition: "opacity 0.3s ease",
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#tile-clip-${index})`}
                    className="photo-collage-item"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={4}
                  />
                </g>
              </g>
            );
          })}
        </g>

        {/* Render animated photos on top of everything */}
        {animatedPhotos}
      </svg>

      {/* Animated glowing outline with fade in/out */}
      <svg
        className="mosaic-svg"
        viewBox="0 0 1834 633"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: 0,
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "100%",
          pointerEvents: "none",
          zIndex: 3,
          mixBlendMode: "screen",
          opacity: rainbowGlowOpacity,
          transition: "opacity 0.3s ease-in-out",
          transform: "translateZ(0)", // GPU acceleration
          backfaceVisibility: "hidden",
          contain: "layout style", // Optimization hint
        }}
      >
        <defs>
          {/* Rainbow gradient matching the Kasadyaan logo */}
          <linearGradient
            id="rainbow-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00" />
            <stop offset="10%" stopColor="#00ffaa" />
            <stop offset="20%" stopColor="#00ffff" />
            <stop offset="30%" stopColor="#ffff00" />
            <stop offset="40%" stopColor="#ffaa00" />
            <stop offset="50%" stopColor="#ff0000" />
            <stop offset="60%" stopColor="#ff00aa" />
            <stop offset="70%" stopColor="#ff00ff" />
            <stop offset="80%" stopColor="#aa00ff" />
            <stop offset="90%" stopColor="#0088ff" />
            <stop offset="100%" stopColor="#00ffff" />
          </linearGradient>

          {/* Animated gradient for moving effect */}
          <linearGradient
            id="animated-rainbow"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00">
              <animate
                attributeName="stopColor"
                values="#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="25%" stopColor="#ffff00">
              <animate
                attributeName="stopColor"
                values="#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="50%" stopColor="#ff0000">
              <animate
                attributeName="stopColor"
                values="#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="75%" stopColor="#ff00ff">
              <animate
                attributeName="stopColor"
                values="#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#0088ff">
              <animate
                attributeName="stopColor"
                values="#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>

          {/* Enhanced glow filter */}
          <filter
            id="glow-outline"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feComponentTransfer in="blur" result="boosted-blur">
              <feFuncA type="linear" slope="3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="boosted-blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <style>
          {`
              @keyframes travel {
                from { stroke-dashoffset: 0; }
                to { stroke-dashoffset: -2000; }
              }
            `}
        </style>
        {/* Render animated glowing paths using original SVG effect */}
        <g>
          {memoizedPaths.map((d, i) => {
            // Match the original SVG's animation delays for each path
            const animationDelays = [
              0, -1, -2, -0.5, -1.5, -2.5, -0.8, -1.8, -2.2, -0.3,
            ];
            const delay = animationDelays[i] || `${-(i * 0.3)}`;

            return (
              <path
                key={`glow-${i}`}
                d={d}
                fill="none"
                stroke="url(#animated-rainbow)"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow-outline)"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="220 1800"
                strokeDashoffset="0"
                opacity="0.9"
                style={{
                  animation: `travel 5s linear infinite`,
                  animationDelay: `${delay}s`,
                  willChange: "stroke-dashoffset",
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Static overlay text when all photos loaded during wave */}
      {isWaveActive && photos.length >= TOTAL_SLOTS && (
        <svg
          viewBox="0 0 1834 633"
          style={{
            position: "absolute",
            top: 0,
            left: "20px",
            right: "20px",
            width: "calc(100% - 40px)",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#A78BFA" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <text
            x="917"
            y="320"
            fontSize="120"
            fill="none"
            stroke="url(#textGradient)"
            strokeWidth="2"
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="10"
          >
            KASADYAAN
          </text>
          <text
            x="917"
            y="480"
            fontSize="90"
            fill="none"
            stroke="url(#textGradient)"
            strokeWidth="2"
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="8"
          >
            2025
          </text>
        </svg>
      )}

      {/* Info message */}
      {photos.length < TOTAL_SLOTS && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(0,0,0,0.6)",
            borderRadius: "20px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{ color: "#A78BFA", fontSize: "18px", fontWeight: "600" }}
          >
            {photos.length} / {TOTAL_SLOTS} photos
          </div>
          <div
            style={{
              color: "rgba(167, 139, 250, 0.8)",
              fontSize: "14px",
              marginTop: "4px",
            }}
          >
            Upload {TOTAL_SLOTS - photos.length} more photo
            {TOTAL_SLOTS - photos.length !== 1 ? "s" : ""} to complete the
            mosaic
          </div>
        </div>
      )}

      {/* Wave countdown timer */}
      {photos.length > 0 && !isWaveActive && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "80px",
            right: "20px",
            padding: "8px 16px",
            background: "rgba(167, 139, 250, 0.1)",
            border: "1px solid rgba(167, 139, 250, 0.3)",
            borderRadius: "20px",
            color: "#A78BFA",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          Next wave in {nextWaveIn}s
        </div>
      )}
    </div>
  );
};

// Template mirrors Kasadyaan/Future76 wave experience with FUCCS logo mask
export const FUCCSMosaic: React.FC<MosaicTemplateProps> = ({
  photos,
  setSelectedPhoto,
  isFullscreen = false,
}) => {
  const VIEW_W = 6371;
  const VIEW_H = 3138;
  const COLS = 8;
  const ROWS = 7;
  const TOTAL_SLOTS = COLS * ROWS; // 56 placeholders for dense coverage
  const tileW = VIEW_W / COLS;
  const tileH = VIEW_H / ROWS;
  const cornerR = Math.min(tileW, tileH) * 0.08;
  const outlineStroke = 1.5;
  const memoizedFuccsPaths = useMemo(() => fuccsPaths.filter(Boolean), []);

  const [isWaveActive, setIsWaveActive] = useState(false);
  const [waveIndex, setWaveIndex] = useState(-1);
  const [glowOpacity, setGlowOpacity] = useState(1);
  const [nextWaveIn, setNextWaveIn] = useState(35);

  const triggerWave = useCallback(() => {
    if (isWaveActive) return;
    setGlowOpacity(0);
    setTimeout(() => {
      setIsWaveActive(true);
      setWaveIndex(0);
    }, 300);
  }, [isWaveActive]);

  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      setSelectedPhoto(photo);
    },
    [setSelectedPhoto],
  );

  useEffect(() => {
    if (isWaveActive && waveIndex >= 0) {
      const timer = setTimeout(() => {
        if (waveIndex < TOTAL_SLOTS - 1) {
          setWaveIndex(waveIndex + 1);
        } else {
          setTimeout(() => {
            setTimeout(() => {
              setIsWaveActive(false);
              setWaveIndex(-1);
              setTimeout(() => setGlowOpacity(1), 120);
            }, 5000);
          }, 1500);
        }
      }, 25);

      return () => clearTimeout(timer);
    }
  }, [isWaveActive, waveIndex, TOTAL_SLOTS]);

  useEffect(() => {
    if (photos.length === 0) return;

    let countdownValue = 35;

    const countdownInterval = setInterval(() => {
      countdownValue -= 5;
      setNextWaveIn(Math.max(0, countdownValue));
    }, 5000);

    const waveInterval = setInterval(() => {
      triggerWave();
      countdownValue = 35;
      setNextWaveIn(35);
    }, 35000);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(waveInterval);
    };
  }, [photos.length, triggerWave]);

  const animatedPhotos: React.ReactElement[] = [];

  return (
    <div
      className="mosaic-container"
      style={{
        position: "relative",
        willChange: "auto",
        paddingLeft: "20px",
        paddingRight: "20px",
        paddingTop: "35px",
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="mosaic-svg"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          <filter id="fuccs-photoShadow">
            <feDropShadow dx="4" dy="4" stdDeviation="6" floodOpacity="0.3" />
          </filter>
          <linearGradient id="fuccGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#800000" />
            <stop offset="100%" stopColor="#FFD700" />
          </linearGradient>
          <mask
            id="fuccs-mask"
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
          >
            {/* Ensure background is fully transparent in the mask */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="black" />
            <image
              href={fuccsSvgUrl}
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              preserveAspectRatio="xMidYMid meet"
            />
          </mask>
        </defs>

        <g opacity="0.08">
          <image
            href={fuccsSvgUrl}
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        <g mask="url(#fuccs-mask)">
          {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
            const col = index % COLS;
            const row = Math.floor(index / COLS);
            const x = col * tileW;
            const y = row * tileH;
            const photo = photos[index];

            if (!photo) {
              return (
                <g key={`placeholder-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="rgba(167, 139, 250, 0.1)"
                    stroke="rgba(167, 139, 250, 0.3)"
                    strokeWidth={2}
                    strokeDasharray="8,5"
                  />
                  <text
                    x={x + tileW / 2}
                    y={y + tileH / 2}
                    fontSize={tileH * 0.18}
                    fill="rgba(167, 139, 250, 0.35)"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    +
                  </text>
                </g>
              );
            }

            const shouldAnimate = isWaveActive && index <= waveIndex;
            const animationDelay = shouldAnimate ? `${index * 0.02}s` : "0s";

            if (shouldAnimate) {
              animatedPhotos.push(
                <g
                  key={`animated-fuccs-${index}`}
                  onClick={() => handlePhotoClick(photo)}
                  style={{
                    cursor: "pointer",
                    animation: `photoWave 1.2s ease-out ${animationDelay} forwards`,
                    transformOrigin: `${x + tileW / 2}px ${y + tileH / 2}px`,
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={6}
                    style={{
                      animation: `photoWaveBorder 1.2s ease-out ${animationDelay} forwards`,
                    }}
                  />
                </g>,
              );
            }

            return (
              <g
                key={`photo-${index}`}
                onClick={() => handlePhotoClick(photo)}
                style={{ cursor: "pointer" }}
              >
                <defs>
                  <clipPath
                    id={`fuccs-tile-clip-${index}`}
                    clipPathUnits="userSpaceOnUse"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={tileW}
                      height={tileH}
                      rx={cornerR}
                    />
                  </clipPath>
                </defs>
                <g
                  filter="url(#fuccs-photoShadow)"
                  style={{
                    opacity: shouldAnimate ? 0 : 1,
                    transition: "opacity 0.3s ease",
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#fuccs-tile-clip-${index})`}
                    className="photo-collage-item"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={4}
                  />
                </g>
              </g>
            );
          })}
        </g>

        {animatedPhotos}
      </svg>

      <svg
        className="mosaic-svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          pointerEvents: "none",
          zIndex: 3,
          mixBlendMode: "screen",
          opacity: glowOpacity,
          transition: "opacity 0.3s ease-in-out",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          <linearGradient
            id="fuccs-rainbow-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00" />
            <stop offset="10%" stopColor="#00ffaa" />
            <stop offset="20%" stopColor="#00ffff" />
            <stop offset="30%" stopColor="#ffff00" />
            <stop offset="40%" stopColor="#ffaa00" />
            <stop offset="50%" stopColor="#ff0000" />
            <stop offset="60%" stopColor="#ff00aa" />
            <stop offset="70%" stopColor="#ff00ff" />
            <stop offset="80%" stopColor="#aa00ff" />
            <stop offset="90%" stopColor="#0088ff" />
            <stop offset="100%" stopColor="#00ffff" />
          </linearGradient>
          <linearGradient
            id="fuccs-animated-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00">
              <animate
                attributeName="stopColor"
                values="#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="25%" stopColor="#ffff00">
              <animate
                attributeName="stopColor"
                values="#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="50%" stopColor="#ff0000">
              <animate
                attributeName="stopColor"
                values="#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="75%" stopColor="#ff00ff">
              <animate
                attributeName="stopColor"
                values="#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#0088ff">
              <animate
                attributeName="stopColor"
                values="#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>
          <filter
            id="fuccs-glow-outline"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feComponentTransfer in="blur" result="boosted-blur">
              <feFuncA type="linear" slope="3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="boosted-blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <style>
          {`
            @keyframes fuccsOutlineTravel {
              from { stroke-dashoffset: 0; }
              to { stroke-dashoffset: -600; }
            }
          `}
        </style>
        <g>
          {memoizedFuccsPaths.map((path, index) => (
            <path
              key={`fuccs-glow-${index}`}
              d={path.d}
              fill="none"
              stroke="url(#fuccs-animated-gradient)"
              strokeWidth={outlineStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60 540"
              strokeDashoffset="0"
              opacity="0.9"
              filter="url(#fuccs-glow-outline)"
              vectorEffect="non-scaling-stroke"
              style={{
                animation: `fuccsOutlineTravel 5s linear infinite`,
                animationDelay: `${index * 0.12}s`,
                willChange: "stroke-dashoffset, opacity",
              }}
              {...(path.fillRule
                ? { fillRule: path.fillRule, clipRule: path.fillRule }
                : {})}
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-600"
                dur="5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.7;1;0.7"
                dur="2s"
                repeatCount="indefinite"
                begin={`${index * 0.12}s`}
              />
            </path>
          ))}
        </g>
      </svg>

      {isWaveActive && photos.length >= TOTAL_SLOTS && (
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          style={{
            position: "absolute",
            top: "35px",
            left: "20px",
            right: "20px",
            width: "calc(100% - 40px)",
            height: "calc(100% - 35px)",
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient
              id="fuccsTextGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFD700" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <text
            x={VIEW_W / 2}
            y={VIEW_H * 0.45}
            fontSize={VIEW_H * 0.12}
            fill="none"
            stroke="url(#fuccsTextGradient)"
            strokeWidth={VIEW_H * 0.004}
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="40"
          >
            FUCCS
          </text>
        </svg>
      )}

      {photos.length < TOTAL_SLOTS && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(0,0,0,0.6)",
            borderRadius: "20px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{ color: "#A78BFA", fontSize: "18px", fontWeight: "600" }}
          >
            {photos.length} / {TOTAL_SLOTS} photos
          </div>
          <div
            style={{
              color: "rgba(167, 139, 250, 0.8)",
              fontSize: "14px",
              marginTop: "4px",
            }}
          >
            Upload {TOTAL_SLOTS - photos.length} more photo
            {TOTAL_SLOTS - photos.length !== 1 ? "s" : ""} to complete the
            mosaic
          </div>
        </div>
      )}

      {photos.length > 0 && !isWaveActive && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "80px",
            right: "20px",
            padding: "8px 16px",
            background: "rgba(167, 139, 250, 0.1)",
            border: "1px solid rgba(167, 139, 250, 0.3)",
            borderRadius: "20px",
            color: "#A78BFA",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          Next wave in {nextWaveIn}s
        </div>
      )}
    </div>
  );
};

// Template uses complete D5 SVG masking approach with grid layout
export const D5Mosaic: React.FC<MosaicTemplateProps> = ({
  photos,
  setSelectedPhoto,
  isFullscreen = false,
}) => {
  const VIEW_W = 10073;
  const VIEW_H = 4414;
  const COLS = 8;
  const ROWS = 5;
  const TOTAL_SLOTS = COLS * ROWS; // 40 placeholders
  const tileW = VIEW_W / COLS;
  const tileH = VIEW_H / ROWS;
  const cornerR = Math.min(tileW, tileH) * 0.08;

  // Wave animation state
  const [isWaveActive, setIsWaveActive] = useState(false);
  const [waveIndex, setWaveIndex] = useState(-1);
  const [glowOpacity, setGlowOpacity] = useState(1);
  const [nextWaveIn, setNextWaveIn] = useState(35);

  const triggerWave = useCallback(() => {
    if (isWaveActive) return;
    setGlowOpacity(0);
    setTimeout(() => {
      setIsWaveActive(true);
      setWaveIndex(0);
    }, 300);
  }, [isWaveActive]);

  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      setSelectedPhoto(photo);
    },
    [setSelectedPhoto],
  );

  useEffect(() => {
    if (isWaveActive && waveIndex >= 0) {
      const timer = setTimeout(() => {
        if (waveIndex < TOTAL_SLOTS - 1) {
          setWaveIndex(waveIndex + 1);
        } else {
          setTimeout(() => {
            setTimeout(() => {
              setIsWaveActive(false);
              setWaveIndex(-1);
              setTimeout(() => setGlowOpacity(1), 120);
            }, 5000);
          }, 1500);
        }
      }, 25);

      return () => clearTimeout(timer);
    }
  }, [isWaveActive, waveIndex, TOTAL_SLOTS]);

  useEffect(() => {
    if (photos.length === 0) return;

    let countdownValue = 35;

    const countdownInterval = setInterval(() => {
      countdownValue -= 5;
      setNextWaveIn(Math.max(0, countdownValue));
    }, 5000);

    const waveInterval = setInterval(() => {
      triggerWave();
      countdownValue = 35;
      setNextWaveIn(35);
    }, 35000);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(waveInterval);
    };
  }, [photos.length, triggerWave]);

  const animatedPhotos: React.ReactElement[] = [];

  return (
    <div
      className="mosaic-container"
      style={{
        position: "relative",
        willChange: "auto",
        paddingLeft: "20px",
        paddingRight: "20px",
        paddingTop: "35px",
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="mosaic-svg"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          <filter id="d5-photoShadow">
            <feDropShadow dx="4" dy="4" stdDeviation="6" floodOpacity="0.3" />
          </filter>
          <linearGradient id="d5Gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <mask
            id="d5-mask"
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
          >
            {/* Ensure background is fully transparent in the mask */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="black" />
            <image
              href={d5SvgUrl}
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              preserveAspectRatio="xMidYMid meet"
            />
          </mask>
        </defs>

        <g opacity="0.08">
          <image
            href={d5SvgUrl}
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        <g mask="url(#d5-mask)">
          {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
            const col = index % COLS;
            const row = Math.floor(index / COLS);
            const x = col * tileW;
            const y = row * tileH;
            const photo = photos[index];

            if (!photo) {
              return (
                <g key={`placeholder-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="rgba(167, 139, 250, 0.1)"
                    stroke="rgba(167, 139, 250, 0.3)"
                    strokeWidth={2}
                    strokeDasharray="8,5"
                  />
                  <text
                    x={x + tileW / 2}
                    y={y + tileH / 2}
                    fontSize={tileH * 0.15}
                    fill="rgba(167, 139, 250, 0.35)"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    +
                  </text>
                </g>
              );
            }

            const shouldAnimate = isWaveActive && index <= waveIndex;
            const animationDelay = shouldAnimate ? `${index * 0.02}s` : "0s";

            if (shouldAnimate) {
              animatedPhotos.push(
                <g
                  key={`animated-d5-${index}`}
                  onClick={() => handlePhotoClick(photo)}
                  style={{
                    cursor: "pointer",
                    animation: `photoWave 1.2s ease-out ${animationDelay} forwards`,
                    transformOrigin: `${x + tileW / 2}px ${y + tileH / 2}px`,
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={6}
                    style={{
                      animation: `photoWaveBorder 1.2s ease-out ${animationDelay} forwards`,
                    }}
                  />
                </g>,
              );
            }

            return (
              <g
                key={`photo-${index}`}
                onClick={() => handlePhotoClick(photo)}
                style={{ cursor: "pointer" }}
              >
                <defs>
                  <clipPath
                    id={`d5-tile-clip-${index}`}
                    clipPathUnits="userSpaceOnUse"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={tileW}
                      height={tileH}
                      rx={cornerR}
                    />
                  </clipPath>
                </defs>
                <g
                  filter="url(#d5-photoShadow)"
                  style={{
                    opacity: shouldAnimate ? 0 : 1,
                    transition: "opacity 0.3s ease",
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#d5-tile-clip-${index})`}
                    className="photo-collage-item"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={4}
                  />
                </g>
              </g>
            );
          })}
        </g>

        {animatedPhotos}
      </svg>

      {/* Animated glowing outline with fade in/out */}
      <svg
        className="mosaic-svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          pointerEvents: "none",
          zIndex: 3,
          mixBlendMode: "screen",
          opacity: glowOpacity,
          transition: "opacity 0.3s ease-in-out",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          <linearGradient
            id="d5-rainbow-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="25%" stopColor="#7C3AED" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="75%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient
            id="d5-animated-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#4F46E5">
              <animate
                attributeName="stopColor"
                values="#4F46E5;#7C3AED;#F59E0B;#EF4444;#10B981;#4F46E5"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="25%" stopColor="#7C3AED">
              <animate
                attributeName="stopColor"
                values="#7C3AED;#F59E0B;#EF4444;#10B981;#4F46E5;#7C3AED"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="50%" stopColor="#F59E0B">
              <animate
                attributeName="stopColor"
                values="#F59E0B;#EF4444;#10B981;#4F46E5;#7C3AED;#F59E0B"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="75%" stopColor="#EF4444">
              <animate
                attributeName="stopColor"
                values="#EF4444;#10B981;#4F46E5;#7C3AED;#F59E0B;#EF4444"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#10B981">
              <animate
                attributeName="stopColor"
                values="#10B981;#4F46E5;#7C3AED;#F59E0B;#EF4444;#10B981"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>
          <filter
            id="d5-glow-outline"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feComponentTransfer in="blur" result="boosted-blur">
              <feFuncA type="linear" slope="3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="boosted-blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <style>
          {`
            @keyframes d5OutlineTravel {
              from { stroke-dashoffset: 0; }
              to { stroke-dashoffset: -600; }
            }
          `}
        </style>
        <g>
          {d5Paths.map((path, index) => (
            <path
              key={`d5-glow-${index}`}
              d={path.d}
              fill="none"
              stroke="url(#d5-animated-gradient)"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60 540"
              strokeDashoffset="0"
              opacity="0.9"
              filter="url(#d5-glow-outline)"
              vectorEffect="non-scaling-stroke"
              style={{
                animation: `d5OutlineTravel 5s linear infinite`,
                animationDelay: `${index * 0.12}s`,
                willChange: "stroke-dashoffset, opacity",
              }}
              {...(path.fillRule
                ? { fillRule: path.fillRule, clipRule: path.fillRule }
                : {})}
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-600"
                dur="5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.7;1;0.7"
                dur="2s"
                repeatCount="indefinite"
                begin={`${index * 0.12}s`}
              />
            </path>
          ))}
        </g>
      </svg>

      {isWaveActive && photos.length >= TOTAL_SLOTS && (
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          style={{
            position: "absolute",
            top: "35px",
            left: "20px",
            right: "20px",
            width: "calc(100% - 40px)",
            height: "calc(100% - 35px)",
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient
              id="d5TextGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#4F46E5" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <text
            x={VIEW_W / 2}
            y={VIEW_H * 0.45}
            fontSize={VIEW_H * 0.12}
            fill="none"
            stroke="url(#d5TextGradient)"
            strokeWidth={VIEW_H * 0.004}
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="40"
          >
            D5
          </text>
        </svg>
      )}

      {photos.length < TOTAL_SLOTS && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(0,0,0,0.6)",
            borderRadius: "20px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{ color: "#A78BFA", fontSize: "18px", fontWeight: "600" }}
          >
            {photos.length} / {TOTAL_SLOTS} photos
          </div>
          <div
            style={{
              color: "rgba(167, 139, 250, 0.8)",
              fontSize: "14px",
              marginTop: "4px",
            }}
          >
            Upload {TOTAL_SLOTS - photos.length} more photo
            {TOTAL_SLOTS - photos.length !== 1 ? "s" : ""} to complete the
            mosaic
          </div>
        </div>
      )}

      {photos.length > 0 && !isWaveActive && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "80px",
            right: "20px",
            padding: "8px 16px",
            background: "rgba(167, 139, 250, 0.1)",
            border: "1px solid rgba(167, 139, 250, 0.3)",
            borderRadius: "20px",
            color: "#A78BFA",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          Next wave in {nextWaveIn}s
        </div>
      )}
    </div>
  );
};

// Template can handle up to 4 unique photo positions for "FU76" text
export const FUture76Mosaic: React.FC<MosaicTemplateProps> = ({
  photos,
  setSelectedPhoto,
  isFullscreen = false,
}) => {
  // Masking approach using external SVG as luminance mask, adjusted for landscape photos
  const VIEW_W = 5752;
  const VIEW_H = 3710;
  const COLS = 8; // Reduced columns for wider tiles
  const ROWS = 7; // Increased rows for shorter tiles
  const TOTAL_SLOTS = COLS * ROWS; // 56 placeholders
  const tileW = VIEW_W / COLS; // 719 pixels wide
  const tileH = VIEW_H / ROWS; // 530 pixels high - landscape ratio
  const cornerR = Math.min(tileW, tileH) * 0.08;

  // Wave animation state
  const [isWaveActive, setIsWaveActive] = useState(false);
  const [waveIndex, setWaveIndex] = useState(-1);
  const [rainbowGlowOpacity, setRainbowGlowOpacity] = useState(1);
  const [nextWaveIn, setNextWaveIn] = useState(35); // Countdown timer in seconds

  // Trigger wave animation
  const triggerWave = useCallback(() => {
    if (isWaveActive) return;
    // Fade out rainbow glow
    setRainbowGlowOpacity(0);
    // Start wave after fade out
    setTimeout(() => {
      setIsWaveActive(true);
      setWaveIndex(0);
    }, 300); // Wait for fade out
  }, [isWaveActive]);

  // Memoized click handler
  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      setSelectedPhoto(photo);
    },
    [setSelectedPhoto],
  );

  // Wave propagation effect - horizontal from left to right
  useEffect(() => {
    if (isWaveActive && waveIndex >= 0) {
      const timer = setTimeout(() => {
        if (waveIndex < TOTAL_SLOTS - 1) {
          setWaveIndex(waveIndex + 1);
        } else {
          // Reset after wave completes with 5-second viewing period
          setTimeout(() => {
            // Wait 5 seconds for viewing before resetting
            setTimeout(() => {
              setIsWaveActive(false);
              setWaveIndex(-1);
              // Fade rainbow glow back in
              setTimeout(() => {
                setRainbowGlowOpacity(1);
              }, 100);
            }, 5000); // 5 seconds viewing time
          }, 1500); // Wait for last photo animation to finish
        }
      }, 25); // Reduced delay for smoother wave

      return () => clearTimeout(timer);
    }
  }, [isWaveActive, waveIndex, TOTAL_SLOTS, photos.length]);

  // Auto-trigger wave animation every 35 seconds with optimized countdown
  useEffect(() => {
    // Only start auto-trigger if there are photos
    if (photos.length === 0) return;

    let countdownValue = 35;

    // Update countdown display every 5 seconds to reduce re-renders
    const countdownInterval = setInterval(() => {
      countdownValue -= 5;
      setNextWaveIn(Math.max(0, countdownValue));
    }, 5000);

    // Trigger wave every 35 seconds
    const waveInterval = setInterval(() => {
      triggerWave();
      countdownValue = 35;
      setNextWaveIn(35);
    }, 35000);

    // Cleanup intervals on unmount or when dependencies change
    return () => {
      clearInterval(countdownInterval);
      clearInterval(waveInterval);
    };
  }, [photos.length, triggerWave]); // Dependencies

  // Collect animated photos to render on top
  const animatedPhotos: React.ReactElement[] = [];

  return (
    <div
      className="mosaic-container"
      style={{
        position: "relative",
        willChange: "auto",
        paddingLeft: "20px",
        paddingRight: "20px",
        paddingTop: "35px",
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="mosaic-svg"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          transform: "translateZ(0)", // Force GPU acceleration
          backfaceVisibility: "hidden",
        }}
      >
        <defs>
          {/* Shadow filter for photos */}
          <filter id="photoShadow">
            <feDropShadow dx="4" dy="4" stdDeviation="6" floodOpacity="0.3" />
          </filter>

          {/* Luminance mask based on the FU@76 SVG */}
          <mask
            id="future76-mask"
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
          >
            {/* Ensure background is fully transparent in the mask */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="black" />
            <image
              href={fu76SvgUrl}
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              preserveAspectRatio="xMidYMid meet"
            />
          </mask>
        </defs>

        {/* Render the FU@76 SVG as a subtle guide */}
        <g opacity="0.08">
          <image
            href={fu76SvgUrl}
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        {/* Grid of tiles masked to the Future 76 shape */}
        <g mask="url(#future76-mask)">
          {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
            const col = index % COLS;
            const row = Math.floor(index / COLS);
            const x = col * tileW;
            const y = row * tileH;
            const photo = photos[index];

            if (!photo) {
              return (
                <g key={`placeholder-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    fill="rgba(167, 139, 250, 0.1)"
                    stroke="rgba(167, 139, 250, 0.3)"
                    strokeWidth={2}
                    strokeDasharray="8,5"
                  />
                  <text
                    x={x + tileW / 2}
                    y={y + tileH / 2}
                    fontSize={tileH * 0.15}
                    fill="rgba(167, 139, 250, 0.35)"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    +
                  </text>
                </g>
              );
            }

            // Check if this tile should animate based on wave progression
            const shouldAnimate = isWaveActive && index <= waveIndex;
            // Calculate delay based on position for smooth left-to-right wave
            const animationDelay = shouldAnimate ? `${index * 0.02}s` : "0s";

            // Add animated version to separate array for rendering on top
            if (shouldAnimate) {
              animatedPhotos.push(
                <g
                  key={`animated-fu76-${index}`}
                  onClick={() => handlePhotoClick(photo)}
                  style={{
                    cursor: "pointer",
                    animation: `photoWave 1.2s ease-out ${animationDelay} forwards`,
                    transformOrigin: `${x + tileW / 2}px ${y + tileH / 2}px`,
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="white"
                  />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={cornerR}
                    fill="none"
                    stroke="white"
                    strokeWidth={6}
                    style={{
                      animation: `photoWaveBorder 1.2s ease-out ${animationDelay} forwards`,
                    }}
                  />
                </g>,
              );
            }

            return (
              <g
                key={`photo-${index}`}
                onClick={() => handlePhotoClick(photo)}
                style={{ cursor: "pointer" }}
              >
                <defs>
                  <clipPath
                    id={`fu76-tile-clip-${index}`}
                    clipPathUnits="userSpaceOnUse"
                  >
                    <rect x={x} y={y} width={tileW} height={tileH} />
                  </clipPath>
                </defs>
                <g
                  filter="url(#photoShadow)"
                  style={{
                    opacity: shouldAnimate ? 0 : 1,
                    transition: "opacity 0.3s ease",
                  }}
                >
                  <rect x={x} y={y} width={tileW} height={tileH} fill="white" />
                  <image
                    href={photoService.getPhotoUrl(photo.file_name)}
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#fu76-tile-clip-${index})`}
                    className="photo-collage-item"
                  />
                </g>
              </g>
            );
          })}
        </g>

        {/* Render animated photos on top of everything */}
        {animatedPhotos}
      </svg>

      {/* Animated rainbow glowing outline with fade in/out */}
      <svg
        className="mosaic-svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          top: "35px",
          left: "20px",
          right: "20px",
          width: "calc(100% - 40px)",
          height: "calc(100% - 35px)",
          pointerEvents: "none",
          zIndex: 3,
          mixBlendMode: "screen",
          opacity: rainbowGlowOpacity,
          transition: "opacity 0.3s ease-in-out",
          transform: "translateZ(0)", // GPU acceleration
          backfaceVisibility: "hidden",
          contain: "layout style", // Optimization hint
        }}
      >
        <defs>
          {/* Rainbow gradient matching the FU76 theme */}
          <linearGradient
            id="fu76-rainbow-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00" />
            <stop offset="10%" stopColor="#00ffaa" />
            <stop offset="20%" stopColor="#00ffff" />
            <stop offset="30%" stopColor="#ffff00" />
            <stop offset="40%" stopColor="#ffaa00" />
            <stop offset="50%" stopColor="#ff0000" />
            <stop offset="60%" stopColor="#ff00aa" />
            <stop offset="70%" stopColor="#ff00ff" />
            <stop offset="80%" stopColor="#aa00ff" />
            <stop offset="90%" stopColor="#0088ff" />
            <stop offset="100%" stopColor="#00ffff" />
          </linearGradient>

          {/* Animated gradient for moving effect */}
          <linearGradient
            id="fu76-animated-rainbow"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#00ff00">
              <animate
                attributeName="stopColor"
                values="#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="25%" stopColor="#ffff00">
              <animate
                attributeName="stopColor"
                values="#ffff00;#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="50%" stopColor="#ff0000">
              <animate
                attributeName="stopColor"
                values="#ff0000;#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="75%" stopColor="#ff00ff">
              <animate
                attributeName="stopColor"
                values="#ff00ff;#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#0088ff">
              <animate
                attributeName="stopColor"
                values="#0088ff;#00ff00;#00ffff;#ffff00;#ff0000;#ff00ff;#0088ff"
                dur="5s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>

          {/* Enhanced glow filter */}
          <filter
            id="fu76-glow-outline"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComponentTransfer in="blur" result="boosted-blur">
              <feFuncA type="linear" slope="2.5" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="boosted-blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <style>
          {`
              @keyframes fu76Travel {
                from { stroke-dashoffset: 0; }
                to { stroke-dashoffset: -600; }
              }
            `}
        </style>

        {/* Render animated glowing FU@76 outline with actual paths */}
        <g>
          {fu76Paths.map((path, i) => (
            <path
              key={`fu76-glow-${i}`}
              d={path}
              fill="none"
              stroke="url(#fu76-animated-rainbow)"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60 540"
              strokeDashoffset="0"
              opacity="0.9"
              filter="url(#fu76-glow-outline)"
              vectorEffect="non-scaling-stroke"
              style={{
                animation: `fu76Travel 5s linear infinite`,
                animationDelay: `${i * 0.12}s`,
                willChange: "stroke-dashoffset, opacity",
              }}
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-600"
                dur="5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.7;1;0.7"
                dur="2s"
                repeatCount="indefinite"
                begin={`${i * 0.12}s`}
              />
            </path>
          ))}
        </g>
      </svg>

      {/* Overlay text when all photos are loaded during wave */}
      {isWaveActive && photos.length >= TOTAL_SLOTS && (
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          style={{
            position: "absolute",
            top: "35px",
            left: "20px",
            right: "20px",
            width: "calc(100% - 40px)",
            height: "calc(100% - 35px)",
            pointerEvents: "none",
          }}
        >
          <defs>
            <linearGradient
              id="fu76TextGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#A78BFA" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <text
            x={VIEW_W / 2}
            y={VIEW_H * 0.45}
            fontSize={VIEW_H * 0.09}
            fill="none"
            stroke="url(#fu76TextGradient)"
            strokeWidth={VIEW_H * 0.003}
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="20"
          >
            FUTURE
          </text>
          <text
            x={VIEW_W / 2}
            y={VIEW_H * 0.62}
            fontSize={VIEW_H * 0.08}
            fill="none"
            stroke="url(#fu76TextGradient)"
            strokeWidth={VIEW_H * 0.003}
            opacity="0.7"
            fontFamily="Arial Black"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="16"
          >
            76
          </text>
        </svg>
      )}

      {/* Info message */}
      {photos.length < TOTAL_SLOTS && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 20px",
            background: "rgba(0,0,0,0.6)",
            borderRadius: "20px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{ color: "#A78BFA", fontSize: "18px", fontWeight: "600" }}
          >
            {photos.length} / {TOTAL_SLOTS} photos
          </div>
          <div
            style={{
              color: "rgba(167, 139, 250, 0.8)",
              fontSize: "14px",
              marginTop: "4px",
            }}
          >
            Upload {TOTAL_SLOTS - photos.length} more photo
            {TOTAL_SLOTS - photos.length !== 1 ? "s" : ""} to complete the
            mosaic
          </div>
        </div>
      )}

      {/* Wave countdown timer */}
      {photos.length > 0 && !isWaveActive && !isFullscreen && (
        <div
          style={{
            position: "absolute",
            bottom: "80px",
            right: "20px",
            padding: "8px 16px",
            background: "rgba(167, 139, 250, 0.1)",
            border: "1px solid rgba(167, 139, 250, 0.3)",
            borderRadius: "20px",
            color: "#A78BFA",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          Next wave in {nextWaveIn}s
        </div>
      )}
    </div>
  );
};

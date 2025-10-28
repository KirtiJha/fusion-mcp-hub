"use client";

import { motion, easeOut, easeInOut } from "framer-motion";

interface CliLogoProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

export function CliLogo({
  size = "md",
  animated = true,
  className = "",
}: CliLogoProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  const logoVariants = {
    initial: {
      scale: 0.8,
      opacity: 0,
      rotate: -10,
    },
    animate: {
      scale: 1,
      opacity: 1,
      rotate: 0,
      transition: {
        duration: 0.8,
        ease: easeOut,
      },
    },
    hover: {
      scale: 1.05,
      rotate: [0, -2, 2, 0],
      transition: {
        duration: 0.3,
        ease: easeInOut,
      },
    },
  };

  const terminalVariants = {
    initial: { pathLength: 0, opacity: 0 },
    animate: {
      pathLength: 1,
      opacity: 1,
      transition: {
        delay: 0.3,
        duration: 0.8,
        ease: easeInOut,
      },
    },
  };

  const cursorVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: [0, 1, 1, 0],
      transition: {
        delay: 1.1,
        duration: 1.5,
        repeat: Infinity,
        repeatDelay: 0.5,
      },
    },
  };

  const CliLogoSVG = () => (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClasses[size]} ${className}`}
      fill="none"
    >
      {/* Background circle with gradient */}
      <defs>
        <linearGradient id="cliBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id="terminalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id="commandGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        
        {/* Glow effect */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Main background circle */}
      <motion.circle
        cx="50"
        cy="50"
        r="48"
        fill="url(#cliBgGradient)"
        className="drop-shadow-xl"
        {...(animated
          ? {
              variants: logoVariants,
              initial: "initial",
              animate: "animate",
              whileHover: "hover",
            }
          : {})}
      />

      {/* Terminal window frame */}
      <motion.rect
        x="20"
        y="30"
        width="60"
        height="45"
        rx="4"
        fill="#1F2937"
        stroke="url(#terminalGradient)"
        strokeWidth="2"
        filter="url(#glow)"
        {...(animated
          ? {
              variants: terminalVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />

      {/* Terminal header dots */}
      <motion.g
        {...(animated
          ? {
              initial: { opacity: 0, scale: 0 },
              animate: { 
                opacity: 1, 
                scale: 1,
                transition: { delay: 0.5, duration: 0.4 }
              },
            }
          : {})}
      >
        <circle cx="27" cy="37" r="2" fill="#EF4444" />
        <circle cx="34" cy="37" r="2" fill="#F59E0B" />
        <circle cx="41" cy="37" r="2" fill="#10B981" />
      </motion.g>

      {/* Command prompt symbol (>) */}
      <motion.path
        d="M 28 48 L 35 52 L 28 56"
        stroke="url(#commandGradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#glow)"
        {...(animated
          ? {
              initial: { pathLength: 0, opacity: 0 },
              animate: { 
                pathLength: 1, 
                opacity: 1,
                transition: { delay: 0.8, duration: 0.5 }
              },
            }
          : {})}
      />

      {/* Command text lines */}
      <motion.g
        {...(animated
          ? {
              initial: { opacity: 0, x: -10 },
              animate: { 
                opacity: 1, 
                x: 0,
                transition: { delay: 1.0, duration: 0.5 }
              },
            }
          : {})}
      >
        <rect x="40" y="50" width="28" height="2" fill="#60A5FA" rx="1" />
        <rect x="40" y="60" width="20" height="2" fill="#60A5FA" opacity="0.7" rx="1" />
        <rect x="40" y="65" width="24" height="2" fill="#60A5FA" opacity="0.5" rx="1" />
      </motion.g>

      {/* Blinking cursor */}
      <motion.rect
        x="65"
        y="60"
        width="2"
        height="6"
        fill="#34D399"
        rx="1"
        {...(animated
          ? {
              variants: cursorVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />

      {/* Fusion MCP integration symbol - small network nodes */}
      <motion.g
        opacity="0.6"
        {...(animated
          ? {
              initial: { opacity: 0, scale: 0 },
              animate: { 
                opacity: 0.6, 
                scale: 1,
                transition: { delay: 1.3, duration: 0.4 }
              },
            }
          : {})}
      >
        <circle cx="70" cy="45" r="1.5" fill="#A78BFA" />
        <circle cx="75" cy="48" r="1.5" fill="#A78BFA" />
        <circle cx="73" cy="53" r="1.5" fill="#A78BFA" />
        <line x1="70" y1="45" x2="75" y2="48" stroke="#A78BFA" strokeWidth="0.8" />
        <line x1="75" y1="48" x2="73" y2="53" stroke="#A78BFA" strokeWidth="0.8" />
      </motion.g>
    </svg>
  );

  return animated ? (
    <motion.div
      initial="initial"
      animate="animate"
      whileHover="hover"
      className="inline-block"
    >
      <CliLogoSVG />
    </motion.div>
  ) : (
    <CliLogoSVG />
  );
}

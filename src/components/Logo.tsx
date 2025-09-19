"use client";

import { motion, easeOut, easeInOut } from "framer-motion";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

export function Logo({
  size = "md",
  animated = true,
  className = "",
}: LogoProps) {
  // Generate unique IDs to avoid conflicts
  const uniqueId = Math.random().toString(36).substr(2, 9);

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

  const nodeVariants = {
    initial: { scale: 0 },
    animate: {
      scale: 1,
      transition: {
        delay: 0.3,
        duration: 0.5,
        ease: easeOut,
      },
    },
  };

  const connectionVariants = {
    initial: { pathLength: 0, opacity: 0 },
    animate: {
      pathLength: 1,
      opacity: 1,
      transition: {
        delay: 0.5,
        duration: 0.8,
        ease: easeInOut,
      },
    },
  };

  const LogoSVG = () => (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClasses[size]} ${className}`}
      fill="none"
    >
      {/* Background circle with gradient */}
      <defs>
        <linearGradient
          id={`bgGradient-${uniqueId}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient
          id={`nodeGradient-${uniqueId}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient
          id={`centerGradient-${uniqueId}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>

      {/* Main background */}
      <motion.circle
        cx="50"
        cy="50"
        r="48"
        fill={`url(#bgGradient-${uniqueId})`}
        className="drop-shadow-lg"
        {...(animated
          ? {
              variants: logoVariants,
              initial: "initial",
              animate: "animate",
              whileHover: "hover",
            }
          : {})}
      />

      {/* Connection lines forming a network */}
      <motion.g stroke="#FFFFFF" strokeWidth="2" opacity="0.8">
        <motion.path
          d="M 25 25 Q 50 35 75 25"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.path
          d="M 25 75 Q 50 65 75 75"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.path
          d="M 25 25 Q 35 50 25 75"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.path
          d="M 75 25 Q 65 50 75 75"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.line
          x1="25"
          y1="25"
          x2="50"
          y2="50"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.line
          x1="75"
          y1="25"
          x2="50"
          y2="50"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.line
          x1="25"
          y1="75"
          x2="50"
          y2="50"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
        <motion.line
          x1="75"
          y1="75"
          x2="50"
          y2="50"
          {...(animated
            ? {
                variants: connectionVariants,
                initial: "initial",
                animate: "animate",
              }
            : {})}
        />
      </motion.g>

      {/* Network nodes */}
      <motion.circle
        cx="25"
        cy="25"
        r="6"
        fill={`url(#nodeGradient-${uniqueId})`}
        className="drop-shadow-md"
        {...(animated
          ? {
              variants: nodeVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />
      <motion.circle
        cx="75"
        cy="25"
        r="6"
        fill={`url(#nodeGradient-${uniqueId})`}
        className="drop-shadow-md"
        {...(animated
          ? {
              variants: nodeVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />
      <motion.circle
        cx="25"
        cy="75"
        r="6"
        fill={`url(#nodeGradient-${uniqueId})`}
        className="drop-shadow-md"
        {...(animated
          ? {
              variants: nodeVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />
      <motion.circle
        cx="75"
        cy="75"
        r="6"
        fill={`url(#nodeGradient-${uniqueId})`}
        className="drop-shadow-md"
        {...(animated
          ? {
              variants: nodeVariants,
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />

      {/* Central hub - the main MCP node */}
      <motion.circle
        cx="50"
        cy="50"
        r="12"
        fill={`url(#centerGradient-${uniqueId})`}
        className="drop-shadow-lg"
        {...(animated
          ? {
              variants: {
                initial: { scale: 0, rotate: 0 },
                animate: {
                  scale: 1,
                  rotate: 360,
                  transition: {
                    delay: 0.8,
                    duration: 1,
                    ease: easeOut,
                  },
                },
              },
              initial: "initial",
              animate: "animate",
            }
          : {})}
      />

      {/* MCP text in center */}
      <motion.text
        x="50"
        y="55"
        textAnchor="middle"
        fill="white"
        fontSize="10"
        fontWeight="bold"
        {...(animated
          ? {
              variants: {
                initial: { opacity: 0 },
                animate: {
                  opacity: 1,
                  transition: {
                    delay: 1.2,
                    duration: 0.5,
                  },
                },
              },
              initial: "initial",
              animate: "animate",
            }
          : {})}
      >
        MCP
      </motion.text>
    </svg>
  );

  return <LogoSVG />;
}

// Simple version for favicon or small uses
export function LogoSimple({
  size = "md",
  className = "",
}: Omit<LogoProps, "animated">) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClasses[size]} ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id="simpleBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>

      <circle cx="50" cy="50" r="48" fill="url(#simpleBg)" />
      <circle cx="25" cy="25" r="4" fill="white" opacity="0.9" />
      <circle cx="75" cy="25" r="4" fill="white" opacity="0.9" />
      <circle cx="25" cy="75" r="4" fill="white" opacity="0.9" />
      <circle cx="75" cy="75" r="4" fill="white" opacity="0.9" />
      <circle cx="50" cy="50" r="10" fill="white" opacity="0.95" />
      <text
        x="50"
        y="55"
        textAnchor="middle"
        fill="#2563EB"
        fontSize="10"
        fontWeight="bold"
      >
        MCP
      </text>
    </svg>
  );
}

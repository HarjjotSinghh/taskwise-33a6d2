"use client";

import { motion } from "framer-motion";

/**
 * The signature checkmark. Renders an oversized ink-black check that animates
 * in with a calm spring on mount. Used as a "completed" hero moment on the
 * dashboard whenever a task is checked off.
 */
export function SignatureCheck({
  size = 96,
  animate = true}: {
  size?: number;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className="text-foreground"
    >
      <motion.path
        d="M18 53 L41 76 L84 26"
        fill="none"
        stroke="currentColor"
        strokeWidth={6.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.34, 1.4, 0.5, 1], delay: 0.1 }}
      />
    </svg>
  );
}

/** Same path, but inline at the start of a heading. */
export function InlineCheck({ size = 18 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="text-foreground"
    >
      <motion.path
        d="M5 12.5l4.2 4.2L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.4, 0.5, 1] }}
      />
    </svg>
  );
}
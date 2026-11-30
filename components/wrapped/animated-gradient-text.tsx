"use client";

import { motion } from "framer-motion";
import { shimmer } from "@/components/wrapped/shimmer";
import { WRAPPED_COLORS } from "@/components/wrapped/wrapped-colors";
import { cn } from "@/lib/utils";

interface AnimatedGradientTextProps {
  children: React.ReactNode;
  className?: string;
}

export function AnimatedGradientText({
  children,
  className,
}: AnimatedGradientTextProps) {
  return (
    <motion.span
      className={cn("inline-block bg-clip-text text-transparent", className)}
      {...shimmer(WRAPPED_COLORS)}
    >
      {children}
    </motion.span>
  );
}

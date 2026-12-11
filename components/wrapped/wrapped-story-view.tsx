"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import type { WrappedItem } from "@/lib/wrapped-data";
import { itemIcon } from "./item-icon";
import { storyTheme } from "./item-theme";

const DURATION_PER_SLIDE = 5000; // 5 seconds

interface WrappedStoryViewProps {
  data: WrappedItem[];
  onClose: () => void;
  startIndex?: number;
}

export function WrappedStoryView({
  data,
  onClose,
  startIndex = 0,
}: WrappedStoryViewProps) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isPaused, setIsPaused] = useState(false);

  const handleNext = useCallback(() => {
    if (currentIndex < data.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  }, [currentIndex, data.length, onClose]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  // Auto-advance
  useEffect(() => {
    if (isPaused) {
      return;
    }
    const timer = setTimeout(handleNext, DURATION_PER_SLIDE);
    return () => clearTimeout(timer);
  }, [currentIndex, isPaused, handleNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "ArrowRight") {
        handleNext();
      }
      if (e.key === "ArrowLeft") {
        handlePrev();
      }
      if (e.key === " ") {
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  const currentItem = data[currentIndex];

  const Icon = itemIcon(currentItem);
  const theme = storyTheme(currentItem.color);
  const hasImage = !!currentItem.backgroundImage;

  // Holding either half of the story pauses it
  const holdToPause = {
    onMouseDown: () => setIsPaused(true),
    onMouseUp: () => setIsPaused(false),
    onTouchEnd: () => setIsPaused(false),
    onTouchStart: () => setIsPaused(true),
  };

  // Drawn on <body>, not inside the page: the page is its own layer, so from
  // in there the avatar, the header buttons and the phone nav all showed on top.
  return createPortal(
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
    >
      <div className="relative h-full w-full bg-black md:max-h-[90vh] md:max-w-xl md:overflow-hidden md:rounded-3xl">
        {/* Background Image / Color */}
        <div
          className={cn(
            "absolute inset-0 transition-colors duration-700",
            theme.bg
          )}
        >
          {currentItem.backgroundImage ? (
            <>
              <motion.img
                alt="Background"
                animate={{ scale: 1, opacity: 1 }}
                className="h-full w-full object-cover opacity-60"
                initial={{ scale: 1.1, opacity: 0 }}
                key={currentItem.backgroundImage}
                src={currentItem.backgroundImage}
                style={{
                  objectPosition: currentItem.backgroundPosition || "center",
                }}
                transition={{ duration: 0.7 }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-black/60" />
          )}
        </div>

        {/* Progress Bars */}
        <div className="absolute top-0 right-0 left-0 z-20 flex gap-1 p-3 pt-6 md:pt-4">
          {data.map((_, index) => (
            <div
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
              key={index}
            >
              {index === currentIndex ? (
                <motion.div
                  animate={{ width: "100%" }}
                  className="h-full bg-white"
                  initial={{ width: "0%" }}
                  key="active"
                  transition={{
                    duration: DURATION_PER_SLIDE / 1000,
                    ease: "linear",
                  }}
                />
              ) : (
                <div
                  className={cn(
                    "h-full bg-white",
                    index < currentIndex ? "w-full" : "w-0"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-10 right-0 left-0 z-20 flex items-center justify-between px-4 pt-4 md:pt-0">
          <div className="flex items-center gap-2">
            <div
              className={cn("rounded-full bg-white/10 p-1 backdrop-blur-md")}
            >
              <Icon className="h-6 w-6 p-1 text-white" />
            </div>
            <span
              className={cn(
                "font-semibold text-sm text-white tracking-wider opacity-90",
                hasImage && "drop-shadow-md"
              )}
            >
              {currentItem.category.charAt(0).toUpperCase() +
                currentItem.category.slice(1)}
            </span>
          </div>
          <button
            className="rounded-full bg-black/20 p-2 text-white backdrop-blur-md hover:bg-black/40"
            onClick={onClose}
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-8 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex flex-col items-center space-y-6"
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              key={currentIndex}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                animate={{ scale: 1, opacity: 1 }}
                initial={{ scale: 0, opacity: 0 }}
                transition={{ delay: 0.1, type: "spring" }}
              >
                <Icon
                  className={cn(
                    "h-12 w-12 text-white",
                    hasImage && "drop-shadow-xl"
                  )}
                />
              </motion.div>

              {currentItem.stat && (
                <motion.div
                  animate={{ scale: 1, opacity: 1 }}
                  className={cn(
                    "font-bold text-7xl text-white tracking-tighter",
                    hasImage ? "drop-shadow-2xl" : "drop-shadow-xl",
                    // If it's a very long stat, shrink it slightly
                    currentItem.stat.length > 5 && "text-5xl"
                  )}
                  initial={{ scale: 0.5, opacity: 0 }}
                  transition={{ delay: 0.2, type: "spring" }}
                >
                  {currentItem.stat}
                </motion.div>
              )}

              <h2
                className={cn(
                  "font-bold text-3xl text-white leading-tight",
                  hasImage ? "drop-shadow-xl" : "drop-shadow-md",
                  !currentItem.stat && "text-4xl"
                )}
              >
                {currentItem.title}
              </h2>

              {currentItem.description && (
                <p
                  className={cn(
                    "text-white/90 text-xl",
                    hasImage ? "drop-shadow-lg" : "drop-shadow-md"
                  )}
                >
                  {currentItem.description}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Overlay */}
        <div className="absolute inset-0 z-10 flex">
          <div className="h-full w-1/3" onClick={handlePrev} {...holdToPause} />
          <div className="h-full w-2/3" onClick={handleNext} {...holdToPause} />
        </div>

        {/* Bottom Footer / Branding */}
        <div className="absolute right-0 bottom-8 left-0 z-20 flex justify-center">
          <span className="font-mono text-white/40 text-xs uppercase tracking-widest">
            2025 Wrapped · Jia Wei Ng
          </span>
        </div>
      </div>
    </motion.div>,
    document.body
  );
}


import { motion, useReducedMotion } from "motion/react";

const frames = Array.from({ length: 12 });

export default function FilmStripLogo() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex h-16 w-[230px] shrink-0 items-center overflow-hidden">

      {/* Vintage film strip behind existing logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-0 h-full w-11 overflow-hidden rounded-md opacity-45"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
        }}
      >
        <motion.div
          className="absolute left-0 top-0 flex w-full flex-col"
          animate={reduceMotion ? undefined : { y: ["-50%", "0%"] }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {frames.map((_, index) => (
            <div
              key={index}
              className="relative h-6 w-full shrink-0 border-y border-violet-400/60 bg-violet-600/20"
            >
              {/* Film perforations */}
              <span className="absolute left-1 top-1 h-2 w-1 rounded-sm bg-violet-300" />
              <span className="absolute right-1 top-1 h-2 w-1 rounded-sm bg-violet-300" />

              {/* Film frame */}
              <span className="absolute inset-y-1 left-3 right-3 rounded-sm border border-violet-400/50 bg-violet-400/10" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Original SriVora PNG logo remains unchanged */}
      <motion.img
        src="/images/srivora-logo.png"
        alt="SriVora Logo"
        className="relative z-10 h-14 w-auto max-w-[220px] object-contain sm:h-16"
        whileHover={
          reduceMotion
            ? undefined
            : {
                scale: 1.04,
                filter: "brightness(1.15)",
              }
        }
        transition={{ duration: 0.3 }}
      />
    </div>
  );
}

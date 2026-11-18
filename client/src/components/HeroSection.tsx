
import { motion } from "motion/react";
import { ArrowRight, Download, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative isolate flex min-h-[85vh] items-center overflow-hidden bg-zinc-950 px-6 py-24">

      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.22),transparent_55%)]" />

      {/* Floating glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-violet-600/20 blur-[110px]"
        animate={{
          x: [0, -35, 0],
          y: [0, 25, 0],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-fuchsia-600/10 blur-[100px]"
        animate={{ x: [0, 30, 0] }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-2">

        {/* Left Side */}
        <div className="text-center lg:text-left">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300"
          >
            <Sparkles size={16} />
            Free Creative Resources
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl xl:text-7xl"
          >
            Create Beyond
            <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-purple-500 bg-clip-text text-transparent">
              Boundaries.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-zinc-400 lg:mx-0"
          >
            Discover free Premiere Pro templates, social media
            designs, CV templates and creative assets.
            Preview, download and create something amazing.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-9 flex flex-wrap justify-center gap-4 lg:justify-start"
          >
            <motion.a
              href="#templates"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold text-white shadow-lg shadow-violet-900/30 transition-colors hover:bg-violet-500"
            >
              <Download size={19} />
              Explore Templates
              <ArrowRight size={18} />
            </motion.a>

            <motion.a
              href="#templates"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-7 py-4 font-semibold text-zinc-200 transition-colors hover:border-violet-500/60"
            >
              Browse Collection
            </motion.a>
          </motion.div>
        </div>

        {/* Right Side - Hero Image */}
        <motion.div
          initial={{ opacity: 0, x: 50, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative mx-auto w-full max-w-xl"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-zinc-900 p-3 shadow-2xl shadow-violet-900/30"
          >
                      <img
            src="/images/hero-creative.png"
            alt="SriVora Creative Templates"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />

            <div className="pointer-events-none absolute inset-3 rounded-2xl bg-gradient-to-t from-violet-950/50 via-transparent to-transparent" />
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}

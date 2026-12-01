import { motion, useReducedMotion } from "motion/react";

export default function CreativeBackground() {
  const reduced = useReducedMotion();
  return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-20 bottom-0 hidden overflow-hidden 2xl:block">
    {[-1,1].map(side => <div key={side} className={`absolute top-0 bottom-0 overflow-hidden ${side < 0 ? "left-0" : "right-0"}`} style={{width:"max(0px, calc((100% - 1280px) / 2))"}}>
      <motion.div className="absolute top-24 left-1/2 h-96 w-48 -translate-x-1/2 rounded-full bg-violet-700/20 blur-3xl" animate={reduced ? undefined : {y:[0,80,0],opacity:[0.4,0.8,0.4]}} transition={{duration:12,repeat:Infinity}}/>
      <div className="absolute top-16 left-1/2 h-[520px] w-16 -translate-x-1/2 overflow-hidden rounded-xl border border-violet-400/15 bg-violet-950/20" style={{rotate:`${side*9}deg`,maskImage:"linear-gradient(transparent,black 15%,black 85%,transparent)"}}>
        <motion.div animate={reduced ? undefined : {y:side < 0 ? ["-50%","0%"] : ["0%","-50%"]}} transition={{duration:18,repeat:Infinity,ease:"linear"}}>
          {Array.from({length:24},(_,i)=><div key={i} className="relative h-14 border-b border-violet-400/20 px-3 py-2"><div className="h-full rounded border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-fuchsia-500/5"/><span className="absolute left-1 top-4 h-2 w-1 rounded-sm bg-violet-300/40"/><span className="absolute right-1 top-4 h-2 w-1 rounded-sm bg-violet-300/40"/></div>)}
        </motion.div>
      </div>
      {Array.from({length:8},(_,i)=><motion.span key={i} className="absolute h-1 w-1 rounded-full bg-violet-300/60" style={{top:70+i*83,left:`${15+(i*23)%70}%`}} animate={reduced ? undefined : {y:[0,-18,0],opacity:[0.2,0.8,0.2]}} transition={{duration:4+i%3,repeat:Infinity,delay:i*.4}}/>)}
    </div>)}
  </div>;
}

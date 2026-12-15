import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Geo } from '../ui';

/** Fixed, parallax geometric backdrop: grid, glows and drifting shapes. */
export const GeoBackground: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '-40%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      <div className="geo-grid absolute inset-0 opacity-60" />
      <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-accent/20 blur-[120px]" />
      <div className="absolute -bottom-48 -right-32 h-[32rem] w-[32rem] rounded-full bg-accent2/15 blur-[120px]" />
      <motion.div style={{ y: y1 }} className="absolute inset-0">
        <Geo kind="hex" className="left-[6%] top-[22%] h-24 w-24 animate-float" />
        <Geo kind="ring" className="right-[8%] top-[40%] h-40 w-40 animate-float-slow" />
        <Geo kind="diamond" className="left-[44%] top-[70%] h-14 w-14 animate-float" />
        <Geo kind="plus" className="right-[24%] top-[12%] h-6 w-6" />
      </motion.div>
      <motion.div style={{ y: y2 }} className="absolute inset-0">
        <Geo kind="tri" className="right-[12%] top-[8%] h-28 w-28 animate-float-slow" />
        <Geo kind="square" className="left-[10%] top-[62%] h-20 w-20 animate-float" />
        <Geo kind="plus" className="left-[30%] top-[40%] h-5 w-5" />
      </motion.div>
    </div>
  );
};

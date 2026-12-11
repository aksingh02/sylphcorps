"use client";

import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/site";

const text = `© ${site.name}. All rights reserved.`;

/** Copyright line whose characters ripple in when the footer appears. */
export default function Copyright() {
  const reduce = useReducedMotion();
  return (
    <motion.p
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      variants={{ show: { transition: { staggerChildren: 0.012 } } }}
    >
      {text.split("").map((c, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block whitespace-pre"
          variants={
            reduce
              ? undefined
              : { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }
          }
        >
          {c}
        </motion.span>
      ))}
    </motion.p>
  );
}

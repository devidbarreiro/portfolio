"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

interface MarqueeProps {
  children: ReactNode
  speed?: number
  direction?: "left" | "right"
  className?: string
  pauseOnHover?: boolean
}

export function Marquee({ 
  children, 
  speed = 30, 
  direction = "left", 
  className = "",
  pauseOnHover = true 
}: MarqueeProps) {
  const baseVelocity = direction === "left" ? -speed : speed

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div
        className="flex gap-8"
        animate={{
          x: direction === "left" ? [0, -1000] : [-1000, 0],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 20,
            ease: "linear",
          },
        }}
        whileHover={pauseOnHover ? { animationPlayState: "paused" } : undefined}
      >
        {/* Repetir contenido para efecto infinito */}
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex gap-8 shrink-0">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

// Componente de texto marquee específico
interface TextMarqueeProps {
  text: string
  className?: string
  separator?: string
}

export function TextMarquee({ text, className = "", separator = " — " }: TextMarqueeProps) {
  const items = text.split(separator).filter(Boolean)

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 25,
            ease: "linear",
          },
        }}
      >
        {[...Array(2)].map((_, setIndex) => (
          <div key={setIndex} className="flex">
            {items.map((item, i) => (
              <span key={`${setIndex}-${i}`} className="flex items-center">
                <span className="px-4">{item}</span>
                <span className="text-accent">✦</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

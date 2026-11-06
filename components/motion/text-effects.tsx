"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"

// Efecto de texto que se revela letra por letra
interface SplitTextProps {
  children: string
  className?: string
  delay?: number
  staggerDelay?: number
}

export function SplitText({ children, className = "", delay = 0, staggerDelay = 0.03 }: SplitTextProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  const words = children.split(" ")

  return (
    <motion.span
      ref={ref}
      className={`inline-block ${className}`}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block mr-[0.25em]">
          {word.split("").map((char, charIndex) => (
            <motion.span
              key={charIndex}
              className="inline-block"
              variants={{
                hidden: { 
                  opacity: 0, 
                  y: 50,
                  rotateX: -90,
                },
                visible: { 
                  opacity: 1, 
                  y: 0,
                  rotateX: 0,
                  transition: {
                    delay: delay + (wordIndex * word.length + charIndex) * staggerDelay,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }
                }
              }}
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.span>
  )
}

// Efecto de texto con máscara que revela de izquierda a derecha
interface MaskTextProps {
  children: string
  className?: string
  delay?: number
}

export function MaskText({ children, className = "", delay = 0 }: MaskTextProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.span
        className="inline-block"
        initial={{ y: "100%" }}
        animate={isInView ? { y: 0 } : { y: "100%" }}
        transition={{ delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </div>
  )
}

// Efecto de palabras que aparecen una por una
interface WordByWordProps {
  children: string
  className?: string
  delay?: number
  wordDelay?: number
}

export function WordByWord({ children, className = "", delay = 0, wordDelay = 0.1 }: WordByWordProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })
  const words = children.split(" ")

  return (
    <motion.p
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "100%", opacity: 0 },
              visible: {
                y: 0,
                opacity: 1,
                transition: {
                  delay: delay + i * wordDelay,
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }
              }
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.p>
  )
}

// Efecto de contador animado
interface AnimatedCounterProps {
  value: number
  className?: string
  duration?: number
  prefix?: string
  suffix?: string
}

export function AnimatedCounter({ value, className = "", duration = 2, prefix = "", suffix = "" }: AnimatedCounterProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
    >
      {prefix}
      <motion.span
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      >
        {isInView && (
          <CountUp from={0} to={value} duration={duration} />
        )}
      </motion.span>
      {suffix}
    </motion.span>
  )
}

// Componente auxiliar para el contador
function CountUp({ from, to, duration }: { from: number; to: number; duration: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  return (
    <motion.span
      ref={ref}
      initial={{ count: from }}
      animate={{ count: to }}
      transition={{ duration, ease: "easeOut" }}
      onUpdate={(latest) => {
        if (ref.current) {
          ref.current.textContent = Math.round(latest.count as number).toString()
        }
      }}
    />
  )
}

// Efecto de texto con gradiente animado
interface GradientTextProps {
  children: string
  className?: string
  colors?: string[]
}

export function GradientText({ 
  children, 
  className = "", 
  colors = ["#00d4ff", "#7c3aed", "#00d4ff"] 
}: GradientTextProps) {
  return (
    <motion.span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${colors.join(", ")})`,
        backgroundSize: "200% auto",
      }}
      animate={{
        backgroundPosition: ["0% center", "200% center"],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      {children}
    </motion.span>
  )
}

// Efecto de texto con scramble/glitch
interface ScrambleTextProps {
  children: string
  className?: string
}

export function ScrambleText({ children, className = "" }: ScrambleTextProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  const chars = "!@#$%^&*(){}[]<>?/\\|~`01"

  return (
    <motion.span
      ref={ref}
      className={`inline-block font-mono ${className}`}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {children.split("").map((char, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                delay: i * 0.05,
                duration: 0,
              }
            }
          }}
        >
          {char === " " ? "\u00A0" : (
            <motion.span
              initial={{ content: chars[Math.floor(Math.random() * chars.length)] }}
              animate={{ content: char }}
              transition={{ delay: i * 0.05 + 0.3, duration: 0 }}
            >
              {isInView ? char : chars[Math.floor(Math.random() * chars.length)]}
            </motion.span>
          )}
        </motion.span>
      ))}
    </motion.span>
  )
}

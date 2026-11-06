"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, useRef } from "react"
import { 
  motion, 
  useScroll, 
  useTransform, 
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion"
import { 
  Reveal, 
  Stagger, 
  StaggerItem, 
  Magnetic,
  AnimatedLine,
  slideInLeft,
} from "@/components/motion"
import { TextMarquee } from "@/components/motion/marquee"
import { MaskText, WordByWord, GradientText } from "@/components/motion/text-effects"

// Variantes de animación personalizadas
const letterAnimation = {
  hidden: { opacity: 0, y: 50, rotateX: -90 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      delay: i * 0.04,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  })
}

const navItemVariants = {
  hidden: { opacity: 0, x: 50, filter: "blur(10px)" },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: {
      delay: 0.8 + i * 0.1,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  })
}

const cardHover = {
  rest: { scale: 1, y: 0, rotateX: 0, rotateY: 0 },
  hover: { 
    scale: 1.03, 
    y: -12,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
  }
}

export default function Home() {
  const [hackText, setHackText] = useState("David Barreiro")
  const [isHacking, setIsHacking] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  })
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  const containerRef = useRef(null)
  const heroRef = useRef(null)
  const { scrollY } = useScroll()
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })

  // Mouse parallax para el hero
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springConfig = { damping: 25, stiffness: 150 }
  const mouseXSpring = useSpring(mouseX, springConfig)
  const mouseYSpring = useSpring(mouseY, springConfig)

  // Transforms para efectos parallax mejorados
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 0.6])
  const heroImageRotate = useTransform(scrollYProgress, [0, 1], [0, -5])
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0])
  const heroContentY = useTransform(scrollYProgress, [0, 0.4], [0, -100])
  const heroContentScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.9])
  const aboutOpacity = useTransform(scrollYProgress, [0.35, 0.65], [0, 1])
  const aboutY = useTransform(scrollYProgress, [0.35, 0.65], [80, 0])
  const aboutScale = useTransform(scrollYProgress, [0.35, 0.65], [0.95, 1])

  // Background parallax layers
  const bgY1 = useTransform(scrollY, [0, 1000], [0, -150])
  const bgY2 = useTransform(scrollY, [0, 1000], [0, -80])

  useEffect(() => {
    const timer = setTimeout(() => startHackEffect(), 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e
      const { innerWidth, innerHeight } = window
      mouseX.set((clientX - innerWidth / 2) / 50)
      mouseY.set((clientY - innerHeight / 2) / 50)
      setMousePosition({ x: clientX, y: clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [mouseX, mouseY])

  const startHackEffect = () => {
    if (isHacking) return
    setIsHacking(true)

    const originalText = "David Barreiro"
    const chars = "01!@#$%^&*(){}[]<>?/\\|~`ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    let iterations = 0

    const interval = setInterval(() => {
      setHackText(
        originalText
          .split("")
          .map((char, index) => {
            if (char === " ") return " "
            if (index < iterations) {
              return originalText[index]
            }
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join(""),
      )

      iterations += 0.2

      if (iterations >= originalText.length) {
        clearInterval(interval)
        setHackText(originalText)
        setIsHacking(false)
      }
    }, 50)
  }

  const resetText = () => {
    if (!isHacking) {
      setHackText("David Barreiro")
    }
  }

  const navOpacity = useTransform(scrollY, [0, 100], [1, 0.4])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus("idle")

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setSubmitStatus("success")
        setFormData({ name: "", email: "", message: "" })
        setTimeout(() => setSubmitStatus("idle"), 5000)
      } else {
        console.error("Error submitting form:", data)
        setSubmitStatus("error")
        setTimeout(() => setSubmitStatus("idle"), 5000)
      }
    } catch (error) {
      console.error("Network error:", error)
      setSubmitStatus("error")
      setTimeout(() => setSubmitStatus("idle"), 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault()
    const element = document.querySelector(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const navLinks = ["Inicio", "Sobre Mí", "Proyectos", "Habilidades", "Contacto"]
  const navHrefs = ["#home", "#me", "#portfolio", "#services", "#contact"]

  return (
    <main ref={containerRef} className="min-h-screen bg-background overflow-x-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-accent/5 blur-[120px]"
          style={{ y: bgY1 }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-secondary/5 blur-[100px]"
          style={{ y: bgY2 }}
        />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]" />
      </div>

      {/* Scroll to top button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.1, rotate: -10 }}
            whileTap={{ scale: 0.9 }}
            className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[9999] bg-primary text-primary-foreground p-3 md:p-4 rounded-full shadow-lg hover:shadow-accent/25"
            aria-label="Volver arriba"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 md:w-6 md:h-6"
            >
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div id="home" ref={heroRef} className="relative" style={{ height: "160vh" }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="grid lg:grid-cols-2 h-full">
            {/* Hero Image */}
            <motion.div 
              className="flex items-center justify-center p-6 md:p-8 lg:p-16 relative"
              style={{ 
                scale: heroImageScale,
                rotate: heroImageRotate,
                x: mouseXSpring,
                y: mouseYSpring,
              }}
            >
              <motion.div
                className="relative w-full max-w-lg aspect-[3/4] px-4"
                initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.4 }}
                >
                  <Image
                    src="/images/profile-edited.jpeg"
                    alt="David Barreiro"
                    fill
                    className="object-cover transition-all duration-1000 hover:grayscale hover:scale-110"
                    priority
                  />
                  {/* Overlay gradient */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500"
                  />
                </motion.div>
                
                {/* Decorative frame */}
                <motion.div
                  className="absolute -bottom-4 -right-4 w-full h-full border-2 border-accent rounded-2xl -z-10"
                  initial={{ opacity: 0, x: -30, y: -30 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                />
                <motion.div
                  className="absolute -top-4 -left-4 w-full h-full border border-secondary/30 rounded-2xl -z-10"
                  initial={{ opacity: 0, x: 30, y: 30 }}
                  animate={{ opacity: 0.5, x: 0, y: 0 }}
                  transition={{ delay: 1, duration: 0.8 }}
                />

                {/* Floating badge */}
                <motion.div
                  className="absolute -right-2 top-8 bg-accent text-accent-foreground px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                  initial={{ opacity: 0, x: 20, rotate: 10 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  transition={{ delay: 1.2, duration: 0.6 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  Open to work
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Hero Content */}
            <div className="flex flex-col justify-between p-6 md:p-8 lg:p-16 relative">
              {/* Navigation */}
              <motion.nav
                className="fixed top-4 md:top-8 right-4 md:right-8 lg:right-16 flex flex-col items-end gap-1 md:gap-4 z-[9999] pointer-events-auto"
                style={{ opacity: navOpacity }}
              >
                {navLinks.map((link, i) => (
                  <Magnetic key={link}>
                    <motion.div
                      custom={i}
                      initial="hidden"
                      animate="visible"
                      variants={navItemVariants}
                    >
                      <Link
                        href={navHrefs[i]}
                        onClick={(e) => handleNavClick(e, navHrefs[i])}
                        className="text-lg md:text-2xl font-bold text-foreground hover:text-accent transition-colors relative group/link pointer-events-auto"
                        data-cursor-text="→"
                      >
                        <span className="relative z-10">{link}</span>
                        <motion.span
                          className="absolute bottom-0 left-0 w-full h-[3px] bg-accent origin-left rounded-full"
                          initial={{ scaleX: 0 }}
                          whileHover={{ scaleX: 1 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </Link>
                    </motion.div>
                  </Magnetic>
                ))}
              </motion.nav>

              {/* Hero Text Content */}
              <motion.div
                className="flex-1 flex flex-col justify-center pt-24 md:pt-40 lg:pt-48"
                style={{ 
                  opacity: heroContentOpacity, 
                  y: heroContentY,
                  scale: heroContentScale,
                }}
              >
                {/* Name with hack effect */}
                <motion.h1
                  className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-foreground mb-4 md:mb-6 cursor-pointer font-mono tracking-tight"
                  onMouseEnter={startHackEffect}
                  onMouseLeave={resetText}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {hackText.split("").map((char, i) => (
                    <motion.span
                      key={i}
                      custom={i}
                      initial="hidden"
                      animate="visible"
                      variants={letterAnimation}
                      className="inline-block"
                      style={{ minWidth: char === " " ? "0.3em" : undefined }}
                    >
                      {char}
                    </motion.span>
                  ))}
                </motion.h1>

                {/* Subtitle with gradient */}
                <motion.div 
                  className="space-y-2 md:space-y-3 mb-8 md:mb-12"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1, duration: 0.6 }}
                >
                  <p className="text-xl md:text-2xl lg:text-3xl font-medium">
                    <GradientText colors={["var(--accent)", "var(--secondary)", "var(--accent)"]}>
                      Software & AI Engineer
                    </GradientText>
                  </p>
                  <WordByWord 
                    className="text-base md:text-lg lg:text-xl text-muted-foreground"
                    delay={1.2}
                    wordDelay={0.05}
                  >
                    Construyendo soluciones con IA y experiencias web modernas
                  </WordByWord>
                  <motion.p 
                    className="text-sm md:text-lg text-muted-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.8 }}
                  >
                    Conecta en{" "}
                    <Link
                      href="https://www.linkedin.com/in/dbarreiro02/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent font-semibold underline decoration-2 underline-offset-4 hover:text-secondary transition-colors"
                    >
                      LinkedIn
                    </Link>
                  </motion.p>
                </motion.div>

                {/* CTA */}
                <motion.div 
                  className="group cursor-pointer"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.4, duration: 0.6 }}
                  whileHover="hover"
                >
                  <Link 
                    href="#contact" 
                    onClick={(e) => handleNavClick(e, "#contact")}
                    className="inline-block"
                  >
                    <div className="flex items-center gap-3 md:gap-4">
                      <motion.h2 
                        className="text-xl md:text-3xl lg:text-4xl font-bold text-foreground"
                        variants={{
                          hover: { x: 10 }
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        Construyamos algo increíble
                      </motion.h2>
                      <motion.div
                        className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-accent flex items-center justify-center"
                        variants={{
                          hover: { scale: 1.2, rotate: 45 }
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-accent-foreground"
                        >
                          <line x1="7" y1="17" x2="17" y2="7"></line>
                          <polyline points="7 7 17 7 17 17"></polyline>
                        </svg>
                      </motion.div>
                    </div>
                    <motion.div 
                      className="h-1 bg-accent mt-4 rounded-full"
                      initial={{ width: "3rem" }}
                      variants={{
                        hover: { width: "100%" }
                      }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </Link>
                </motion.div>
              </motion.div>

              {/* About Me Section (revealed on scroll) */}
              <div id="me"></div>
              <motion.div
                className="absolute bottom-0 left-0 right-0 p-4 md:p-8 lg:p-16"
                style={{ opacity: aboutOpacity, y: aboutY, scale: aboutScale }}
              >
                <div className="space-y-3 md:space-y-6">
                  <MaskText className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                    DAVID BARREIRO
                  </MaskText>
                  <motion.p 
                    className="text-lg sm:text-xl md:text-2xl font-bold text-accent tracking-widest"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                  >
                    SOFTWARE & AI ENGINEER
                  </motion.p>
                  <WordByWord 
                    className="text-sm md:text-base lg:text-lg text-muted-foreground leading-relaxed max-w-2xl"
                    delay={0.4}
                    wordDelay={0.02}
                  >
                    Ingeniero de Software Full Stack con especialización en Inteligencia Artificial. Graduado de la Universidad Politécnica de Madrid con experiencia internacional. Desarrollador en Criterial SA México, construyendo aplicaciones educativas en producción que combinan IA con experiencias de usuario modernas.
                  </WordByWord>
                  <motion.div 
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="p-4 rounded-xl bg-card/50 backdrop-blur border border-border/50">
                      <p className="text-xs uppercase tracking-wider text-accent mb-2 font-semibold">Experiencia Actual</p>
                      <p className="text-sm md:text-base text-foreground font-medium">Desarrollador Full Stack</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Criterial SA México · 2025</p>
                    </div>
                    <div className="p-4 rounded-xl bg-card/50 backdrop-blur border border-border/50">
                      <p className="text-xs uppercase tracking-wider text-accent mb-2 font-semibold">Educación</p>
                      <p className="text-sm md:text-base text-foreground font-medium">Ing. del Software</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Universidad Politécnica de Madrid</p>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Section */}
      <section className="py-8 bg-accent/5 border-y border-accent/10 overflow-hidden">
        <TextMarquee 
          text="React — Next.js — TypeScript — Laravel — OpenAI — Gemini — AWS — Docker — PostgreSQL — Redis" 
          className="text-xl md:text-2xl font-bold text-foreground/60"
        />
      </section>

      {/* Projects Section */}
      <section id="portfolio" className="min-h-screen bg-background py-16 md:py-24 lg:py-32 px-6 md:px-12 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold text-foreground mb-4 md:mb-6 tracking-tight">
              Proyectos
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <AnimatedLine className="w-24 md:w-40 mb-12 md:mb-20" />
          </Reveal>

          <Stagger className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 lg:gap-14" staggerDelay={0.1}>
            <ProjectCard
              title="Atenea"
              description="Plataforma centralizada para generación de contenido de video e imágenes con IA. Integra múltiples servicios con agente capaz de generar videos de hasta 2h."
              image="/images/atenea-20preview-20card.jpeg"
              tags={["IA", "Video", "Agentes"]}
              demoLink="https://demo.atenea.nxhumans.com/"
            />
            
            <ProjectCard
              title="RunAI"
              description="Tu Entrenador Personal de Running. Aplicación móvil con seguimiento de entrenamientos y asistente personal con IA."
              image="/images/gemini-generated-image-qfxx1rqfxx1rqfxx.jpeg"
              tags={["IA", "Salud", "Móvil"]}
              githubLink="https://github.com/devidbarreiro/v0-runai"
              demoLink="https://trainer-fav.app"
            />

            <ProjectCard
              title="LexiAI"
              description="Plataforma de análisis de textos mediante IA. Análisis semántico, gestión de documentos y sistema de etiquetas inteligente."
              image="/images/lexiai-preview-card.jpeg"
              tags={["IA", "NLP", "Laravel"]}
              githubLink="https://github.com/devidbarreiro/lexiAI"
              variant="secondary"
            />

            <ProjectCard
              title="Speech-to-Text"
              description="Herramienta de transcripción de audio con Whisper y OpenAI. Formateado inteligente y soporte para modelos locales."
              image="/images/stt-preview-card.jpeg"
              tags={["IA", "Audio", "Whisper"]}
              githubLink="https://github.com/devidbarreiro/speech-to-text"
            />

            <ProjectCard
              title="FAV Burgers"
              description="Aplicación para compartir reseñas de hamburguesas con amigos. Social y divertida."
              image="/images/fav-burgers-preview-card.jpeg"
              tags={["Web", "Social", "React"]}
              demoLink="https://fav-burger.vercel.app"
              githubLink="https://github.com/devidbarreiro/ur-burger-favs"
              variant="secondary"
            />

            <ProjectCard
              title="Lyrics Visualization"
              description="Visualización de letras de canciones con análisis de frecuencia de palabras interactivo."
              image="/images/lyrics-preview-card.jpeg"
              tags={["Next.js", "Música", "D3"]}
              githubLink="https://github.com/devidbarreiro/my-lyrics-app"
            />

            <ProjectCard
              title="Wiggins"
              description="Plataforma educativa LMS donde agentes de IA hacen preguntas personalizadas a alumnos."
              image="/images/wiggins-preview-card.jpeg"
              tags={["Educación", "IA", "LTI"]}
              variant="secondary"
            />

            <ProjectCard
              title="Reactivos"
              description="Plataforma para administrar bancos de preguntas universitarios con generación automática con IA."
              image="/images/reactivos-preview-card.jpeg"
              tags={["Educación", "IA", "React"]}
              variant="secondary"
            />
          </Stagger>
        </div>
      </section>

      {/* Skills Section */}
      <section id="services" className="min-h-screen bg-background px-6 md:px-12 lg:px-20 py-20 md:py-32">
        <div className="max-w-[1600px] mx-auto">
          <Reveal>
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-4 text-foreground text-center tracking-tight">
              Habilidades
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex justify-center mb-16 md:mb-24">
              <AnimatedLine className="w-32 md:w-48" />
            </div>
          </Reveal>

          <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12" staggerDelay={0.1}>
            <SkillCard
              number="01"
              title="IA y Machine Learning"
              description="Construcción de aplicaciones inteligentes con OpenAI, Google Gemini, Mistral AI. Experiencia en NLP, visión por computadora y agentes de IA."
              tags={["OpenAI", "Gemini", "Mistral", "CopilotKit"]}
            />

            <SkillCard
              number="02"
              title="Desarrollo Full-Stack"
              description="Aplicaciones web escalables con Laravel 12, React 19, Inertia.js y TypeScript. Arquitectura hexagonal y APIs RESTful."
              tags={["Laravel", "React", "TypeScript", "Inertia.js"]}
              variant="secondary"
            />

            <SkillCard
              number="03"
              title="Cloud y DevOps"
              description="Despliegue y gestión en AWS, Azure y Google Cloud. CI/CD y optimización de rendimiento."
              tags={["AWS", "Azure", "GCP", "Docker"]}
              variant="primary"
            />

            <SkillCard
              number="04"
              title="Big Data"
              description="Procesamiento y análisis de grandes volúmenes con Hadoop, Kafka y Apache Spark."
              tags={["Hadoop", "Kafka", "Spark", "Cassandra"]}
            />

            <SkillCard
              number="05"
              title="Bases de Datos"
              description="Diseño y optimización de bases relacionales y NoSQL. PostgreSQL, MySQL, MongoDB, Redis."
              tags={["PostgreSQL", "MySQL", "MongoDB", "Redis"]}
              variant="secondary"
            />

            <SkillCard
              number="06"
              title="Liderazgo"
              description="Coordinador de voluntariado internacional. Desarrollo de aplicaciones con +1.5M visitas."
              tags={["Coordinación", "Educación", "Impacto Social"]}
              variant="primary"
            />
          </Stagger>

          {/* Certifications */}
          <motion.div 
            className="mt-24 md:mt-40"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Reveal>
              <h3 className="text-3xl md:text-5xl font-bold text-foreground mb-4 text-center">
                Certificaciones
              </h3>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="flex justify-center mb-12 md:mb-16">
                <AnimatedLine className="w-24" />
              </div>
            </Reveal>

            <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8" staggerDelay={0.15}>
              <StaggerItem>
                <CertificationCard
                  company="Microsoft"
                  title="AI-900"
                  description="Fundamentos de IA"
                />
              </StaggerItem>

              <StaggerItem>
                <CertificationCard
                  company="Cambridge"
                  title="CAE - C1"
                  description="Inglés Avanzado"
                />
              </StaggerItem>

              <StaggerItem>
                <CertificationCard
                  company="Samsung"
                  title="Innovation Campus"
                  description="Big Data 2022"
                />
              </StaggerItem>
            </Stagger>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="min-h-screen bg-black text-white px-6 md:px-12 lg:px-20 py-20 md:py-32 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-accent/20 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto relative z-10">
          <Reveal variants={slideInLeft}>
            <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-9xl font-bold mb-4 tracking-tight">
              Contacto
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <AnimatedLine className="w-24 md:w-40 mb-8 md:mb-12 bg-white" />
          </Reveal>

          <Reveal delay={0.3}>
            <p className="text-xl md:text-2xl text-gray-400 mb-12 md:mb-20 max-w-2xl">
              ¿Tienes un proyecto en mente? <span className="text-white font-semibold">Colaboremos</span> y hagamos realidad tus ideas.
            </p>
          </Reveal>

          <motion.form
            onSubmit={handleSubmit}
            className="space-y-10"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <InputField
                label="Nombre"
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Tu nombre"
              />
              <InputField
                label="Email"
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="tu@email.com"
              />
            </div>

            <InputField
              label="Mensaje"
              id="message"
              name="message"
              type="textarea"
              value={formData.message}
              onChange={handleInputChange}
              placeholder="Cuéntame sobre tu proyecto..."
              rows={6}
            />

            <div className="pt-8">
              <Magnetic>
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative inline-flex items-center gap-4 text-xl md:text-2xl font-bold bg-white text-black px-10 md:px-14 py-5 md:py-6 rounded-full overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-accent"
                    initial={{ x: "-100%", skewX: -15 }}
                    whileHover={{ x: 0, skewX: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <span className="relative z-10 group-hover:text-white transition-colors">
                    {isSubmitting ? "Enviando..." : "Enviar Mensaje"}
                  </span>
                  <motion.svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="relative z-10 group-hover:text-white transition-colors"
                    whileHover={{ x: 5, y: -5 }}
                  >
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </motion.svg>
                </motion.button>
              </Magnetic>

              <AnimatePresence>
                {submitStatus === "success" && (
                  <motion.p 
                    className="mt-6 text-green-400 text-lg"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    ✓ ¡Mensaje enviado! Te responderé pronto.
                  </motion.p>
                )}
                {submitStatus === "error" && (
                  <motion.p 
                    className="mt-6 text-red-400 text-lg"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    ✗ Error al enviar. Intenta de nuevo.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.form>

          {/* Footer */}
          <motion.div
            className="mt-20 md:mt-32 pt-12 border-t border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="space-y-3">
              <p className="text-gray-500 text-sm uppercase tracking-widest font-semibold">Contacto Directo</p>
              <Magnetic>
                <Link
                  href="mailto:d.barreiro02@gmail.com"
                  className="text-2xl md:text-3xl font-bold hover:text-accent transition-colors"
                >
                  d.barreiro02@gmail.com
                </Link>
              </Magnetic>
            </div>
            <div className="space-y-3">
              <p className="text-gray-500 text-sm uppercase tracking-widest font-semibold">Sígueme</p>
              <div className="flex gap-6">
                <Magnetic>
                  <Link
                    href="https://github.com/devidbarreiro"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl font-semibold hover:text-accent transition-colors flex items-center gap-2"
                  >
                    GitHub
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </Magnetic>
                <Magnetic>
                  <Link
                    href="https://www.linkedin.com/in/dbarreiro02/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl font-semibold hover:text-accent transition-colors flex items-center gap-2"
                  >
                    LinkedIn
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </Magnetic>
              </div>
            </div>
          </motion.div>

          {/* Copyright */}
          <motion.p 
            className="text-center text-gray-600 text-sm mt-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            © 2025 David Barreiro. Hecho con ❤️ y mucho ☕
          </motion.p>
        </div>
      </section>
    </main>
  )
}

// Project Card Component
interface ProjectCardProps {
  title: string
  description: string
  image: string
  tags: string[]
  demoLink?: string
  githubLink?: string
  variant?: "default" | "secondary"
}

function ProjectCard({ title, description, image, tags, demoLink, githubLink, variant = "default" }: ProjectCardProps) {
  const tagColorClass = variant === "secondary" ? "bg-secondary/10 text-secondary" : "bg-accent/10 text-accent"
  
  return (
    <StaggerItem>
      <motion.div
        className="group relative bg-card border border-border rounded-2xl overflow-hidden h-full"
        variants={cardHover}
        initial="rest"
        whileHover="hover"
      >
        <motion.div 
          className="relative w-full h-56 md:h-64 bg-muted overflow-hidden"
        >
          <motion.div
            className="absolute inset-0"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover transition-all duration-700 group-hover:grayscale"
            />
          </motion.div>
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
          
          {/* Hover overlay with links */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          >
            {demoLink && (
              <Link
                href={demoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-accent hover:text-white transition-colors"
              >
                Ver Demo
              </Link>
            )}
          </motion.div>
        </motion.div>
        
        <div className="p-6 space-y-4">
          <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
            {title}
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed">{description}</p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <motion.span
                key={tag}
                className={`px-3 py-1 ${tagColorClass} text-xs font-semibold rounded-full`}
                whileHover={{ scale: 1.05 }}
              >
                {tag}
              </motion.span>
            ))}
          </div>
          {(demoLink || githubLink) && (
            <div className="flex gap-4 pt-2">
              {demoLink && !githubLink && (
                <Magnetic>
                  <Link
                    href={demoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent font-semibold hover:underline"
                  >
                    Ver Demo
                    <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" whileHover={{ x: 3, y: -3 }}>
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </motion.svg>
                  </Link>
                </Magnetic>
              )}
              {githubLink && (
                <Magnetic>
                  <Link
                    href={githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent font-semibold hover:underline"
                  >
                    GitHub
                    <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" whileHover={{ x: 3, y: -3 }}>
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </motion.svg>
                  </Link>
                </Magnetic>
              )}
              {demoLink && githubLink && (
                <Magnetic>
                  <Link
                    href={demoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent font-semibold hover:underline"
                  >
                    Demo
                    <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" whileHover={{ x: 3, y: -3 }}>
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </motion.svg>
                  </Link>
                </Magnetic>
              )}
            </div>
          )}
        </div>
        
        {/* Glow border on hover */}
        <motion.div
          className="absolute inset-0 border-2 border-accent rounded-2xl pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    </StaggerItem>
  )
}

// Skill Card Component
interface SkillCardProps {
  number: string
  title: string
  description: string
  tags: string[]
  variant?: "default" | "secondary" | "primary"
}

function SkillCard({ number, title, description, tags, variant = "default" }: SkillCardProps) {
  const tagColorClass = 
    variant === "secondary" ? "bg-secondary/10 text-secondary" : 
    variant === "primary" ? "bg-primary/10 text-primary" : 
    "bg-accent/10 text-accent"

  return (
    <StaggerItem>
      <motion.div
        className="space-y-4 group p-6 rounded-2xl hover:bg-card/50 transition-colors duration-300"
        whileHover={{ x: 8 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div 
          className="text-6xl md:text-7xl font-bold text-muted-foreground/20 group-hover:text-accent/40 transition-colors duration-500 font-mono"
          whileHover={{ scale: 1.1, originX: 0 }}
        >
          {number}
        </motion.div>
        <h3 className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-accent transition-colors">{title}</h3>
        <p className="text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          {tags.map((tag) => (
            <motion.span
              key={tag}
              className={`px-3 py-1.5 ${tagColorClass} text-xs font-semibold rounded-full`}
              whileHover={{ scale: 1.1 }}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </StaggerItem>
  )
}

// Certification Card Component
interface CertificationCardProps {
  company: string
  title: string
  description: string
}

function CertificationCard({ company, title, description }: CertificationCardProps) {
  return (
    <motion.div
      className="p-6 md:p-8 bg-card border border-border rounded-2xl relative overflow-hidden group"
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="absolute inset-0 bg-accent/5"
        initial={{ x: "-100%" }}
        whileHover={{ x: 0 }}
        transition={{ duration: 0.4 }}
      />
      <div className="relative z-10">
        <div className="text-accent font-bold mb-2 text-sm tracking-wider">{company}</div>
        <h4 className="text-xl md:text-2xl font-bold text-foreground mb-1">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </motion.div>
  )
}

// Input Field Component
interface InputFieldProps {
  label: string
  id: string
  name: string
  type: "text" | "email" | "textarea"
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  placeholder: string
  rows?: number
}

function InputField({ label, id, name, type, value, onChange, placeholder, rows }: InputFieldProps) {
  const inputClasses = "w-full bg-transparent border-b-2 border-gray-700 focus:border-accent py-4 text-lg md:text-xl outline-none transition-all duration-300 placeholder:text-gray-600"

  return (
    <motion.div 
      className="space-y-3 group"
      whileHover={{ x: 5 }}
      transition={{ duration: 0.3 }}
    >
      <label
        htmlFor={id}
        className="block text-sm uppercase tracking-widest text-gray-500 group-focus-within:text-white transition-colors font-semibold"
      >
        {label}
      </label>
      {type === "textarea" ? (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required
          rows={rows}
          className={`${inputClasses} resize-none`}
          placeholder={placeholder}
        />
      ) : (
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required
          className={inputClasses}
          placeholder={placeholder}
        />
      )}
    </motion.div>
  )
}

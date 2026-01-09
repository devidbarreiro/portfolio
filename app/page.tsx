"use client"

import type React from "react"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function Home() {
  const [scrollY, setScrollY] = useState(0)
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

  useEffect(() => {
    startHackEffect()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
      setShowScrollTop(window.scrollY > 500)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const startHackEffect = () => {
    if (isHacking) return
    setIsHacking(true)

    const originalText = "David Barreiro"
    const chars = "01!@#$%^&*(){}[]<>?/\\|~`abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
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

      iterations += 0.15

      if (iterations >= originalText.length) {
        clearInterval(interval)
        setHackText(originalText)
        setIsHacking(false)
      }
    }, 60)
  }

  const resetText = () => {
    if (!isHacking) {
      setHackText("David Barreiro")
    }
  }

  const heroHeight = typeof window !== "undefined" ? window.innerHeight : 800
  const scrollProgress = Math.min(scrollY / heroHeight, 1)

  const imageScale = Math.max(0.65, 1 - scrollProgress * 0.35)

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768
  const imageTranslateY = 0
  const imageTranslateX = isMobile ? -scrollProgress * 30 : 0

  const aboutMeProgress = Math.max(0, Math.min(1, (scrollY - heroHeight * 0.5) / (heroHeight * 0.3)))

  const navOpacity = scrollY > 100 ? 0.4 : 1

  const contactSection = typeof document !== "undefined" ? document.querySelector("#contact") : null
  const contactSectionTop = contactSection?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
  const isInContactSection = contactSectionTop <= 100

  const navTextColor = isInContactSection ? "text-white" : "text-foreground"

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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        console.log("[v0] Form submitted successfully:", data)
        setSubmitStatus("success")
        // Limpiar el formulario
        setFormData({
          name: "",
          email: "",
          message: "",
        })
        // Resetear el estado después de 5 segundos
        setTimeout(() => setSubmitStatus("idle"), 5000)
      } else {
        console.error("[v0] Error submitting form:", data)
        setSubmitStatus("error")
        setTimeout(() => setSubmitStatus("idle"), 5000)
      }
    } catch (error) {
      console.error("[v0] Network error:", error)
      setSubmitStatus("error")
      setTimeout(() => setSubmitStatus("idle"), 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  const heroContentOpacity = Math.max(0, 1 - scrollProgress * 2)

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

  return (
    <main className="min-h-screen bg-background">
      <button
        onClick={scrollToTop}
        className={`fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[9999] bg-primary text-primary-foreground p-3 md:p-4 rounded-full shadow-lg hover:bg-primary/90 transition-all duration-300 ${
          showScrollTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
        }`}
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
      </button>

      {/* Hero Section with sticky container */}
      <div id="home" className="relative" style={{ height: "150vh" }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="grid lg:grid-cols-2 h-full">
            <div className="flex items-center justify-center p-6 md:p-8 lg:p-16 relative">
              <div
                className="relative w-full max-w-lg aspect-[3/4] transition-all duration-300 ease-out hover:scale-105 group px-4"
                style={{
                  transform: `scale(${imageScale}) translateX(${imageTranslateX}%)`,
                  transformOrigin: "center center",
                }}
              >
                <Image
                  src="/images/profile-edited.jpeg"
                  alt="David Barreiro"
                  fill
                  className="object-cover transition-all duration-700 group-hover:grayscale rounded-lg"
                  priority
                />
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 md:p-8 lg:p-16 relative">
              <nav
                className="fixed top-4 md:top-8 right-4 md:right-8 lg:right-16 flex flex-col items-end gap-1 md:gap-4 z-[9999] transition-all duration-500 pointer-events-auto"
                style={{ opacity: navOpacity }}
              >
                <Link
                  href="#home"
                  onClick={(e) => handleNavClick(e, "#home")}
                  className={`text-lg md:text-2xl font-bold ${navTextColor} hover:opacity-60 transition-all relative group/link pointer-events-auto`}
                >
                  Inicio
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 ${isInContactSection ? "bg-white" : "bg-accent"} transition-all duration-300 group-hover/link:w-full`}
                  ></span>
                </Link>
                <Link
                  href="#me"
                  onClick={(e) => handleNavClick(e, "#me")}
                  className={`text-lg md:text-2xl font-bold ${navTextColor} hover:opacity-60 transition-all relative group/link pointer-events-auto`}
                >
                  Sobre Mí
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 ${isInContactSection ? "bg-white" : "bg-accent"} transition-all duration-300 group-hover/link:w-full`}
                  ></span>
                </Link>
                <Link
                  href="#portfolio"
                  onClick={(e) => handleNavClick(e, "#portfolio")}
                  className={`text-lg md:text-2xl font-bold ${navTextColor} hover:opacity-60 transition-all relative group/link pointer-events-auto`}
                >
                  Proyectos
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 ${isInContactSection ? "bg-white" : "bg-accent"} transition-all duration-300 group-hover/link:w-full`}
                  ></span>
                </Link>
                <Link
                  href="#services"
                  onClick={(e) => handleNavClick(e, "#services")}
                  className={`text-lg md:text-2xl font-bold ${navTextColor} hover:opacity-60 transition-all relative group/link pointer-events-auto`}
                >
                  Habilidades
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 ${isInContactSection ? "bg-white" : "bg-accent"} transition-all duration-300 group-hover/link:w-full`}
                  ></span>
                </Link>
                <Link
                  href="#contact"
                  onClick={(e) => handleNavClick(e, "#contact")}
                  className={`text-lg md:text-2xl font-bold ${navTextColor} hover:opacity-60 transition-all relative group/link pointer-events-auto`}
                >
                  Contacto
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 ${isInContactSection ? "bg-white" : "bg-accent"} transition-all duration-300 group-hover/link:w-full`}
                  ></span>
                </Link>
              </nav>

              <div
                className="flex-1 flex flex-col justify-center transition-opacity duration-300 pt-24 md:pt-40 lg:pt-48"
                style={{ opacity: heroContentOpacity }}
              >
                <h1
                  className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground mb-3 md:mb-6 cursor-pointer font-mono glitch-container group/name"
                  onMouseEnter={startHackEffect}
                  onMouseLeave={resetText}
                >
                  <span className="glitch-text" data-text={hackText}>
                    {hackText}
                  </span>
                </h1>

                <div className="space-y-1 md:space-y-2 mb-6 md:mb-12">
                  <p className="text-base md:text-xl text-muted-foreground">Software & AI Engineer</p>
                  <p className="text-sm md:text-lg text-muted-foreground">
                    Construyendo soluciones con IA y experiencias web modernas
                  </p>
                  <p className="text-sm md:text-lg text-muted-foreground">
                    Conecta en{" "}
                    <Link
                      href="https://www.linkedin.com/in/dbarreiro02/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent font-medium underline hover:text-secondary transition-colors"
                    >
                      LinkedIn
                    </Link>
                  </p>
                </div>

                <div className="space-y-3 md:space-y-4 group cursor-pointer">
                  <div className="flex items-center gap-3 md:gap-4">
                    <h2 className="text-xl md:text-3xl font-bold text-foreground transition-transform duration-300 group-hover:scale-110 origin-left">
                      Construyamos algo increíble
                    </h2>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-accent md:w-6 md:h-6 transition-all duration-500 group-hover:translate-x-2 group-hover:-translate-y-2"
                    >
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </div>
                  <div className="h-1 w-20 md:w-32 bg-accent transition-all duration-500 ease-out group-hover:w-32 md:group-hover:w-48"></div>
                </div>
              </div>

              <div id="me"></div>
              <div
                className="absolute bottom-0 left-0 right-0 p-4 md:p-8 lg:p-16 transition-all duration-1000 ease-out"
                style={{
                  opacity: aboutMeProgress,
                  transform: `translateY(${(1 - aboutMeProgress) * 50}px)`,
                  pointerEvents: aboutMeProgress > 0.5 ? "auto" : "none",
                }}
              >
                <div className="space-y-2 md:space-y-6">
                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-foreground leading-tight">
                    DAVID BARREIRO
                  </h2>
                  <p className="text-base sm:text-xl md:text-2xl font-bold text-accent tracking-wide">
                    SOFTWARE & AI ENGINEER
                  </p>
                  <p className="text-xs md:text-base lg:text-lg text-muted-foreground leading-relaxed">
                    Ingeniero de Software Full Stack con especialización en Inteligencia Artificial. Graduado de la
                    Universidad Politécnica de Madrid con experiencia internacional en Malasia. Actualmente
                    desarrollador en Criterial SA México, construyendo aplicaciones educativas en producción que
                    combinan IA con experiencias de usuario modernas. Certificado en Microsoft AI-900 y apasionado por
                    crear soluciones tecnológicas que transforman sectores como educación y salud.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-accent mb-2">Experiencia Actual</p>
                      <p className="text-sm md:text-base text-foreground font-medium">Desarrollador Full Stack</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Criterial SA México · 2025-presente</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-accent mb-2">Educación</p>
                      <p className="text-sm md:text-base text-foreground font-medium">Ing. del Software</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Universidad Politécnica de Madrid</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section - BEFORE Portfolio */}
      <section id="services" className="min-h-screen bg-background py-12 md:py-16 lg:py-20 px-6 md:px-12 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div
            className="transition-all duration-700"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 300) / 200)),
              transform: `translateY(${Math.max(0, 40 - (scrollY - 300) / 10)}px)`,
            }}
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 md:mb-6">
              Servicios
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground mb-12 md:mb-20 max-w-3xl">
              Sistemas de automatización que conectan tus herramientas y hacen que todo funcione sin intervención
              manual.
            </p>

            {/* Category 1: Automatización Comercial */}
            <div className="mb-16 md:mb-24">
              <h3 className="text-2xl md:text-3xl font-bold text-accent mb-8">🟦 Automatización Comercial & Revenue</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Service 1.1 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                    Onboarding automático de clientes
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Del lead al cliente activo sin intervención humana. Alta CRM, facturación, email bienvenida y avisos
                    internos automáticos.
                  </p>
                  <p className="text-sm text-accent font-semibold">Valor: Menos fricción, más velocidad de cierre</p>
                </div>

                {/* Service 1.2 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                    Enriquecimiento y scoring de leads B2B
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Solo los leads buenos llegan a tu equipo. Enriquecimiento automático de datos, scoring y asignación
                    comercial inteligente.
                  </p>
                  <p className="text-sm text-accent font-semibold">Valor: Comerciales más productivos</p>
                </div>

                {/* Service 1.3 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                    Agente IA de emails
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Tu primer nivel de soporte y ventas, automático. Clasificación de emails, tickets automáticos y
                    respuestas de ventas.
                  </p>
                  <p className="text-sm text-accent font-semibold">
                    Valor: Menos carga operativa, mejor tiempo de respuesta
                  </p>
                </div>

                {/* Service 1.4 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                    Captación & nurturing automático
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Seguimos al lead hasta que esté listo para comprar. Secuencias email/WhatsApp, clasificación y paso
                    a ventas automático.
                  </p>
                  <p className="text-sm text-accent font-semibold">
                    Valor: Más leads convertidos, pipeline consistente
                  </p>
                </div>
              </div>
            </div>

            {/* Category 2: Operaciones Internas */}
            <div className="mb-16 md:mb-24">
              <h3 className="text-2xl md:text-3xl font-bold text-green-500 mb-8">🟩 Operaciones Internas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Service 2.1 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-green-500 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-green-500 transition-colors">
                    Onboarding automático de empleados
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Contratas a alguien y todo se configura solo. Cuentas en herramientas, checklist de onboarding y
                    email de bienvenida automáticos.
                  </p>
                  <p className="text-sm text-green-500 font-semibold">Valor: Equipo operativo desde el día 1</p>
                </div>

                {/* Service 2.2 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-green-500 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-green-500 transition-colors">
                    Reporting automático de negocio
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    La empresa se mide sola. Métricas clave, dashboard automático y envío periódico a stakeholders.
                  </p>
                  <p className="text-sm text-green-500 font-semibold">Valor: Decisiones basadas en datos reales</p>
                </div>
              </div>
            </div>

            {/* Category 3: Restauración */}
            <div className="mb-16 md:mb-24">
              <h3 className="text-2xl md:text-3xl font-bold text-orange-500 mb-8">🟧 Restauración</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Service 3.1 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-orange-500 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-orange-500 transition-colors">
                    Sistema anti no-show
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Más mesas ocupadas sin trabajar más. Confirmaciones automáticas, recordatorios y liberación de mesas
                    inteligente.
                  </p>
                  <p className="text-sm text-orange-500 font-semibold">Valor: Menos asientos vacíos, más ingresos</p>
                </div>

                {/* Service 3.2 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-orange-500 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-orange-500 transition-colors">
                    Motor de reputación online
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Más reseñas buenas, menos incendios. Solicitud automática de reviews, detección de insatisfacción y
                    tickets internos.
                  </p>
                  <p className="text-sm text-orange-500 font-semibold">Valor: Marca protegida, clientes satisfechos</p>
                </div>

                {/* Service 3.3 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-orange-500 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-orange-500 transition-colors">
                    Fidelización automática
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Que tus mejores clientes vuelvan solos. Detección de clientes top, promos personalizadas y campañas
                    automáticas.
                  </p>
                  <p className="text-sm text-orange-500 font-semibold">Valor: Revenue recurrente sin inversión</p>
                </div>

                {/* Service 3.4 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-orange-500 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-orange-500 transition-colors">
                    Control predictivo de stock
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Ni tirar comida ni quedarte sin ella. Predicción automática de consumo y alertas de ruptura.
                  </p>
                  <p className="text-sm text-orange-500 font-semibold">Valor: Margen optimizado, cero desperdicio</p>
                </div>

                {/* Service 3.5 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-orange-500 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-orange-500 transition-colors">
                    Orquestador delivery
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Todo el delivery centralizado y sin errores. Integración de plataformas con actualización automática
                    de cocina, stock y facturación.
                  </p>
                  <p className="text-sm text-orange-500 font-semibold">Valor: Operaciones fluidas, clientes felices</p>
                </div>
              </div>
            </div>

            {/* Category 4: Formación */}
            <div className="mb-16 md:mb-24">
              <h3 className="text-2xl md:text-3xl font-bold text-yellow-500 mb-8">🟨 Formación</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Service 4.1 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-yellow-500 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-yellow-500 transition-colors">
                    Onboarding alumnos
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    El alumno entra y todo se configura solo. Acceso a plataformas, materiales y herramientas
                    automáticos.
                  </p>
                  <p className="text-sm text-yellow-500 font-semibold">Valor: Mejor experiencia, menos fricción</p>
                </div>

                {/* Service 4.2 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-yellow-500 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-yellow-500 transition-colors">
                    Sistema anti abandono
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Detectamos el abandono antes de que ocurra. Análisis de engagement y intervenciones automáticas.
                  </p>
                  <p className="text-sm text-yellow-500 font-semibold">Valor: Más alumnos completan el curso</p>
                </div>

                {/* Service 4.3 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-yellow-500 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-yellow-500 transition-colors">
                    Certificados automáticos
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Los diplomas se generan solos. Generación automática al completar requisitos con envío por email.
                  </p>
                  <p className="text-sm text-yellow-500 font-semibold">Valor: Proceso escalable, alumnos felices</p>
                </div>

                {/* Service 4.4 */}
                <div className="group relative bg-card border border-border rounded-lg p-6 md:p-8 hover:border-yellow-500 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
                  <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-yellow-500 transition-colors">
                    Reporting dirección
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    Dirección recibe el pulso del negocio cada semana. Métricas de alumnos, completación y ROI
                    automáticos.
                  </p>
                  <p className="text-sm text-yellow-500 font-semibold">
                    Valor: Decisiones informadas, crecimiento planificado
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="portfolio" className="min-h-screen bg-background py-12 md:py-16 lg:py-20 px-6 md:px-12 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div
            className="transition-all duration-700"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 600) / 200)),
              transform: `translateY(${Math.max(0, 40 - (scrollY - 600) / 10)}px)`,
            }}
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-12 md:mb-16 lg:mb-20">
              Proyectos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16">
              {/* Project 1: Atenea */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/atenea-20preview-20card.jpeg"
                    alt="Atenea - Plataforma de generación de contenido con IA"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    Atenea
                  </h3>
                  <p className="text-muted-foreground">
                    Plataforma centralizada para generación de contenido de video e imágenes con IA. Integra múltiples
                    servicios (HeyGen, Gemini Veo, OpenAI) con agente capaz de generar videos de hasta 2h.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Video</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Agentes</span>
                  </div>
                  <Link
                    href="https://demo.atenea.nxhumans.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent hover:underline pt-2"
                  >
                    Ver Demo
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Project 2: RunAI */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/gemini-generated-image-qfxx1rqfxx1rqfxx.jpeg"
                    alt="RunAI - Tu Entrenador Personal de Running"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    RunAI
                  </h3>
                  <p className="text-muted-foreground">
                    Tu Entrenador Personal de Running. Aplicación móvil con seguimiento de entrenamientos y asistente
                    personal con IA para runners.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Salud</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Móvil</span>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Link
                      href="https://github.com/devidbarreiro/v0-runai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-accent hover:underline"
                    >
                      GitHub
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    </Link>
                    <Link
                      href="https://trainer-fav.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-accent hover:underline"
                    >
                      Demo
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Project 3: LexiAI */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/lexiai-preview-card.jpeg"
                    alt="LexiAI - Análisis semántico con IA"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    LexiAI
                  </h3>
                  <p className="text-muted-foreground">
                    Plataforma de análisis de textos mediante IA. Análisis semántico, gestión de documentos y sistema de
                    etiquetas inteligente.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">NLP</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Laravel</span>
                  </div>
                  <Link
                    href="https://github.com/devidbarreiro/lexiAI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent hover:underline pt-2"
                  >
                    GitHub
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Project 4: Speech-to-Text */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/stt-preview-card.jpeg"
                    alt="Speech-to-Text - Transcripción de audio con IA"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    Speech-to-Text
                  </h3>
                  <p className="text-muted-foreground">
                    Herramienta de transcripción de audio con Whisper y OpenAI. Formateado inteligente y soporte para
                    modelos locales y API.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Audio</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Whisper</span>
                  </div>
                  <Link
                    href="https://github.com/devidbarreiro/speech-to-text"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent hover:underline pt-2"
                  >
                    GitHub
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Project 5: FAV Burgers */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/fav-burgers-preview-card.jpeg"
                    alt="FAV Burgers - App de reseñas de hamburguesas"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    FAV Burgers
                  </h3>
                  <p className="text-muted-foreground">
                    Aplicación para compartir reseñas de hamburguesas con amigos. La excusa perfecta para probar nuevos
                    lugares y competir por el mejor gusto.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Web</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Social</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">React</span>
                  </div>
                  <div className="flex gap-4 pt-2">
                    <Link
                      href="https://fav-burger.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-accent hover:underline"
                    >
                      Demo
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    </Link>
                    <Link
                      href="https://github.com/devidbarreiro/ur-burger-favs"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-accent hover:underline"
                    >
                      GitHub
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Project 6: Lyrics App */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/lyrics-preview-card.jpeg"
                    alt="Lyrics Visualization - Visualización de letras de canciones"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    Lyrics Visualization
                  </h3>
                  <p className="text-muted-foreground">
                    Proyecto de visualización de letras de canciones con análisis de frecuencia de palabras de manera
                    interactiva y atractiva.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Next.js</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Música</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Visualización</span>
                  </div>
                  <Link
                    href="https://github.com/devidbarreiro/my-lyrics-app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent hover:underline pt-2"
                  >
                    GitHub
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Project 7: Wiggins */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/wiggins-preview-card.jpeg"
                    alt="Wiggins - Plataforma LMS con IA"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    Wiggins
                  </h3>
                  <p className="text-muted-foreground">
                    Plataforma educativa LMS donde agentes de IA hacen preguntas personalizadas a alumnos sobre sus
                    tareas con integración LTI.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Educación</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Laravel</span>
                  </div>
                </div>
              </div>

              {/* Project 8: Reactivos */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/reactivos-preview-card.jpeg"
                    alt="Reactivos - Plataforma LMS con generación de reactivos con IA"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    Reactivos
                  </h3>
                  <p className="text-muted-foreground">
                    Plataforma para administrar bancos de preguntas universitarios con herramientas de IA para
                    generación automática de reactivos.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">Educación</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">IA</span>
                    <span className="px-3 py-1 bg-secondary/10 text-secondary text-sm rounded-full">React</span>
                  </div>
                </div>
              </div>

              {/* Project 9: A-Solas */}
              <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/20">
                <div className="relative w-full h-64 bg-muted overflow-hidden">
                  <Image
                    src="/images/a-solas-preview-card.jpeg"
                    alt="A-Solas - Smart Shift Organizer"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-accent transition-colors">
                    A-Solas
                  </h3>
                  <p className="text-muted-foreground">
                    Organizador de turnos inteligente para gestión eficiente de horarios y asignación de recursos.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Web</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Productividad</span>
                    <span className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">Gestión</span>
                  </div>
                  <Link
                    href="https://github.com/devidbarreiro/a-solas"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-accent hover:underline pt-2"
                  >
                    GitHub
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="min-h-screen bg-background px-6 md:px-12 lg:px-20 py-20">
        <div className="max-w-[1600px] mx-auto">
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-16 md:mb-24 text-foreground text-center"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 2200) / 400)),
              transform: `translateY(${Math.max(0, 40 - (scrollY - 2200) / 12)}px)`,
            }}
          >
            Habilidades y Experiencia
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-16">
            {/* Skill 1 */}
            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2400) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2400) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                01
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">IA y Machine Learning</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Construcción de aplicaciones inteligentes con OpenAI, Google Gemini, Mistral AI y Cloudflare AI Gateway.
                Experiencia en NLP, visión por computadora y agentes de IA para automatización de contenido.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">OpenAI</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Gemini</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Mistral</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">CopilotKit</span>
              </div>
            </div>

            {/* Skill 2 */}
            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2500) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2500) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                02
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">Desarrollo Full-Stack</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Desarrollo de aplicaciones web escalables con Laravel 12, React 19, Inertia.js y TypeScript. Experiencia
                en arquitectura hexagonal, APIs RESTful y sistemas de colas con AWS y Redis.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">Laravel</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">React</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">TypeScript</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">Inertia.js</span>
              </div>
            </div>

            {/* Skill 3 */}
            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2600) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2600) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                03
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">Cloud y DevOps</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Despliegue y gestión de aplicaciones en AWS, Azure y Google Cloud. Implementación de CI/CD, gestión de
                infraestructura y optimización de rendimiento con metodologías Agile y Scrum.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">AWS</span>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Azure</span>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">GCP</span>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Docker</span>
              </div>
            </div>

            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2700) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2700) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                04
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">Big Data y Procesamiento</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Procesamiento y análisis de grandes volúmenes de datos con Hadoop, Kafka y Apache Spark. Formación
                especializada en Samsung Innovation Campus 2022.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Hadoop</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Kafka</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Spark</span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded">Cassandra</span>
              </div>
            </div>

            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2800) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2800) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                05
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">Bases de Datos</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Diseño y optimización de bases de datos relacionales y NoSQL. Experiencia con PostgreSQL, MySQL,
                MongoDB, Redis y Oracle RDBMS.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">PostgreSQL</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">MySQL</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">MongoDB</span>
                <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded">Redis</span>
              </div>
            </div>

            <div
              className="space-y-4 group"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 2900) / 300)),
                transform: `translateY(${Math.max(0, 50 - (scrollY - 2900) / 8)}px)`,
              }}
            >
              <div className="text-5xl md:text-6xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors duration-300">
                06
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground">Liderazgo y Voluntariado</h3>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                Coordinador de voluntariado internacional en Fundación Hakuna (Tánger, Ecuador, Filipinas, Brasil).
                Desarrollo de aplicaciones web con +1.5M de visitas. Profesor particular en secundaria y universidad.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Coordinación</span>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Educación</span>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Impacto Social</span>
              </div>
            </div>
          </div>

          <div className="mt-20 md:mt-32">
            <h3
              className="text-3xl md:text-4xl font-bold text-foreground mb-12 text-center"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 3000) / 300)),
                transform: `translateY(${Math.max(0, 30 - (scrollY - 3000) / 10)}px)`,
              }}
            >
              Certificaciones y Formación
            </h3>
            <div
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
              style={{
                opacity: Math.min(1, Math.max(0, (scrollY - 3100) / 300)),
                transform: `translateY(${Math.max(0, 40 - (scrollY - 3100) / 10)}px)`,
              }}
            >
              <div className="p-6 bg-card border border-border rounded-lg hover:border-accent transition-all">
                <div className="text-accent font-bold mb-2">Microsoft</div>
                <h4 className="text-lg font-semibold text-foreground mb-1">AI-900</h4>
                <p className="text-sm text-muted-foreground">Fundamentos de IA</p>
              </div>
              <div className="p-6 bg-card border border-border rounded-lg hover:border-accent transition-all">
                <div className="text-accent font-bold mb-2">Cambridge</div>
                <h4 className="text-lg font-semibold text-foreground mb-1">CAE - C1</h4>
                <p className="text-sm text-muted-foreground">Inglés Avanzado</p>
              </div>
              <div className="p-6 bg-card border border-border rounded-lg hover:border-accent transition-all">
                <div className="text-accent font-bold mb-2">Samsung</div>
                <h4 className="text-lg font-semibold text-foreground mb-1">Innovation Campus</h4>
                <p className="text-sm text-muted-foreground">Big Data 2022</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="min-h-screen bg-black text-white px-6 md:px-12 lg:px-20 py-20">
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-8 md:mb-12"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 3200) / 400)),
              transform: `translateY(${Math.max(0, 40 - (scrollY - 3200) / 12)}px)`,
            }}
          >
            Contacto
          </h2>

          <p
            className="text-lg md:text-xl text-gray-400 mb-12 md:mb-16 max-w-2xl"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 3300) / 300)),
              transform: `translateY(${Math.max(0, 30 - (scrollY - 3300) / 10)}px)`,
            }}
          >
            ¿Tienes un proyecto en mente? Colaboremos y hagamos realidad tus ideas.
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-8"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 3400) / 300)),
              transform: `translateY(${Math.max(0, 40 - (scrollY - 3400) / 10)}px)`,
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3 group">
                <label
                  htmlFor="name"
                  className="block text-sm uppercase tracking-wider text-gray-400 group-focus-within:text-white transition-colors"
                >
                  Nombre
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-transparent border-b-2 border-gray-700 focus:border-white py-3 text-lg md:text-xl outline-none transition-all duration-300"
                  placeholder="Tu nombre"
                />
              </div>

              <div className="space-y-3 group">
                <label
                  htmlFor="email"
                  className="block text-sm uppercase tracking-wider text-gray-400 group-focus-within:text-white transition-colors"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-transparent border-b-2 border-gray-700 focus:border-white py-3 text-lg md:text-xl outline-none transition-all duration-300"
                  placeholder="tu@email.com"
                />
              </div>
            </div>

            <div className="space-y-3 group">
              <label
                htmlFor="message"
                className="block text-sm uppercase tracking-wider text-gray-400 group-focus-within:text-white transition-colors"
              >
                Mensaje
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={6}
                className="w-full bg-transparent border-b-2 border-gray-700 focus:border-white py-3 text-lg md:text-xl outline-none resize-none transition-all duration-300"
                placeholder="Cuéntame sobre tu proyecto..."
              />
            </div>

            <div className="pt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative inline-flex items-center gap-4 text-xl md:text-2xl font-bold bg-white text-black px-10 py-5 hover:bg-gray-200 transition-all duration-300 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                  {isSubmitting ? "Enviando..." : "Enviar Mensaje"}
                </span>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="relative z-10 transition-transform duration-300 group-hover:translate-x-2 group-hover:stroke-black"
                >
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </button>

              {submitStatus === "success" && (
                <p className="mt-4 text-green-400 animate-fade-in">¡Mensaje enviado con éxito! Te responderé pronto.</p>
              )}
              {submitStatus === "error" && (
                <p className="mt-4 text-red-400 animate-fade-in">
                  Hubo un error al enviar el mensaje. Por favor, intenta de nuevo.
                </p>
              )}
            </div>
          </form>

          <div
            className="mt-16 md:mt-20 pt-12 border-t border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            style={{
              opacity: Math.min(1, Math.max(0, (scrollY - 3600) / 300)),
            }}
          >
            <div className="space-y-2">
              <p className="text-gray-400 text-sm uppercase tracking-wider">Contacto Directo</p>
              <Link
                href="mailto:d.barreiro02@gmail.com"
                className="text-xl md:text-2xl hover:text-gray-400 transition-colors"
              >
                d.barreiro02@gmail.com
              </Link>
            </div>
            <div className="space-y-2">
              <p className="text-gray-400 text-sm uppercase tracking-wider">Sígueme</p>
              <div className="flex gap-6">
                <Link
                  href="https://github.com/devidbarreiro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xl hover:text-gray-400 transition-colors"
                >
                  GitHub
                </Link>
                <Link
                  href="https://www.linkedin.com/in/dbarreiro02/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xl hover:text-gray-400 transition-colors"
                >
                  LinkedIn
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
}

// Revelado atado al scroll (no a un solo trigger de "ya entró en
// viewport"): mientras la sección sube desde el borde inferior de la
// pantalla, empieza borrosa, tenue y un poco desplazada; conforme el
// usuario sigue bajando y la sección se acerca al centro, se enfoca del
// todo. Al subir de nuevo, se desenfoca en reversa — es continuo, no un
// disparador de una sola vez.
export function ScrollReveal({ children, className }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  // En el servidor no se sabe si el usuario tiene "reducir movimiento", así
  // que el HTML inicial siempre trae la versión animada (opacity 0). Si el
  // primer render del cliente fuera distinto, React no corrige esos estilos
  // al hidratar y la sección (p. ej. Contact) se queda invisible. Por eso
  // solo aplicamos la preferencia después de montar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const prefersReduced = useReducedMotion();
  const shouldReduceMotion = mounted && prefersReduced;

  const { scrollYProgress } = useScroll({
    target: ref,
    // 0 cuando el tope de la sección está al 92% del viewport (recién
    // asomando abajo), 1 cuando llega al 40% (ya cómodamente a la vista).
    offset: ["start 0.92", "start 0.4"],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [56, 0]);
  const blurPx = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const filter = useTransform(blurPx, (v) => `blur(${v}px)`);

  if (shouldReduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} style={{ opacity, y, filter }} className={className}>
      {children}
    </motion.div>
  );
}

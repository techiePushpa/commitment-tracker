import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type MouseEvent, type ReactNode } from "react";

export function AmbientBackground() {
  const orbs = [
    { c: "bg-sage", size: 560, x: ["-10%", "30%", "5%", "-10%"], y: ["-5%", "20%", "40%", "-5%"], left: "5%", top: "0%" },
    { c: "bg-sand", size: 620, x: ["10%", "-25%", "-5%", "10%"], y: ["10%", "-10%", "25%", "10%"], left: "55%", top: "10%" },
    { c: "bg-gold", size: 480, x: ["0%", "20%", "-20%", "0%"], y: ["30%", "0%", "-15%", "30%"], left: "30%", top: "45%" },
  ];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-editorial-grid">
      {orbs.map((o, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full opacity-45 blur-3xl ${o.c}`}
          style={{ width: o.size, height: o.size, left: o.left, top: o.top }}
          animate={{ x: o.x, y: o.y }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

export function MagneticButton({
  children,
  variant = "primary",
  href = "#start",
}: {
  children: ReactNode;
  variant?: "primary" | "ghost";
  href?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useSpring(0, { stiffness: 200, damping: 15 });
  const y = useSpring(0, { stiffness: 200, damping: 15 });
  const onMove = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.4);
  };
  const styles =
    variant === "primary"
      ? "bg-primary text-primary-foreground"
      : "border border-border bg-card/80 text-foreground backdrop-blur-sm";
  return (
    <motion.a
      ref={ref}
      href={href}
      onMouseMove={onMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x, y }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.97 }}
      className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-sm font-semibold transition-shadow duration-300 hover:shadow-lift ${styles}`}
    >
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden
        className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-primary-foreground/35 to-transparent transition-all duration-700 ease-out group-hover:left-[130%]"
      />
    </motion.a>
  );
}

export function SpotlightHeadline({ children }: { children: ReactNode }) {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const bg = useMotionTemplate`radial-gradient(220px circle at ${mx}px ${my}px, var(--gold), var(--sage-deep) 45%, transparent 75%)`;
  return (
    <h1
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onMouseLeave={() => {
        mx.set(-500);
        my.set(-500);
      }}
      className="relative font-display text-5xl leading-[1.05] tracking-tight text-foreground md:text-7xl"
    >
      {children}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-clip-text text-transparent"
        style={{ backgroundImage: bg }}
      >
        {children}
      </motion.span>
    </h1>
  );
}

export function TiltCard({ children }: { children: ReactNode }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-10, 10]);
  const rotateX = useTransform(sy, [0, 1], [9, -9]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, color-mix(in oklab, var(--card) 55%, transparent), transparent 55%)`;
  return (
    <div
      className="[perspective:1200px]"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onMouseLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative">
        {children}
        <motion.div
          aria-hidden
          style={{ backgroundImage: glare }}
          className="pointer-events-none absolute inset-0 rounded-2xl mix-blend-soft-light"
        />
      </motion.div>
    </div>
  );
}

export function Keyword({ children }: { children: ReactNode }) {
  return <span className="link-underline cursor-default font-medium text-foreground">{children}</span>;
}

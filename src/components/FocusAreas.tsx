"use client";
import { motion } from "framer-motion";
import { BarChart3, Brain, Bug, Eye, Globe, Network } from "lucide-react";
import Reveal, { SectionHeading } from "./Reveal";

const areas = [
  { icon: Brain, title: "Machine & Deep Learning", text: "Designing and training models in PyTorch and TensorFlow, from ensembles to reinforcement learning and attention-based forecasters.", span: "md:col-span-2", tint: "from-violet-500/20" },
  { icon: Eye, title: "Computer Vision", text: "Efficient CNN architectures that run fast on real hardware, not just on paper.", span: "", tint: "from-cyan-500/20" },
  { icon: BarChart3, title: "Data Science", text: "Turning millions of messy records into clean, visual, statistical insight with Python and R.", span: "", tint: "from-emerald-500/20" },
  { icon: Globe, title: "Full-Stack Web", text: "Shipping real apps with FastAPI, PHP, PostgreSQL and MySQL, deployed on Vercel and Render.", span: "", tint: "from-sky-500/20" },
  { icon: Bug, title: "Software Quality", text: "Pytest and Selenium testing, and ML-driven test case prioritization research.", span: "", tint: "from-amber-500/20" },
  { icon: Network, title: "Computer Networking", text: "TCP/IP, subnetting, LAN/WAN design, DNS and DHCP, simulated in Cisco Packet Tracer.", span: "md:col-span-2", tint: "from-fuchsia-500/20" },
];

export default function FocusAreas() {
  return (
    <section id="focus" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="02. what i do" title="Where I spend my time" />
      <div className="grid gap-4 md:grid-cols-4">
        {areas.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.06} className={a.span}>
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className={`group relative h-full overflow-hidden rounded-3xl border border-border bg-gradient-to-br ${a.tint} to-transparent bg-card p-7`}
            >
              <div className="absolute -right-10 -top-10 size-40 rounded-full bg-accent/10 blur-2xl transition-transform duration-500 group-hover:scale-150" />
              <div className="relative grid size-12 place-items-center rounded-2xl border border-border bg-bg/70 text-accent shadow-sm transition group-hover:rotate-[-6deg] group-hover:scale-110">
                <a.icon className="size-6" />
              </div>
              <h3 className="relative mt-5 text-lg font-semibold">{a.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted">{a.text}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon, XIcon } from "./Icons";
import { profile } from "@/data/profile";

export default function Socials({ className = "" }: { className?: string }) {
  const items = [
    profile.socials.github && { href: profile.socials.github, label: "GitHub", Icon: GithubIcon },
    profile.socials.linkedin && { href: profile.socials.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
    profile.socials.twitter && { href: profile.socials.twitter, label: "X", Icon: XIcon },
    profile.email && { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
  ].filter(Boolean) as { href: string; label: string; Icon: React.ComponentType<{ className?: string }> }[];

  return (
    <div className={`flex gap-3 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
          className="grid size-10 place-items-center rounded-full border border-border bg-card/60 text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">
          <Icon className="size-[18px]" />
        </a>
      ))}
    </div>
  );
}

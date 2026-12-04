import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Research from "@/components/Research";
import FocusAreas from "@/components/FocusAreas";
import GitHubActivity from "@/components/GitHubActivity";
import CommandMenu from "@/components/CommandMenu";
import BackToTop from "@/components/BackToTop";
import Arcade from "@/components/Arcade";
import SignalHunter from "@/components/game/SignalHunter";
import Intro from "@/components/Intro";
import Cursor from "@/components/Cursor";
import FloatingPlay from "@/components/FloatingPlay";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import ScrollProgress from "@/components/ScrollProgress";
import Spotlight from "@/components/Spotlight";

export default function Home() {
  return (
    <>
      <Intro />
      <Cursor />
      <SignalHunter />
      <FloatingPlay />
      <ScrollProgress />
      <Spotlight />
      <Nav />
      <CommandMenu />
      <BackToTop />
      <main>
        <Hero />
        <About />
        <FocusAreas />
        <Projects />
        <Research />
        <Skills />
        <GitHubActivity />
        <Experience />
        <Arcade />
        <Contact />
      </main>
    </>
  );
}

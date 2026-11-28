import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Compass, Flag, Gem } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { Counter } from "../components/Counter";

const pillars = [
  {
    icon: Flag,
    title: "Our mission",
    copy: "To equip clients with cutting-edge digital solutions that elevate their brand and services globally — and lead to real success.",
  },
  {
    icon: Compass,
    title: "Our vision",
    copy: "To be first in the world in providing comprehensive digital solutions that integrate creative ideas with the latest technology.",
  },
  {
    icon: Gem,
    title: "Our values",
    copy: "Innovative by default. Obsessed with quality. Honest in every dealing. Stronger when we collaborate.",
  },
];

const achievements = [
  { value: 150, suffix: "+", label: "Projects completed" },
  { value: 50, suffix: "+", label: "Team members" },
  { value: 100, suffix: "+", label: "Happy clients" },
  { value: 10, suffix: " yrs", label: "Years of experience" },
];

export function About() {
  return (
    <>
      <Navbar />
      <main>
        <section className="page-hero">
          <span className="hero-grid" aria-hidden="true" />
          <span className="hero-glow hero-glow--soft" aria-hidden="true" />
          <div className="container page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow--light">
                <span className="eyebrow-dot" aria-hidden="true" />
                About BDN
              </span>
              <h1 className="page-title">
                A digital studio built on <span className="grad-text">craft</span>.
              </h1>
              <p className="page-lead">
                We are a team of dedicated professionals committed to delivering
                top-notch solutions tailored to your needs — blending creative
                design with innovative technology.
              </p>
            </Reveal>
            <Reveal delay={0.12} className="page-hero-art">
              <img
                src="/static/bdnpage/images/bdn-02.png"
                alt="BDN identity"
                loading="lazy"
              />
            </Reveal>
          </div>
        </section>

        <section className="section">
          <div className="container about-story">
            <div>
              <SectionHeading
                kicker="Our story"
                title={<>Started by three developers. Still close to the work.</>}
              />
              <Reveal delay={0.08}>
                <p className="body-lg">
                  BDN specialises in digital solutions — website development,
                  software development and advertising. The company was founded
                  by three computer professionals who are passionate about their
                  work.
                </p>
                <p>
                  Our reason for existing is to blend creative design with
                  innovative technology to deliver the best result. That
                  expertise lets us offer solutions that suit you, using the best
                  and latest tools to boost your business.
                </p>
                <p>
                  We try to enhance the efficiency, productivity and capability
                  of businesses by delivering services above and beyond industry
                  values and customer expectations.
                </p>
                <div className="about-actions">
                  <Link to="/#contact" className="btn btn-primary">
                    Work with us <ArrowRight size={17} />
                  </Link>
                  <a
                    className="btn btn-ghost"
                    href="/static/bdnpage/pdf/bdn_profolio.pdf"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Company portfolio
                  </a>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.1} className="about-story-card">
              <img src="/static/bdnpage/images/bdn-04.png" alt="BDN monogram" loading="lazy" />
              <div>
                <span className="eyebrow eyebrow--plain">Est. 2015</span>
                <h3>Addis Ababa, Ethiopia</h3>
                <p>
                  Working with ambitious teams locally and internationally, from
                  first sketch to launch and beyond.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section section--muted">
          <div className="container">
            <SectionHeading
              kicker="What drives us"
              title={<>Mission, vision and the values in between.</>}
              align="center"
            />
            <div className="pillars-grid">
              {pillars.map((pillar, index) => (
                <Reveal key={pillar.title} delay={index * 0.08}>
                  <article className="pillar-card">
                    <span className="pillar-icon">
                      <pillar.icon size={22} strokeWidth={1.8} />
                    </span>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.copy}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section achievements">
          <div className="container">
            <SectionHeading
              kicker="Our achievements"
              title={<>Numbers we are proud to stand behind.</>}
              lead="Every project is a relationship. These are the ones that lasted."
            />
            <div className="stats-grid">
              {achievements.map((item) => (
                <div className="stat-block" key={item.label}>
                  <span className="stat-value">
                    <Counter value={item.value} suffix={item.suffix} />
                  </span>
                  <span className="stat-label">{item.label}</span>
                </div>
              ))}
            </div>
            <div className="cta-banner">
              <div>
                <span className="eyebrow eyebrow--plain">Next step</span>
                <h3>Have a brief, or just the beginning of one?</h3>
              </div>
              <Link to="/#contact" className="btn btn-primary">
                Start a conversation <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

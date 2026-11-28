import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Facebook,
  Instagram,
  Linkedin,
  Megaphone,
  PenTool,
  Quote,
  Sparkles,
} from "lucide-react";
import { api } from "../lib/api";
import type { HomeFeed, Package, Project } from "../lib/types";
import { HeroScene } from "../components/HeroScene";
import { FloatingGlassCards } from "../components/FloatingGlassCards";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Typewriter } from "../components/Typewriter";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { PackageCard } from "../components/PackageCard";
import { ProjectCard } from "../components/ProjectCard";
import { OrderModal } from "../components/OrderModal";
import { ProjectModal } from "../components/ProjectModal";
import { ContactSection } from "../components/ContactSection";
import { ScrollWorld } from "../components/ScrollWorld";
import { Counter } from "../components/Counter";

const services = [
  {
    icon: Code2,
    image: "/static/bdnpage/images/fullstack.svg",
    title: "Fullstack Development",
    copy: "Web platforms, dashboards and APIs engineered to stay fast, secure and easy to grow.",
    tags: ["React", "Django", "REST APIs"],
  },
  {
    icon: Megaphone,
    image: "/static/bdnpage/images/digital.svg",
    title: "Digital Marketing",
    copy: "Search, social and paid campaigns that build reach — and turn that reach into revenue.",
    tags: ["SEO", "Social", "PPC"],
  },
  {
    icon: PenTool,
    image: "/static/bdnpage/images/graphics.svg",
    title: "Graphics Design",
    copy: "Identity systems and visuals that stay recognisable across every screen and surface.",
    tags: ["Branding", "Guidelines", "Print"],
  },
];

const stats = [
  { value: 150, suffix: "+", label: "Projects delivered" },
  { value: 100, suffix: "+", label: "Happy clients" },
  { value: 10, suffix: " yrs", label: "Of craft" },
];

const marqueeWords = [
  "Brand identity",
  "Web development",
  "Product design",
  "SEO",
  "Social media",
  "E-commerce",
  "Content",
  "Strategy",
];

function FeedSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skeleton-grid" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <span className="skeleton-line skeleton-line--short" />
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-line--mid" />
        </div>
      ))}
    </div>
  );
}

export function Home() {
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [orderPackage, setOrderPackage] = useState<Package | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState("All");
  const reduced = useReducedMotion();

  useEffect(() => {
    let alive = true;
    api
      .home()
      .then((data) => {
        if (alive) setFeed(data);
      })
      .catch((loadError: unknown) => {
        if (alive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Live content could not be loaded.",
          );
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const projectFilters = useMemo(() => {
    const categories = new Set<string>();
    feed?.projects.forEach((project) => {
      if (project.category) categories.add(project.category);
    });
    return ["All", ...Array.from(categories)];
  }, [feed]);

  const visibleProjects = useMemo(() => {
    if (!feed) return [];
    const list =
      filter === "All"
        ? feed.projects
        : feed.projects.filter((project) => project.category === filter);
    return list.slice(0, 6);
  }, [feed, filter]);

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <span className="hero-grid" aria-hidden="true" />
          <span className="hero-glow" aria-hidden="true" />
          <div className="container hero-inner">
            <motion.div
              className="hero-copy"
              initial={reduced ? false : "hidden"}
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
              }}
            >
              <motion.span
                className="hero-kicker"
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.7 } },
                }}
              >
                <span className="status-dot" aria-hidden="true" />
                Your digital studio
              </motion.span>

              <motion.h1
                className="hero-title"
                variants={{
                  hidden: { opacity: 0, y: 26 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
              >
                Digital solutions that make brands{" "}
                <span className="grad-text">unforgettable</span>.
              </motion.h1>

              <motion.p
                className="hero-sub"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
                }}
              >
                We design and build{" "}
                <Typewriter
                  words={[
                    "websites",
                    "brand identities",
                    "growth campaigns",
                    "software products",
                  ]}
                />{" "}
                for teams with something worth saying.
              </motion.p>

              <motion.div
                className="hero-actions"
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
                }}
              >
                <Link className="btn btn-primary" to="/projects">
                  Explore our work <ArrowRight size={18} />
                </Link>
                <Link className="btn btn-on-dark" to="/#contact">
                  Start a project
                </Link>
              </motion.div>

              <motion.dl
                className="hero-stats"
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { duration: 0.9 } },
                }}
              >
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </dd>
                  </div>
                ))}
              </motion.dl>
            </motion.div>

            <motion.div
              className="hero-visual"
              initial={reduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            >
              <HeroScene />
              <FloatingGlassCards />
            </motion.div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...marqueeWords, ...marqueeWords].map((word, index) => (
              <span className="marquee-item" key={`${word}-${index}`}>
                {word}
                <Sparkles size={14} className="marquee-star" />
              </span>
            ))}
          </div>
        </div>

        <ScrollWorld />

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <Reveal className="about-visual">
              <div className="about-card">
                <img
                  src="/static/bdnpage/images/bdn-03.png"
                  alt="BDN brand mark"
                  className="about-mark"
                  loading="lazy"
                />
                <div className="about-card-grid" aria-hidden="true" />
              </div>
              <div className="about-chip about-chip--one">
                <strong>3</strong>
                <span>specialists, one studio</span>
              </div>
              <div className="about-chip about-chip--two">
                <span className="status-dot" />
                Since 2015
              </div>
            </Reveal>

            <div className="about-copy">
              <SectionHeading
                kicker="About us"
                title={<>Built to blend creative design with engineering.</>}
              />
              <Reveal delay={0.1}>
                <p className="body-lg">
                  BDN was founded by three computer professionals with a shared
                  belief: the best digital work is where sharp design meets
                  solid technology. We help businesses launch, look the part and
                  grow with intent.
                </p>
                <p>
                  From our base in Addis Ababa we partner with local and
                  international teams on brand systems, full-stack products and
                  campaigns built to be measured.
                </p>
                <div className="about-actions">
                  <Link className="btn btn-primary" to="/about">
                    More about BDN <ArrowUpRight size={17} />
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
          </div>
        </section>

        <section className="section section--muted" id="services">
          <div className="container">
            <div className="section-topline">
              <SectionHeading
                kicker="Services"
                title={<>Three disciplines. One partner.</>}
                lead="Everything you need to show up clearly and compete online, without coordinating five different vendors."
              />
            </div>
            <div className="services-grid">
              {services.map((service, index) => (
                <Reveal key={service.title} delay={index * 0.08}>
                  <article className="service-card">
                    <div className="service-top">
                      <span className="service-index">0{index + 1}</span>
                      <span className="service-icon">
                        <service.icon size={22} strokeWidth={1.8} />
                      </span>
                    </div>
                    <img
                      className="service-art"
                      src={service.image}
                      alt=""
                      loading="lazy"
                    />
                    <h3>{service.title}</h3>
                    <p>{service.copy}</p>
                    <ul className="service-tags">
                      {service.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="packages">
          <div className="container">
            <SectionHeading
              kicker="Packages"
              title={<>Pick a starting point. Shape it later.</>}
              lead="Every package is a real scope, not a teaser. Order one directly, or build your own combination of features."
              align="center"
            />

            {error && (
              <div className="notice" role="alert">
                <strong>Content unavailable.</strong> {error}
                <button type="button" onClick={() => window.location.reload()}>
                  Retry
                </button>
              </div>
            )}

            {!feed && !error && (
              <>
                <FeedSkeleton rows={3} />
                <FeedSkeleton rows={4} />
              </>
            )}

            {feed && (
              <>
                <div className="categories-grid">
                  {feed.categories.map((category, index) => (
                    <Reveal key={category.id} delay={index * 0.07}>
                      <article className="category-card">
                        <span className="category-icon">
                          {category.image ? (
                            <img src={category.image} alt="" loading="lazy" />
                          ) : (
                            <Sparkles size={24} />
                          )}
                        </span>
                        <div>
                          <h3>{category.name}</h3>
                          <p>{category.description}</p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>

                <div className="packages-grid">
                  {feed.packages.map((pkg, index) => (
                    <PackageCard
                      key={pkg.id}
                      pkg={pkg}
                      index={index}
                      onOrder={setOrderPackage}
                    />
                  ))}
                </div>

                <div className="packages-foot">
                  <p>Need something that does not fit a box?</p>
                  <Link to="/customize" className="btn btn-ghost">
                    Build a custom package <ArrowRight size={17} />
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="section section--muted" id="projects">
          <div className="container">
            <div className="section-topline section-topline--split">
              <SectionHeading
                kicker="Selected work"
                title={<>Proof, not promises.</>}
                lead="A few recent builds and identities. Open any card for the story behind it."
              />
              <Link to="/projects" className="text-link">
                All projects <ArrowUpRight size={16} />
              </Link>
            </div>

            {!feed && !error && <FeedSkeleton rows={3} />}

            {feed && (
              <>
                <div className="filters" role="tablist" aria-label="Filter projects">
                  {projectFilters.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={filter === category}
                      className={`filter-chip ${filter === category ? "is-active" : ""}`}
                      onClick={() => setFilter(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="projects-grid">
                  {visibleProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onOpen={setActiveProject}
                    />
                  ))}
                </div>

                {visibleProjects.length === 0 && (
                  <p className="empty-state">No projects in this category yet.</p>
                )}
              </>
            )}
          </div>
        </section>

        <section className="section team-section" id="team">
          <div className="container">
            <SectionHeading
              kicker="Here we are"
              title={<>The people doing the work.</>}
              lead="No account layers, no hand-offs to a mystery team. You work with the people building it."
              align="center"
            />

            {!feed && !error && <FeedSkeleton rows={3} />}

            {feed && (
              <div className="team-grid">
                {feed.personnel.map((person, index) => {
                  const socials = [
                    {
                      key: "facebook",
                      href: person.facebook || "https://facebook.com",
                      label: "Facebook",
                      Icon: Facebook,
                    },
                    {
                      key: "instagram",
                      href: person.instagram || "https://instagram.com",
                      label: "Instagram",
                      Icon: Instagram,
                    },
                    {
                      key: "linkedin",
                      href: person.linkedin || "https://linkedin.com",
                      label: "LinkedIn",
                      Icon: Linkedin,
                    },
                  ];

                  return (
                    <Reveal key={person.id} delay={index * 0.08}>
                      <article className="team-card team-card--glass">
                        <div className="team-photo">
                          {person.image ? (
                            <img src={person.image} alt={person.name} loading="lazy" />
                          ) : (
                            <span className="avatar-fallback">
                              {person.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)}
                            </span>
                          )}
                          <div className="team-socials">
                            {socials.map(({ key, href, label, Icon }) => (
                              <a
                                key={key}
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                className="team-social"
                                aria-label={`${person.name} on ${label}`}
                                title={label}
                              >
                                <Icon size={15} />
                              </a>
                            ))}
                          </div>
                        </div>
                        <h3>{person.name}</h3>
                        <p className="team-role">{person.position}</p>
                        <p className="team-location">{person.location}</p>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="section section--muted" id="testimonials">
          <div className="container">
            <SectionHeading
              kicker="Testimonials"
              title={<>Kind words from the other side of the table.</>}
              align="center"
            />
            {!feed && !error && <FeedSkeleton rows={2} />}
            {feed && (
              <div className="testimonials-grid">
                {feed.testimonials.map((testimonial, index) => (
                  <Reveal key={testimonial.id} delay={index * 0.08}>
                    <figure className="testimonial-card">
                      <Quote size={26} className="quote-mark" aria-hidden="true" />
                      <blockquote>{testimonial.testimonial}</blockquote>
                      <figcaption>
                        {testimonial.image ? (
                          <img
                            src={testimonial.image}
                            alt=""
                            className="testimonial-avatar"
                            loading="lazy"
                          />
                        ) : (
                          <span className="avatar-fallback avatar-fallback--sm">
                            {testimonial.person.slice(0, 1)}
                          </span>
                        )}
                        <span>
                          <strong>{testimonial.person}</strong>
                          <span>{testimonial.position}</span>
                        </span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>

        <ContactSection />
      </main>

      <Footer />
      <OrderModal pkg={orderPackage} onClose={() => setOrderPackage(null)} />
      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </>
  );
}

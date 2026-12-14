"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  Globe2,
  Layers3,
  Menu,
  Search,
  Sparkles,
  Wrench,
  X
} from "lucide-react";

type Resource = {
  name: string;
  description: string;
  url: string;
  category: string;
  label: string;
  featured?: boolean;
  affiliate?: boolean;
};

const resources: Resource[] = [
  {
    name: "Online Tools Forge",
    description: "A collection of handy browser-based tools for everyday tasks.",
    url: "https://onlinetoolsforge.com/en/",
    category: "Online Tools",
    label: "Free resource",
    featured: true
  },
  {
    name: "Fliki",
    description: "Turn written ideas into videos with AI voices and visuals.",
    url: "https://fliki.ai/?via=MASSIVERESOURCES",
    category: "AI Tools",
    label: "AI video",
    featured: true,
    affiliate: true
  },
  {
    name: "ChatGPT",
    description: "An AI assistant for writing, learning, brainstorming and more.",
    url: "https://chatgpt.com/",
    category: "AI Tools",
    label: "AI assistant"
  },
  {
    name: "Canva",
    description: "Create social posts, presentations, flyers and visual designs.",
    url: "https://www.canva.com/",
    category: "Design",
    label: "Design"
  },
  {
    name: "Google Gemini",
    description: "Explore Google's AI assistant for research, ideas and productivity.",
    url: "https://gemini.google.com/",
    category: "AI Tools",
    label: "AI assistant"
  },
  {
    name: "Perplexity",
    description: "An AI-powered answer engine for exploring questions and sources.",
    url: "https://www.perplexity.ai/",
    category: "AI Tools",
    label: "Research"
  },
  {
    name: "Photopea",
    description: "Edit images in your browser with a powerful graphics editor.",
    url: "https://www.photopea.com/",
    category: "Design",
    label: "Image editor"
  },
  {
    name: "Remove.bg",
    description: "Remove image backgrounds quickly with an online tool.",
    url: "https://www.remove.bg/",
    category: "Design",
    label: "Image tool"
  },
  {
    name: "Google Drive",
    description: "Store, organise and share files in the cloud.",
    url: "https://drive.google.com/",
    category: "Productivity",
    label: "Cloud storage"
  },
  {
    name: "Notion",
    description: "Organise notes, projects, tasks and knowledge in one workspace.",
    url: "https://www.notion.com/",
    category: "Productivity",
    label: "Workspace"
  },
  {
    name: "Fiverr",
    description: "Find freelance services across creative and professional categories.",
    url: "https://www.fiverr.com/",
    category: "Digital Opportunities",
    label: "Freelance marketplace"
  },
  {
    name: "Google Trends",
    description: "Explore search interest and discover topics people are looking for.",
    url: "https://trends.google.com/",
    category: "Research",
    label: "Trend research"
  }
];

const categories = [
  { name: "All Resources", icon: Compass },
  { name: "AI Tools", icon: Bot },
  { name: "Online Tools", icon: Wrench },
  { name: "Design", icon: Layers3 },
  { name: "Productivity", icon: CheckCircle2 },
  { name: "Research", icon: FileText },
  { name: "Digital Opportunities", icon: BriefcaseBusiness }
];

const categoryDescriptions = [
  "Discover practical AI assistants and creative tools.",
  "Useful websites that make everyday tasks easier.",
  "Design, edit and create visual content.",
  "Work smarter and keep your projects organised.",
  "Find information, insights and useful discoveries.",
  "Explore platforms and ideas for digital work."
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Resources");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredResources = useMemo(() => {
    const term = search.trim().toLowerCase();
    return resources.filter((resource) => {
      const matchesCategory =
        activeCategory === "All Resources" ||
        resource.category === activeCategory;
      const matchesSearch =
        !term ||
        `${resource.name} ${resource.description} ${resource.category} ${resource.label}`
          .toLowerCase()
          .includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const featuredResources = resources.filter((resource) => resource.featured);

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        Your shortcut to useful websites, AI tools and digital discoveries
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="Massive Resources home">
          <span className="brand-mark"><Layers3 size={22} /></span>
          <span>MASSIVE <b>RESOURCES</b></span>
        </a>
        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={menuOpen ? "main-nav open" : "main-nav"}>
          <a href="#explore" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="nav-telegram" href="https://t.me/massiveresources" target="_blank" rel="noreferrer">
            Join Telegram <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={15} /> DISCOVER. LEARN. CREATE. GROW.</div>
          <h1>Your gateway to the <span>best of the internet.</span></h1>
          <p className="hero-description">
            Explore useful websites, powerful AI tools, free resources and digital opportunities — carefully brought together in one place.
          </p>
          <div className="hero-search">
            <Search size={20} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveCategory("All Resources");
              }}
              placeholder="Search tools, websites and resources..."
              aria-label="Search resources"
            />
            {search && (
              <button className="clear-search" onClick={() => setSearch("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
            <a href="#explore" className="search-submit" aria-label="View search results">
              <ArrowRight size={19} />
            </a>
          </div>
          <div className="hero-proof">
            <span><CheckCircle2 size={15} /> Useful discoveries</span>
            <span><Globe2 size={15} /> Worldwide access</span>
            <span><Sparkles size={15} /> Updated finds</span>
          </div>
        </div>
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-floating-card">
          <div className="floating-icon"><Bot size={23} /></div>
          <div><strong>Explore smarter</strong><small>Tools for your next big idea</small></div>
          <Sparkles className="floating-sparkle" size={18} />
        </div>
      </section>

      <section className="stats-strip" aria-label="Directory highlights">
        <div><strong>{resources.length}+</strong><span>Curated resources</span></div>
        <div><strong>7</strong><span>Discovery categories</span></div>
        <div><strong>One place</strong><span>Endless possibilities</span></div>
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">HAND-PICKED DISCOVERIES</div>
            <h2>Featured resources</h2>
            <p>A few useful places worth exploring first.</p>
          </div>
          <a className="text-link" href="#explore">Explore directory <ArrowRight size={16} /></a>
        </div>
        <div className="featured-grid">
          {featuredResources.map((resource, index) => (
            <a
              className={`featured-card featured-card-${index + 1}`}
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              key={resource.name}
            >
              <div className="featured-card-top">
                <span className="featured-label"><Sparkles size={13} /> FEATURED</span>
                <ArrowUpRight size={19} />
              </div>
              <div className="featured-symbol">{index === 0 ? <Wrench size={27} /> : <Bot size={27} />}</div>
              <h3>{resource.name}</h3>
              <p>{resource.description}</p>
              <span className="featured-visit">Explore resource <ArrowRight size={15} /></span>
            </a>
          ))}
        </div>
      </section>

      <section className="section categories-section" id="categories">
        <div className="section-heading">
          <div>
            <div className="section-kicker">BROWSE BY INTEREST</div>
            <h2>Explore categories</h2>
            <p>Find the right resource for what you want to do.</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.slice(1).map((category, index) => {
            const Icon = category.icon;
            return (
              <button
                className="category-card"
                key={category.name}
                onClick={() => {
                  setActiveCategory(category.name);
                  setSearch("");
                  document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span className="category-icon"><Icon size={21} /></span>
                <span className="category-name">{category.name}</span>
                <span className="category-description">{categoryDescriptions[index]}</span>
                <ArrowUpRight className="category-arrow" size={17} />
              </button>
            );
          })}
        </div>
      </section>

      <section className="section directory-section" id="explore">
        <div className="section-heading directory-heading">
          <div>
            <div className="section-kicker">THE RESOURCE DIRECTORY</div>
            <h2>Find your next favourite tool</h2>
            <p>Search the collection or choose a category to narrow it down.</p>
          </div>
          <span className="result-count">{filteredResources.length} results</span>
        </div>

        <div className="directory-controls">
          <div className="directory-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the directory..."
              aria-label="Search directory"
            />
          </div>
          <div className="filter-links">
            {categories.map((category) => (
              <button
                key={category.name}
                className={activeCategory === category.name ? "filter-chip active" : "filter-chip"}
                onClick={() => setActiveCategory(category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {filteredResources.length > 0 ? (
          <div className="resource-grid">
            {filteredResources.map((resource) => (
              <article className="resource-card" key={resource.name}>
                <div className="resource-card-top">
                  <span className="resource-category">{resource.category}</span>
                  <span className="resource-icon">
                    {resource.category === "AI Tools" ? <Bot size={21} /> :
                     resource.category === "Design" ? <Layers3 size={21} /> :
                     resource.category === "Digital Opportunities" ? <BriefcaseBusiness size={21} /> :
                     resource.category === "Research" ? <Globe2 size={21} /> :
                     resource.category === "Productivity" ? <Code2 size={21} /> : <Wrench size={21} />}
                  </span>
                </div>
                <h3>{resource.name}</h3>
                <p>{resource.description}</p>
                <div className="resource-card-bottom">
                  <span className="resource-label">{resource.label}</span>
                  <a href={resource.url} target="_blank" rel="noreferrer" aria-label={`Visit ${resource.name}`}>
                    Visit website <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={30} />
            <h3>No resources found</h3>
            <p>Try another search term or select a different category.</p>
            <button onClick={() => { setSearch(""); setActiveCategory("All Resources"); }}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="telegram-banner" id="about">
        <div className="telegram-decoration"><Globe2 size={76} /></div>
        <div className="telegram-copy">
          <div className="section-kicker">STAY IN THE LOOP</div>
          <h2>Good discoveries are better when shared.</h2>
          <p>Join the MASSIVE RESOURCES Telegram community for useful websites, AI tools, digital finds and fresh ideas.</p>
        </div>
        <a href="https://t.me/massiveresources" target="_blank" rel="noreferrer" className="telegram-button">
          Join our Telegram <ArrowUpRight size={17} />
        </a>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark"><Layers3 size={20} /></span>
          <span>MASSIVE <b>RESOURCES</b></span>
        </a>
        <p>Your Gateway to the Best of the Internet.</p>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MASSIVE RESOURCES. All rights reserved.</span>
          <a href="https://t.me/massiveresources" target="_blank" rel="noreferrer">Telegram community <ArrowUpRight size={13} /></a>
        </div>
      </footer>
    </main>
  );
}

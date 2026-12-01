import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import NavbarPublic from "../../components/NavbarPublic";
import FooterPublic from "../../components/FooterPublic";

const NOTES = [
  {
    id: 1,
    category: "Getting started",
    title: "A no-drama way to split a group dinner",
    summary: "A simple routine for adding the bill, choosing the people who shared it and keeping the total visible.",
    read: "3 min",
    tone: "note-peach",
  },
  {
    id: 2,
    category: "Roommates",
    title: "Shared home costs, without the spreadsheet",
    summary: "Keep recurring household spending in one group and make the occasional grocery run easy to find.",
    read: "4 min",
    tone: "note-sage",
  },
  {
    id: 3,
    category: "Trips",
    title: "A better way to remember who paid",
    summary: "Add costs as they happen, choose who took part and let the running balance do the bookkeeping.",
    read: "3 min",
    tone: "note-blue",
  },
  {
    id: 4,
    category: "Getting started",
    title: "Equal, exact or percentage: which split?",
    summary: "Use an even split for shared costs, exact amounts for different orders, and percentages when shares are agreed in advance.",
    read: "2 min",
    tone: "note-yellow",
  },
];

const CATEGORIES = ["All notes", "Getting started", "Roommates", "Trips"];

const BlogPage = () => {
  const [activeCategory, setActiveCategory] = useState("All notes");
  const [search, setSearch] = useState("");

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return NOTES.filter((note) => {
      const inCategory = activeCategory === "All notes" || note.category === activeCategory;
      const matchesSearch = !query || `${note.title} ${note.summary} ${note.category}`.toLowerCase().includes(query);
      return inCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  return (
    <>
      <Helmet>
        <title>Notes on sharing — SplitDash</title>
        <meta name="description" content="Practical notes on splitting shared expenses with friends, family and roommates." />
      </Helmet>
      <div className="site-shell">
        <NavbarPublic />
        <main className="notes-page">
          <header className="notes-heading">
            <span className="eyebrow">THE SPLITDASH NOTEBOOK</span>
            <h1>Small notes for<br /><span>sharing life well.</span></h1>
            <p>Practical ideas for trips, homes and the everyday costs in between.</p>
          </header>
          <section className="notes-tools" aria-label="Filter notes">
            <div className="note-filters">
              {CATEGORIES.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`note-filter ${activeCategory === category ? "active" : ""}`}
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                </button>
              ))}
            </div>
            <label className="note-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Find a note"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search notes"
              />
            </label>
          </section>
          <section className="notes-grid" aria-live="polite">
            {visibleNotes.length ? visibleNotes.map((note, index) => (
              <article className={`note-card ${note.tone}`} key={note.id}>
                <div className="note-card-meta">
                  <span>{note.category}</span><span>{note.read} read</span>
                </div>
                <div className="note-illustration" aria-hidden="true">
                  <span className="note-shape note-shape-one" />
                  <span className="note-shape note-shape-two" />
                  <span className="note-shape note-shape-three" />
                  <span className="note-shape-copy">SPLIT<br />IT EASY</span>
                </div>
                <h2>{note.title}</h2>
                <p>{note.summary}</p>
                <Link to="/how-it-works" className="note-link">See the guide <ArrowRight size={15} /></Link>
                <span className="note-index">0{index + 1}</span>
              </article>
            )) : (
              <div className="notes-empty">
                <span>No notes match that search.</span>
                <button type="button" onClick={() => { setSearch(""); setActiveCategory("All notes"); }}>Clear filters</button>
              </div>
            )}
          </section>
          <section className="notes-bottom">
            <span className="eyebrow">THE GROUP CHAT IS WAITING</span>
            <h2>Make room for the fun part.</h2>
            <Link to="/login" className="button-primary">Start a group <ArrowRight size={16} /></Link>
          </section>
        </main>
        <FooterPublic />
      </div>
    </>
  );
};

export default BlogPage;

import React from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, HeartHandshake, LockKeyhole, Sparkles } from "lucide-react";
import NavbarPublic from "../../components/NavbarPublic";
import FooterPublic from "../../components/FooterPublic";
import founderImg from "../../assets/founder.png";

const AboutPage = () => (
  <>
    <Helmet>
      <title>Our story — SplitDash</title>
      <meta name="description" content="Why SplitDash exists: to make shared expenses easier, clearer and less awkward." />
    </Helmet>
    <div className="site-shell">
      <NavbarPublic />
      <main className="story-page">
        <section className="story-intro">
          <span className="eyebrow">A SMALL IDEA, SHARED</span>
          <h1>Because splitting a bill<br /><span>shouldn’t split the mood.</span></h1>
          <p>Shared plans are the good stuff. Keeping a mental note of who paid for what? Not so much.</p>
        </section>

        <section className="story-note">
          <div className="story-note-mark">“</div>
          <div>
            <p>SplitDash started with a familiar little friction: a group has a great time, the costs pile up, and someone ends up doing all the math in their head.</p>
            <p>It’s a simple tool for putting those numbers in one shared place. Add the expense, choose how to split it, and let the balances stay visible to everyone.</p>
          </div>
        </section>

        <section className="values-grid" aria-label="What guides SplitDash">
          <article className="value-card">
            <span className="value-icon"><HeartHandshake size={20} /></span>
            <h2>People before paperwork</h2>
            <p>Expense tracking should fit around a trip or a household, not turn into another project.</p>
          </article>
          <article className="value-card">
            <span className="value-icon value-icon-sand"><LockKeyhole size={20} /></span>
            <h2>Clear by design</h2>
            <p>See who paid, who’s included and what’s outstanding in the same place.</p>
          </article>
          <article className="value-card">
            <span className="value-icon value-icon-blue"><Sparkles size={20} /></span>
            <h2>Simple enough to share</h2>
            <p>Bring people into a group with a link, and choose whether it’s view-only or editable.</p>
          </article>
        </section>

        <section className="founder-story">
          <div className="founder-portrait">
            <img src={founderImg} alt="SplitDash founder Nandkishor Kumar Pandit" loading="lazy" />
          </div>
          <div className="founder-copy">
            <span className="eyebrow">BUILT BY NANDKISHOR</span>
            <h2>A practical fix for a very ordinary problem.</h2>
            <p>Hi, I’m Nandkishor. I built SplitDash to make it easier for friends and roommates to keep shared expenses straight without taking the fun out of getting together.</p>
            <p>It’s an independent project, still growing with the people who use it.</p>
            <a href="https://github.com/nandkishor008" target="_blank" rel="noreferrer" className="text-link">Find me on GitHub <ArrowRight size={15} /></a>
          </div>
        </section>

        <section className="story-cta">
          <div>
            <span className="eyebrow">YOUR GROUP, YOUR CALL</span>
            <h2>Ready to make the math disappear?</h2>
          </div>
          <Link to="/login" className="button-primary">Start a group <ArrowRight size={16} /></Link>
        </section>
      </main>
      <FooterPublic />
    </div>
  </>
);

export default AboutPage;

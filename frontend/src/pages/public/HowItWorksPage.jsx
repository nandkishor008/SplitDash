import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowRight,
  BadgeIndianRupee,
  Check,
  CircleCheck,
  Home,
  Link2,
  MessageCircle,
  Mic,
  ReceiptText,
  UserRoundPlus,
  UsersRound,
  Utensils,
} from "lucide-react";
import NavbarPublic from "../../components/NavbarPublic";
import FooterPublic from "../../components/FooterPublic";

const steps = [
  {
    number: "01",
    title: "Start with a group",
    description: "Sign in, add a few people and make a group for the plan you share. A weekend away, your flat, a long-running dinner club.",
    label: "ONE GROUP, ONE PLACE",
    icon: <UsersRound size={16} />,
    visual: "group",
  },
  {
    number: "02",
    title: "Add it by chat",
    description: "Type or speak the cost, or use the form. The assistant asks for missing details and lets you review the expense before saving.",
    label: "CHAT, VOICE OR FORM",
    icon: <ReceiptText size={16} />,
    visual: "expense",
  },
  {
    number: "03",
    title: "Choose a fair split",
    description: "Split evenly for shared costs, enter exact shares when orders differ, or use percentages when that’s what you agreed.",
    label: "YOUR SPLIT, YOUR CALL",
    icon: <BadgeIndianRupee size={16} />,
    visual: "split",
  },
  {
    number: "04",
    title: "Share the live picture",
    description: "Copy the group link or share it directly with friends. Keep access view-only, or let guests add expenses too.",
    label: "EVERYONE IN THE LOOP",
    icon: <Link2 size={16} />,
    visual: "share",
  },
  {
    number: "05",
    title: "Settle when you’re ready",
    description: "See the category spending chart and who owes whom without doing the sums yourself. Record a payment when it happens and the group balance updates.",
    label: "CHARTS AND CLEAR BALANCES",
    icon: <CircleCheck size={16} />,
    visual: "settle",
  },
];

const GuideArtwork = ({ visual }) => {
  if (visual === "group") {
    return (
      <div className="guide-window">
        <div className="guide-window-bar"><span /><span /><span /><small>YOUR GROUPS</small></div>
        <div className="guide-group-feature">
          <div className="guide-feature-icon"><Home size={17} /></div>
          <span><small>MADE FOR THE PLAN</small><strong>Coast weekend</strong></span>
          <span className="guide-live-dot" />
        </div>
        <div className="guide-people-row">
          {["A", "M", "S", "R"].map((letter, index) => <span className={`friend-avatar avatar-${index}`} key={letter}>{letter}</span>)}
          <span className="guide-people-copy">You + 3 friends</span>
          <span className="guide-plus-icon"><UserRoundPlus size={14} /></span>
        </div>
        <div className="guide-group-footer"><span>4 people</span><span>Just getting started</span></div>
      </div>
    );
  }

  if (visual === "expense") {
    return (
      <div className="guide-window">
        <div className="guide-window-bar"><span /><span /><span /><small>CHAT OR FORM</small></div>
        <div className="guide-chat-message">
          <span><Mic size={13} /></span>
          <p>Cab ₹850, paid by Mira</p>
        </div>
        <div className="guide-chat-followup"><MessageCircle size={13} /><span>Who shared this cost?</span></div>
        <div className="guide-expense-amount">₹2,460<small>DINNER · FOOD & DRINKS</small></div>
        <div className="guide-expense-detail"><Utensils size={15} /><span>Dinner by the water</span><strong>₹2,460</strong></div>
        <div className="guide-expense-detail"><span className="guide-tiny-avatar">M</span><span>Paid by Mira</span><Check size={15} /></div>
        <div className="guide-expense-detail"><UsersRound size={15} /><span>Shared with 4 people</span><Check size={15} /></div>
      </div>
    );
  }

  if (visual === "split") {
    return (
      <div className="guide-window">
        <div className="guide-window-bar"><span /><span /><span /><small>HOW TO SPLIT</small></div>
        <div className="guide-split-total"><span>Dinner total</span><strong>₹2,460</strong></div>
        <div className="guide-split-options">
          <span className="guide-split-option active"><Check size={12} /> Evenly</span>
          <span className="guide-split-option">By amount</span>
          <span className="guide-split-option">By percent</span>
        </div>
        {["Alex", "Mira", "Sam", "Riya"].map((name, index) => (
          <div className="guide-split-row" key={name}>
            <span className={`friend-avatar avatar-${index}`}>{name[0]}</span>
            <span>{name}</span>
            <strong>₹615.00</strong>
          </div>
        ))}
      </div>
    );
  }

  if (visual === "share") {
    return (
      <div className="guide-window guide-share-window">
        <div className="guide-window-bar"><span /><span /><span /><small>GROUP LINK</small></div>
        <div className="guide-share-icon"><Link2 size={21} /></div>
        <strong>Coast weekend, together.</strong>
        <p>Let everyone see expenses and balances in real time.</p>
        <div className="guide-share-url"><span>splitdash.app/share/••••••••</span><Check size={14} /></div>
        <div className="guide-share-people"><span className="friend-avatar avatar-0">A</span><span className="friend-avatar avatar-1">M</span><span className="friend-avatar avatar-2">S</span><small>Ready to share</small></div>
      </div>
    );
  }

  return (
    <div className="guide-window">
      <div className="guide-window-bar"><span /><span /><span /><small>WHO PAYS WHOM?</small></div>
      <div className="guide-settle-kicker"><ArrowDownLeft size={14} /> SIMPLE SETTLEMENT</div>
      <div className="guide-settle-flow"><span className="friend-avatar avatar-2">S</span><div><strong>Sam</strong><small>pays</small></div><ArrowRight size={17} /><span className="friend-avatar avatar-0">A</span><div><strong>Alex</strong><small>gets back</small></div></div>
      <div className="guide-settle-amount">₹840.00<span>One clear transfer</span></div>
      <div className="guide-settled-banner"><CircleCheck size={15} /> The rest is all settled</div>
    </div>
  );
};

const HowItWorksPage = () => {
  const reduceMotion = useReducedMotion();
  return (
    <>
      <Helmet>
        <title>How SplitDash works</title>
        <meta name="description" content="Create a group, add shared expenses, choose a split and settle balances with SplitDash." />
      </Helmet>
      <div className="site-shell">
        <NavbarPublic />
        <main className="guide-page">
          <header className="guide-heading">
            <span className="eyebrow">A QUICK WALKTHROUGH</span>
            <h1>From “I’ll get this”<br /><span>to all squared up.</span></h1>
            <p>Five simple steps from the first shared expense to a clear balance.</p>
          </header>

          <div className="guide-progress">
            {steps.map((step) => <a href={`#step-${step.number}`} key={step.number}><span>{step.number}</span>{step.label}</a>)}
          </div>

          <div className="guide-list">
            {steps.map((step, index) => (
              <motion.article
                className={`guide-step ${index % 2 ? "guide-step-reverse" : ""}`}
                id={`step-${step.number}`}
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <div className="guide-copy">
                  <span className="guide-number">{step.number}</span>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                  <div className="guide-caption">{step.icon}{step.label}</div>
                </div>
                <div className={`guide-artwork guide-artwork-${step.visual}`} aria-label={step.label}>
                  <span className="guide-artwork-sun" />
                  <GuideArtwork visual={step.visual} />
                </div>
              </motion.article>
            ))}
          </div>

          <section className="guide-cta">
            <span className="eyebrow">SEE IT FOR YOURSELF</span>
            <h2>Try a sample group.<br />No account needed.</h2>
            <Link to="/demo" className="button-primary">Explore the demo <ArrowRight size={16} /></Link>
          </section>
        </main>
        <FooterPublic />
      </div>
    </>
  );
};

export default HowItWorksPage;

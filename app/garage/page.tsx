import Image from "next/image";
import type { Metadata } from "next";
import "./garage.css";

export const metadata: Metadata = {
  title: "CRF Garage | StreetSweeper Customs",
  description: "Build a CRF250L graphics kit, design a custom wrap, preview it on the bike and create print-ready artwork with StreetSweeper Customs.",
};

const ranges = [
  { name: "Ghostflame", image: "/kits/ghostflame-thumb.jpg", description: "Dark base. Hot lines. A graphic with movement." },
  { name: "Hauntwire", image: "/kits/hauntwire-thumb.jpg", description: "Layered detail for a sharper, more technical look." },
  { name: "Stormveil", image: "/kits/stormveil-thumb.jpg", description: "A high-contrast race treatment with a rough edge." },
  { name: "Rally", image: "/kits/rally-thumb.jpg", description: "A cleaner rally-inspired direction." },
];

const routes = [
  { number: "01", title: "Start with a design", description: "Choose an existing graphic direction, then personalise the panels, colours, number and name.", href: "/index.html", cta: "Open the kit builder", image: "/kits/ghostflame.jpg", alt: "Ghostflame CRF graphics design" },
  { number: "02", title: "Make your own", description: "Bring your own reference pictures into the Decal Studio, mix them into one wrap and turn the bike to inspect the result.", href: "/studio.html", cta: "Enter the Decal Studio", image: "/kits/hauntwire.jpg", alt: "Custom CRF graphic design example" },
  { number: "03", title: "Build your racewear", description: "Configure team garments, add rider names and numbers, and review the garment artwork before placing an order.", href: "/apparel.html", cta: "Open racewear", image: "/garment/jersey-front.jpg", alt: "Custom race jersey front mock-up" },
];

const steps = [
  { number: "01", title: "Choose your base", description: "Select a graphic direction or start with your own inspiration." },
  { number: "02", title: "Make it yours", description: "Adjust the artwork, colours, rider name and race number." },
  { number: "03", title: "Check the bike", description: "Use the existing CRF turntable and panel map to review the result." },
  { number: "04", title: "Order the file", description: "Create print-ready artwork. The download is released after payment confirmation." },
];

export default function GaragePage() {
  return (
    <main className="garage-page">
      <div className="garage-topline"><span>Independent motorcycle graphics</span><span>Slow everywhere. Stuck nowhere.</span></div>
      <header className="garage-header">
        <a className="garage-brand" href="/garage" aria-label="StreetSweeper Customs garage home">
          <Image src="/brand/wordmark.png" alt="StreetSweeper Customs" width={454} height={150} priority />
        </a>
        <nav className="garage-nav" aria-label="Main navigation">
          <a className="active" href="/garage">Garage</a><a href="/index.html">Graphics</a><a href="/studio.html">Decal Studio</a><a href="/apparel.html">Racewear</a><a href="#garage-setup">Setup</a>
        </nav>
        <a className="garage-nav-cta" href="/index.html">Build a kit <span>↗</span></a>
      </header>

      <section className="garage-hero" aria-labelledby="garage-hero-title">
        <div className="garage-hero-copy">
          <p className="garage-kicker"><span /> StreetSweeper Customs / CRF Garage</p>
          <h1 id="garage-hero-title">Make the bike yours.<br /><em>Down to the last panel.</em></h1>
          <p className="garage-hero-lede">Graphics, custom wraps and racewear for riders who want their bike to look like their own. Start with a design, build it out, and see it on the CRF before you order.</p>
          <div className="garage-actions"><a className="garage-button primary" href="/index.html">Build your graphics <span>↗</span></a><a className="garage-button secondary" href="/studio.html">Open the Decal Studio</a></div>
          <div className="garage-proof-points" aria-label="Product details">
            <div><strong>CRF250L</strong><span>2012–2020 geometry</span></div><div><strong>360°</strong><span>Bike preview</span></div><div><strong>SVG</strong><span>Print-ready artwork</span></div>
          </div>
        </div>
        <div className="garage-hero-art">
          <Image src="/kits/ghostflame.jpg" alt="StreetSweeper Customs Ghostflame CRF graphics design" fill priority sizes="(max-width: 860px) 100vw, 58vw" className="garage-hero-photo" />
          <div className="garage-hero-shade" />
          <div className="garage-image-label"><span>Garage file / 001</span><strong>Ghostflame</strong></div>
          <div className="garage-image-index">01 <i>/</i> 04</div>
        </div>
      </section>

      <section className="garage-service-strip" aria-label="How orders work">
        <div><span className="strip-mark">01</span><strong>Design it</strong><small>Choose or create your look</small></div>
        <div><span className="strip-mark">02</span><strong>Preview it</strong><small>Check the bike and panels</small></div>
        <div><span className="strip-mark">03</span><strong>Print it</strong><small>Take your file to a vinyl printer</small></div>
        <p>Graphics orders currently supply the digital print-ready file, not a printed vinyl kit.</p>
      </section>

      <section className="garage-section garage-routes" aria-labelledby="garage-routes-title">
        <div className="garage-section-head"><div><p className="garage-kicker"><span /> Find your way in</p><h2 id="garage-routes-title">Three ways to <em>build.</em></h2></div><p>Start with a ready-made direction, work from your own references, or put a full team kit together.</p></div>
        <div className="garage-route-grid">{routes.map((route) => (
          <article className="garage-route-card" key={route.number}>
            <a className="garage-route-image" href={route.href} aria-label={route.cta}><Image src={route.image} alt={route.alt} fill sizes="(max-width: 760px) 100vw, 33vw" /><span className="garage-route-number">{route.number}</span></a>
            <div className="garage-route-content"><h3>{route.title}</h3><p>{route.description}</p><a className="garage-text-link" href={route.href}>{route.cta} <span>↗</span></a></div>
          </article>
        ))}</div>
      </section>

      <section className="garage-section garage-range" aria-labelledby="garage-range-title">
        <div className="garage-section-head"><div><p className="garage-kicker"><span /> The graphic range</p><h2 id="garage-range-title">Pick a direction.<br /><em>Make it personal.</em></h2></div><a className="garage-text-link" href="/index.html">Explore the full builder <span>↗</span></a></div>
        <div className="garage-range-grid">{ranges.map((range, index) => (
          <a className="garage-range-card" href="/index.html" key={range.name}>
            <div className="garage-range-image"><Image src={range.image} alt={range.name + " CRF graphics range"} fill sizes="(max-width: 760px) 50vw, 25vw" /><span>0{index + 1}</span></div>
            <div className="garage-range-caption"><div><h3>{range.name}</h3><p>{range.description}</p></div><span className="garage-arrow">↗</span></div>
          </a>
        ))}</div>
      </section>

      <section className="garage-process" aria-labelledby="garage-process-title">
        <div className="garage-process-intro"><p className="garage-kicker"><span /> From first idea to finished file</p><h2 id="garage-process-title">A proper build.<br /><em>Not guesswork.</em></h2><p>The current builder uses mapped CRF panel geometry and a bike turntable. The artwork preview helps you inspect the design; the production file remains tied to the measured cut paths.</p><a className="garage-button primary" href="/index.html">Start a graphics build <span>↗</span></a></div>
        <div className="garage-steps">{steps.map((step) => <div className="garage-step" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.description}</p></div><b>↗</b></div>)}</div>
      </section>

      <section className="garage-section garage-setup" id="garage-setup" aria-labelledby="garage-setup-title">
        <div className="garage-section-head"><div><p className="garage-kicker"><span /> More from the garage</p><h2 id="garage-setup-title">The rest of the <em>setup.</em></h2></div><p>Useful build information, kept out of the way until you need it.</p></div>
        <div className="garage-setup-links"><a href="/mods.html"><span>01 / MODIFICATIONS</span><strong>Parts and build notes</strong><b>↗</b></a><a href="/ecu.html"><span>02 / ECU</span><strong>ECU template builder</strong><b>↗</b></a><a href="/sprockets.html"><span>03 / FINAL DRIVE</span><strong>Sprocket setup</strong><b>↗</b></a></div>
      </section>

      <section className="garage-racewear">
        <div className="garage-racewear-image"><Image src="/garment/jersey-back.jpg" alt="Custom racewear jersey artwork mock-up" fill sizes="(max-width: 760px) 100vw, 48vw" /></div>
        <div className="garage-racewear-copy"><p className="garage-kicker"><span /> Made for the crew</p><h2>One rider.<br /><em>Or the whole team.</em></h2><p>Build custom racewear with rider names, numbers and a clear order summary. Keep the whole crew on the same design.</p><a className="garage-button primary" href="/apparel.html">Build racewear <span>↗</span></a></div>
      </section>

      <section className="garage-faq" aria-labelledby="garage-faq-title">
        <div><p className="garage-kicker"><span /> Before you start</p><h2 id="garage-faq-title">A few things <em>worth knowing.</em></h2></div>
        <div className="garage-faq-items">
          <details><summary>Which model does the current graphics builder support?</summary><p>The present panel geometry is for the Honda CRF250L model years 2012–2020. Other model years and motorcycles need their own verified templates before orders are accepted.</p></details>
          <details><summary>Do you ship printed vinyl kits?</summary><p>The current graphics checkout delivers a print-ready digital file. You take that file to a vinyl printer. The storefront should not imply that printed kits are shipped by StreetSweeper Customs.</p></details>
          <details><summary>When do I receive the artwork?</summary><p>The download is made available after the payment provider confirms payment. A payment return page alone is not proof that payment cleared.</p></details>
          <details><summary>Can I request changes to a design?</summary><p>The Decal Studio lets you mix inspiration pictures into one wrap. Artwork approval and change requests remain part of the existing order workflow where applicable.</p></details>
        </div>
      </section>

      <footer className="garage-footer"><div><strong>StreetSweeper Customs</strong><span>Design it · Print it · Peel it</span></div><nav><a href="/index.html">Graphics</a><a href="/studio.html">Decal Studio</a><a href="/apparel.html">Racewear</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav><span>Independent custom graphics. Not affiliated with Honda.</span></footer>
    </main>
  );
}

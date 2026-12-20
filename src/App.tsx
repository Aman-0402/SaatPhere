import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { DEVELOPER, FUNCTIONS, LEVELS, PALETTES, PLACE } from "./site";
import { whatsappUrl } from "./logic.js";
import { photo, Pic, useFx, Words } from "./fx";
import { Band, Faq, Gallery, Steps } from "./sections";
import { href, page } from "./nav";
import { Marquee, Stats, useFlair } from "./flair";
import { Stage } from "./Stage";
import { Planner } from "./Planner";
import { Budget, Calls, Week } from "./Home";

const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE.mapQuery)}`;
const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question about planning a wedding.`);
const NAV = [["Home", ""], ["Plan", "plan/"], ["About", "about/"], ["Gallery", "gallery/"], ["Contact", "contact/"]] as const;
const current = { home: "", main: "plan/", about: "about/", gallery: "gallery/", contact: "contact/" }[page];
const PICTURES = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];
const STATS = [
  { label: "Functions we plan", to: FUNCTIONS.length },
  { label: "Colour themes", to: PALETTES.length },
  { label: "Budget styles", to: LEVELS.length },
  { label: "Team to call", to: 1 },
];
const WORDS = ["Baraat", "Haldi", "Mehendi", "Sangeet", "Varmala", "Phere", "Vidaai"];
const STEPS: [string, string][] = [["Plan it here", "Pick functions, guests and style. See the rough cost and your dates."], ["Send on WhatsApp", "The whole plan reaches the planner in one message."], ["Meet and confirm", "Visit, see samples and fix the price in writing."]];
export default function App() {
  useFx();
  useFlair();

  const Head = ({ title, text, image }: { title: string; text: string; image: string }) => (
    <section className="hero-photo flex min-h-[34svh] items-center bg-wine py-12 text-white [--shade:linear-gradient(90deg,var(--color-wine)_20%,color-mix(in_oklab,var(--color-wine)_65%,transparent)_70%,color-mix(in_oklab,var(--color-wine)_35%,transparent))]">
      <img src={photo(image)} alt="" fetchPriority="high" />
      <div className="wrap relative">
        <h1 className="font-display text-5xl font-bold leading-tight md:text-7xl"><Words text={title} /></h1>
        <p className="mt-3 max-w-xl text-lg text-white/85">{text}</p>
      </div>
    </section>
  );
  const band = <Band image="hero" title="Have a date in mind?"><a href={href("plan/")}>Plan your wedding</a></Band>;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-page">
        <div className="wrap flex items-center justify-between gap-3 py-3">
          <a href={href("")} className="font-display text-3xl font-bold text-wine">{PLACE.name}</a>
          <nav aria-label="Pages" className="hidden gap-6 font-bold md:flex">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)} aria-current={slug === current ? "page" : undefined} className="navlink">{label}</a>)}
          </nav>
          <a className="btn" href={href("plan/")}>Plan now</a>
        </div>
        <nav aria-label="Pages (phone)" className="wrap flex gap-5 overflow-x-auto pb-2 text-sm font-bold whitespace-nowrap md:hidden">
          {NAV.map(([label, slug]) => <a key={label} href={href(slug)} aria-current={slug === current ? "page" : undefined} className="navlink">{label}</a>)}
        </nav>
      </header>

      <main>
        {page === "home" && (
          <>
            <Stage>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-zari md:tracking-[0.25em]">{PLACE.tagline}</p>
              <h1 className="mt-3 font-display text-[2.6rem] font-bold leading-[1.02] sm:text-6xl xl:text-7xl"><Words text="See your wedding" /> <em className="text-zari"><Words text="before it happens." from={3} /></em></h1>
              <p className="mt-4 max-w-md text-lg text-white/85 max-md:hidden">Five days of functions, each one in 3D. Try your colours, get a rough budget and send the plan on WhatsApp.</p>
              <div className="mt-6 flex flex-wrap gap-3 max-md:hidden">
                <a className="btn border-zari bg-zari text-ink" href={href("plan/")}>Plan your wedding</a>
                <a className="btn border-white/70 text-white" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />Ask on WhatsApp</a>
              </div>
            </Stage>

            <Week />
            <Budget />
            <Calls />
            <Marquee words={WORDS} />
            <Steps title="How it works" steps={STEPS} />
            {band}
          </>
        )}

        {page === "main" && (
          <>
            <Head title="Plan your wedding" text="Choose what you need. The cost, the days and your to-do dates update as you go." image="s4" />
            <Planner />
          </>
        )}

        {page === "about" && (
          <>
            <Head title="About us" text="One team that keeps every function on time." image="s6" />
            <section className="wrap grid items-center gap-10 py-14 lg:grid-cols-2">
              <div data-reveal="left">
                <h2 className="title">Your family enjoys, we run the day</h2>
                <p className="mt-4 text-lg text-muted">SaatPhere plans weddings from the first budget talk to the vidaai. One coordinator stays with your family, holds every vendor's time and keeps the day plan, so nobody has to leave a ritual to chase the caterer.</p>
                <p className="mt-4 text-lg text-muted">Saat phere are the seven steps a couple takes round the fire. We plan the steps that lead there.</p>
                <a className="btn btn-solid mt-6" href={href("plan/")}>Plan your wedding</a>
              </div>
              <div data-reveal="right"><Pic name="s7" alt="3D preview of a reception stage with a flower arch" className="zoom aspect-[4/3] rounded-xl" /></div>
            </section>
            <Stats items={STATS} />
            <Marquee words={WORDS} />
            <Faq items={[["How early should we book?", "Six months or more for a winter date. The planner page shows your dates."], ["Can we book only one function?", "Yes. Pick just that function in the planner."], ["Do you work with our own caterer or pandit?", "Yes. We coordinate with anyone you have already chosen."], ["Is the website price final?", "No. It is a rough guide from sample prices. The final price is fixed in writing after a visit."], ["Do we pay online?", "No. Payment is arranged directly with the planner."]]} />
            {band}
          </>
        )}

        {page === "gallery" && (
          <>
            <Head title="Decor ideas" text="3D previews of each function in different colours." image="s2" />
            <Gallery names={[...PICTURES, ...FUNCTIONS.flatMap((f) => [`${f.id}-marigold`, `${f.id}-rose`, `${f.id}-royal`])]} />
            {band}
          </>
        )}

        {page === "contact" && (
          <>
            <Head title="Contact" text="Call, message or visit." image="s5" />
            <section className="wrap grid gap-5 py-14 md:grid-cols-3">
              <div data-reveal data-tilt className="visit-card">
                <Clock aria-hidden />
                <h2>Hours</h2>
                <p>{PLACE.hoursText}</p>
              </div>
              <div data-reveal data-tilt className="visit-card">
                <MapPin aria-hidden />
                <h2>Office</h2>
                <p>{PLACE.address}</p>
                <a className="btn" href={directions} target="_blank" rel="noreferrer">Open in Google Maps</a>
              </div>
              <div data-reveal data-tilt className="visit-card">
                <MessageCircle aria-hidden />
                <h2>Ask us</h2>
                <p>Dates, budgets, venues or a single function.</p>
                <a className="btn btn-solid" href={hello} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
            </section>
            <Steps title="How it works" steps={STEPS} />
            {band}
          </>
        )}
      </main>

      <footer className="bg-ink pb-24 pt-8 text-sm text-white/80 md:pb-8">
        <div className="wrap grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-bold text-white">{PLACE.name}</p>
            <p>{PLACE.tagline}</p>
            <p className="mt-2">{PLACE.hoursText}</p>
          </div>
          <nav aria-label="Footer pages" className="flex flex-wrap gap-x-5 gap-y-1">
            {NAV.map(([label, slug]) => <a key={label} href={href(slug)} className="hover:underline">{label}</a>)}
          </nav>
          <p className="md:text-right">Website by <a className="font-bold text-zari underline" href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-line bg-white p-3 md:hidden">
        {PLACE.phone && <a className="btn flex-1" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>}
        <a className="btn flex-1" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <a className="btn btn-solid flex-1" href={href("plan/")}>Plan</a>
      </nav>
    </>
  );
}

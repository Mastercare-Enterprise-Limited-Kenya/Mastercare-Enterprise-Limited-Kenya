const categories = [
  {
    number: "01",
    name: "Herbicides",
    description: "Explore weed-management products and ask us to help identify options suitable for your crop and situation.",
    icon: "🌱"
  },
  {
    number: "02",
    name: "Insecticides",
    description: "Browse crop-protection options for insect and pest management. Always follow the approved product label.",
    icon: "🐛"
  },
  {
    number: "03",
    name: "Fungicides",
    description: "Ask about products used in the management of fungal diseases in agricultural crops.",
    icon: "🍃"
  },
  {
    number: "04",
    name: "Fertilizers & plant nutrition",
    description: "Find out about soil and foliar nutrition products for different crops and growing stages.",
    icon: "🌾"
  },
  {
    number: "05",
    name: "Seeds & farm inputs",
    description: "Contact our team about seed and other agricultural input availability.",
    icon: "🌻"
  },
  {
    number: "06",
    name: "Spraying & application equipment",
    description: "Ask about equipment and accessories for responsible product application.",
    icon: "🚿"
  }
];

const highlights = [
  ["Farmer-focused guidance", "Get help understanding product categories and the questions to ask before choosing an input."],
  ["Product information", "We aim to help customers find relevant product details and label information before purchase."],
  ["Responsible use", "Use only products registered for the intended use and follow label directions and safety precautions."]
];

export default function Home() {
  return (
    <main>
      <div className="bg-forest text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="#home" className="text-sm font-black tracking-[0.16em] sm:text-base">
            MASTERCARE <span className="text-lime">ENTERPRISES</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-white/80 md:flex">
            <a className="hover:text-lime" href="#about">About</a>
            <a className="hover:text-lime" href="#products">Product categories</a>
            <a className="hover:text-lime" href="#responsible-use">Responsible use</a>
          </nav>
          <a href="#contact" className="rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-forest transition hover:bg-white">
            Enquire now
          </a>
        </div>
      </div>

      <section id="home" className="relative overflow-hidden bg-forest text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[1px] border-white/10" />
        <div className="absolute -right-8 -top-8 h-64 w-64 rounded-full border-[1px] border-white/10" />
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1.15fr_.85fr] md:items-center md:py-28">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-lime">
              <span className="h-2 w-2 rounded-full bg-lime" /> Agricultural inputs · Kenya
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              Better choices for <span className="text-lime">healthier crops.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-white/75">
              Agrochemical products and agricultural inputs for farmers, growers and agrovets. Talk to Mastercare Enterprises about the options available for your needs.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#products" className="rounded-full bg-lime px-7 py-4 text-sm font-bold text-forest transition hover:bg-white">Explore product categories</a>
              <a href="#contact" className="rounded-full border border-white/30 px-7 py-4 text-sm font-bold text-white transition hover:border-lime hover:text-lime">Contact our team</a>
            </div>
            <p className="mt-8 text-xs text-white/50">Product availability and suitability should always be confirmed before purchase and use.</p>
          </div>
          <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
            <div className="absolute inset-4 rounded-[3rem] bg-gradient-to-br from-lime/30 via-leaf/30 to-white/5 blur-2xl" />
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[3rem] border border-white/15 bg-gradient-to-br from-[#285b3d] to-[#102d20] shadow-2xl">
              <div className="absolute left-10 top-10 h-36 w-36 rounded-full bg-lime/10 blur-2xl" />
              <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-leaf/30 blur-3xl" />
              <div className="relative text-center">
                <div className="text-[8rem] leading-none sm:text-[10rem]">🌿</div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.3em] text-lime">Growing together</p>
                <p className="mt-2 text-2xl font-semibold">Mastercare Kenya</p>
              </div>
              <div className="absolute bottom-7 left-7 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-xs text-white/60">Our focus</p>
                <p className="font-semibold">Agricultural inputs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="grid gap-10 md:grid-cols-[.75fr_1.25fr] md:gap-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-leaf">Who we are</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Supporting the people who grow our food.</h2>
          </div>
          <div className="md:pt-8">
            <p className="text-lg leading-8 text-slate-600">
              Mastercare Enterprises Limited Kenya sells agrochemicals and agricultural inputs. We are building a straightforward place for farmers and agricultural businesses to explore product categories and make enquiries.
            </p>
            <p className="mt-5 leading-7 text-slate-600">
              Tell us about your crop, the challenge you are facing and where you farm. Our team can then help you enquire about relevant products and their official label information.
            </p>
          </div>
        </div>
      </section>

      <section id="products" className="bg-[#edf2e7] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-leaf">What we offer</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Explore our categories.</h2>
            </div>
            <p className="max-w-md leading-7 text-slate-600">These are enquiry categories, not a live stock list. Contact us to confirm current products, pack sizes and availability.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <article key={category.number} className="group rounded-3xl border border-[#dce5d7] bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-[0.18em] text-leaf">{category.number}</span>
                  <span className="text-4xl">{category.icon}</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold">{category.name}</h3>
                <p className="mt-3 min-h-20 text-sm leading-6 text-slate-600">{category.description}</p>
                <a href="#contact" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-leaf group-hover:gap-3">
                  Make an enquiry <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="responsible-use" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-leaf">Our approach</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Information you can use responsibly.</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {highlights.map(([title, description], index) => (
            <div key={title} className="rounded-3xl border border-[#e0e8dc] bg-white p-7">
              <span className="text-sm font-bold text-leaf">0{index + 1}</span>
              <h3 className="mt-6 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-7 text-amber-950">
          <strong>Important safety notice:</strong> Agrochemicals must be used only for approved crops and purposes. Always read and follow the product label, use the required protective equipment, observe withholding and re-entry periods, and keep products away from children, animals, food and water sources. Seek advice from a qualified agricultural professional where needed.
        </div>
      </section>

      <section id="contact" className="scroll-mt-6 bg-forest py-20 text-white md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-[1fr_.8fr] md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Get in touch</p>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">Let’s talk about what your farm needs.</h2>
            <p className="mt-6 max-w-lg leading-8 text-white/70">Contact Mastercare Enterprises to ask about product availability, pack sizes and official product information.</p>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/5 p-8">
            <p className="text-lg font-semibold">Contact details</p>
            <p className="mt-3 text-sm leading-7 text-white/65">Reach Mastercare Enterprises using the contact details below. We welcome enquiries from farmers, growers and agricultural businesses.</p>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex flex-col gap-1 border-b border-white/10 pb-3 sm:flex-row sm:justify-between">
                <dt className="text-white/60">Phone</dt>
                <dd><a className="font-semibold text-white transition hover:text-lime" href="tel:+254742077375">+254 742 077 375</a></dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-white/10 pb-3 sm:flex-row sm:justify-between">
                <dt className="text-white/60">WhatsApp</dt>
                <dd><a className="font-semibold text-white transition hover:text-lime" href="https://wa.me/254742077375" target="_blank" rel="noopener noreferrer">+254 742 077 375</a></dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-white/10 pb-3 sm:flex-row sm:justify-between">
                <dt className="text-white/60">Email</dt>
                <dd><a className="font-semibold text-white transition hover:text-lime" href="mailto:info@mastercareenterpriselimitedkenya.com">info@mastercareenterpriselimitedkenya.com</a></dd>
              </div>
              <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                <dt className="text-white/60">Business location</dt>
                <dd className="font-semibold text-white">Mfangano Street</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <footer className="bg-[#0d281c] px-5 py-8 text-center text-xs text-white/50">
        <p>© {new Date().getFullYear()} Mastercare Enterprises Limited Kenya. All rights reserved.</p>
        <p className="mt-2">Always follow the official product label and applicable Kenyan regulations.</p>
      </footer>
    </main>
  );
}

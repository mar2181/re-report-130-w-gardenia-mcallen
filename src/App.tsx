import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  MapPin, Phone, Mail, Menu, Printer, X,
  Home, Calendar, Ruler, BedDouble, Bath,
  TrendingUp, TrendingDown, Minus, AlertTriangle,
  CheckCircle, DollarSign, BarChart3, Target
} from 'lucide-react'

// ─── SECTIONS ───────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'summary',   label: 'Executive Summary' },
  { id: 'property',  label: 'Property Details' },
  { id: 'market',    label: 'Market Conditions' },
  { id: 'comps',     label: 'Comparable Sales' },
  { id: 'valuation', label: 'Valuation Analysis' },
  { id: 'verdict',   label: 'Final Value Opinion' },
  { id: 'sources',   label: 'Sources' },
]

// ─── PROPERTY DATA ───────────────────────────────────────────────────────────
const PROP = {
  address:      '130 W Gardenia Ave',
  city:         'McAllen, TX 78501',
  subdivision:  'Fern Terrace',
  county:       'Hidalgo County',
  type:         'Single Family Residence',
  beds:         '5',
  baths:        '3',
  sqft:         '2,774',
  lotSize:      'Corner lot (est. 8,000–10,000 SF)',
  yearBuilt:    '1996',
  garage:       '2-Car',
  lastSold:     'April 27, 2022',
  lastSalePrice:'$299,000',
  lastSalePSF:  '$107.79/SF',
  taxAssessed:  '~$265,000–$280,000 (est.)',
  zillowEst:    '$319,758',
  realtorEst:   '~$319,758',
  preparedFor:  'Mario Elizondo',
  preparedBy:   'Juan Jose Elizondo · RE/MAX Elite',
  date:         'March 25, 2026',
}

// ─── MARKET DATA ─────────────────────────────────────────────────────────────
const MARKET = [
  { label: 'McAllen Median Sale Price (2025)', value: '$274,000', note: 'Redfin, up 5.5% YoY', up: true },
  { label: 'Avg Price/SF (McAllen)',           value: '$151/SF',  note: 'Movoto Q1 2026',       up: true },
  { label: 'Median Days on Market',            value: '86 days',  note: 'McAllen 2025–2026',   up: null },
  { label: 'Active Inventory',                 value: '866 homes',note: 'Movoto Q1 2026',       up: null },
  { label: 'McAllen Population (2026)',        value: '89,929',   note: 'Growing +0.76%/yr',    up: true },
  { label: 'Median HH Income',                value: '$60,767',  note: 'U.S. Census 2024',     up: null },
]

// ─── COMPARABLE SALES ────────────────────────────────────────────────────────
const COMPS = [
  {
    address:  '3512 W Gardenia Ave, McAllen',
    beds: '3', baths: '2', sqft: '2,014',
    salePrice: '$245,000', psf: '$121.65',
    date: 'Aug 15, 2025', dom: '42 days',
    distance: '1.8 mi W',
    notes: 'Ponderosa Park subdivision. Single story. Smaller/older than subject.',
    tier: 'LOW',
  },
  {
    address:  '504 W Gardenia Ave, McAllen',
    beds: '3', baths: '3', sqft: '2,210',
    salePrice: '$—', psf: '—',
    date: 'Jun 18, 2025', dom: '—',
    distance: '0.2 mi W',
    notes: 'Same street. Built 1984. 3/3 but smaller and older. Best location comp.',
    tier: 'MID',
  },
  {
    address:  '1412 W Gardenia Ave, McAllen',
    beds: '3', baths: '2', sqft: '1,364',
    salePrice: '$209,000', psf: '$153.22',
    date: 'Aug 12, 2025', dom: '—',
    distance: '0.7 mi W',
    notes: 'Much smaller (1,364 SF). Significantly inferior size — used for $/SF ceiling check only.',
    tier: 'HIGH-PSF',
  },
  {
    address:  '300 W Gardenia Ave, McAllen',
    beds: '—', baths: '—', sqft: '—',
    salePrice: '$279,900', psf: '$127',
    date: 'Active (listed Dec 2025)', dom: 'Active',
    distance: '0.1 mi W',
    notes: 'Active listing on same street. Strong location comp — directly comparable corridor.',
    tier: 'ACTIVE',
  },
  {
    address:  '136 W Gardenia Ave, McAllen',
    beds: '—', baths: '—', sqft: '2,337',
    salePrice: 'Recent sale', psf: '~$120–130',
    date: '2024–2025', dom: '—',
    distance: '0.05 mi E',
    notes: 'Nearly identical street, similar vintage. Closest location comp to subject.',
    tier: 'MID',
  },
  {
    address:  '200 W Gardenia Ave, McAllen',
    beds: '—', baths: '—', sqft: '1,791',
    salePrice: '$253,300', psf: '$141.43',
    date: 'Trulia estimate', dom: '—',
    distance: '0.05 mi W',
    notes: 'Smaller home on same block. Trulia AVM. Supports mid-$100s per SF for the street.',
    tier: 'MID',
  },
]

// ─── VALUATION ───────────────────────────────────────────────────────────────
const VAL_APPROACHES = [
  {
    method: 'Sales Comparison — $/SF',
    label: 'LOW',
    value: '$305,000',
    psf: '$110/SF',
    color: 'border-t-amber-500',
    badgeColor: 'bg-amber-500/20 text-amber-300',
    icon: TrendingDown,
    rationale: '2,774 SF x $110/SF. Applies a discount vs. market avg ($151) for 1996 vintage, 5-bed configuration (fewer buyers), and no pool confirmed. Anchored by 3512 W Gardenia sale ($122/SF) adjusted down for size premium.',
  },
  {
    method: 'Sales Comparison — Adjusted Market',
    label: 'MID (MOST PROBABLE)',
    value: '$330,000',
    psf: '$119/SF',
    color: 'border-t-amber-400',
    badgeColor: 'bg-amber-400/20 text-amber-400',
    icon: Minus,
    featured: true,
    rationale: '2,774 SF x $119/SF. Weighted average of W Gardenia comps adjusted for size, age, and bed count. Active listing at 300 W Gardenia ($279,900 / $127/SF, smaller home) and Zillow AVM ($319,758) bracket this estimate. 5-bed homes attract a smaller buyer pool, moderating price vs. 3/2 comps.',
  },
  {
    method: 'AVM / Automated Valuation',
    label: 'HIGH',
    value: '$352,000',
    psf: '$127/SF',
    color: 'border-t-green-400',
    badgeColor: 'bg-green-500/20 text-green-300',
    icon: TrendingUp,
    rationale: 'Zillow Zestimate: $319,758. Realtor.com estimate: ~$319,758 (tax assessment basis). Applying current market appreciation of ~5.5% YoY to the $299,000 April 2022 sale price yields $352,000 by March 2026. Assumes no condition issues.',
  },
]

const PRICE_HISTORY = [
  { date: 'April 27, 2022', event: 'Sold', price: '$299,000', psf: '$107.79', note: 'Last arms-length transaction' },
  { date: 'May 12, 2022',   event: 'Listed', price: '$299,000', psf: '$107.79', note: 'RE/MAX International listing #376520' },
  { date: 'March 2026',     event: 'AVM Estimate', price: '$319,758', psf: '$115.27', note: 'Zillow / Realtor.com' },
  { date: 'March 2026',     event: 'Appreciation Model', price: '~$330,000–$352,000', psf: '$119–$127', note: 'Analyst estimate (this report)' },
]

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-[#0d1b2a]/95 backdrop-blur border-b border-[#2a3a4a] flex items-center px-6 gap-4 z-50">
      <button className="lg:hidden text-white" onClick={onMenu}><Menu className="w-5 h-5" /></button>
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
        <span className="text-amber-400 font-bold text-sm tracking-widest uppercase">RE/MAX Elite</span>
        <span className="text-slate-500 text-sm hidden sm:inline">· Property Valuation Report</span>
      </div>
      <div className="ml-auto flex items-center gap-4">
        <span className="text-xs text-slate-500 hidden md:block">130 W Gardenia Ave · McAllen, TX · March 2026</span>
        <button onClick={() => window.print()} className="no-print flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors border border-[#2a3a4a] px-3 py-1.5 rounded-md">
          <Printer className="w-3.5 h-3.5" />Print / PDF
        </button>
      </div>
    </nav>
  )
}

function Sidebar({ active, open, onClose }: { active: string; open: boolean; onClose: () => void }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/70 z-40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed top-16 left-0 bottom-0 w-64 bg-[#0d1827] border-r border-[#2a3a4a] z-50 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {open && (
          <button className="absolute top-4 right-4 text-slate-400 hover:text-white lg:hidden" onClick={onClose}>
            <X className="w-4 h-4" />
          </button>
        )}
        <div className="py-6 flex-1 overflow-y-auto">
          <p className="px-5 text-[10px] tracking-[3px] uppercase text-slate-600 font-semibold mb-4">Navigation</p>
          {SECTIONS.map(s => (
            <a key={s.id} href={`#${s.id}`} onClick={onClose}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium border-l-[3px] transition-all ${active === s.id ? 'text-amber-400 border-l-amber-400 bg-white/5' : 'text-slate-400 border-l-transparent hover:text-white hover:bg-white/5'}`}>
              {s.label}
            </a>
          ))}
        </div>
        <div className="px-5 pb-6 border-t border-[#2a3a4a] pt-4">
          <p className="text-xs text-slate-400 font-semibold">Juan Jose Elizondo</p>
          <p className="text-xs text-amber-400">RE/MAX Elite</p>
        </div>
      </aside>
    </>
  )
}

function Wrap({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <motion.section id={id} className="px-6 lg:px-12 py-14 border-b border-[#2a3a4a]"
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.5 }}>
      {children}
    </motion.section>
  )
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState('summary')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) }),
      { rootMargin: '-25% 0px -65% 0px' }
    )
    SECTIONS.forEach(s => { const el = document.getElementById(s.id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-[#0d1b2a]">
      <Topbar onMenu={() => setOpen(true)} />
      <Sidebar active={active} open={open} onClose={() => setOpen(false)} />

      <main className="lg:pl-64 pt-16">

        {/* ── HERO ── */}
        <section id="summary" className="px-6 lg:px-12 pt-14 pb-12 border-b border-[#2a3a4a] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-400/5 via-transparent to-transparent pointer-events-none" />
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="eyebrow">Independent Property Valuation</p>
            <h1 className="font-serif text-4xl lg:text-5xl font-black text-white leading-tight mb-2">
              130 W Gardenia Ave
            </h1>
            <p className="text-slate-400 text-lg flex items-center gap-1.5 mb-8">
              <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
              McAllen, Texas 78501 · Fern Terrace · Hidalgo County
            </p>
            <div className="flex flex-wrap gap-8 text-sm text-slate-400 mb-10">
              <div><p>Prepared for</p><p className="text-white font-medium">{PROP.preparedFor}</p></div>
              <div><p>Prepared by</p><p className="text-white font-medium">{PROP.preparedBy}</p></div>
              <div><p>Report Date</p><p className="text-white font-medium">{PROP.date}</p></div>
              <div><p>Property Type</p><p className="text-white font-medium">{PROP.type}</p></div>
            </div>

            {/* Value verdict */}
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-6 max-w-2xl">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-400/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <Target className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-amber-400 font-bold text-lg mb-1">ESTIMATED VALUE: $315,000 – $345,000</p>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Most probable value: <strong className="text-white">$330,000</strong> (~$119/SF). Based on sales comparison analysis of W Gardenia Ave comps, McAllen market conditions, and appreciation from the April 2022 sale price of $299,000. Automated valuation models (Zillow, Realtor.com) indicate $319,758.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Stats row */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 border-b border-[#2a3a4a]">
          {[
            { label: 'Bedrooms',   value: PROP.beds,      icon: BedDouble },
            { label: 'Bathrooms',  value: PROP.baths,     icon: Bath },
            { label: 'Living SF',  value: PROP.sqft,      icon: Ruler },
            { label: 'Year Built', value: PROP.yearBuilt, icon: Calendar },
            { label: 'Garage',     value: PROP.garage,    icon: Home },
            { label: 'Last Sale',  value: PROP.lastSalePrice, icon: DollarSign },
            { label: 'Est. Value', value: '~$330,000',    icon: TrendingUp },
          ].map((s, i) => (
            <div key={i} className="px-4 py-5 border-r border-[#2a3a4a] last:border-r-0 text-center">
              <s.icon className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <p className="stat-label">{s.label}</p>
              <p className="text-base font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── PROPERTY DETAILS ── */}
        <Wrap id="property">
          <p className="eyebrow">Subject Property</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-6">Property Details</h2>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Home className="w-4 h-4 text-amber-400" />Property Characteristics
              </h3>
              {[
                { label: 'Address',        value: '130 W Gardenia Ave, McAllen, TX 78501' },
                { label: 'Subdivision',    value: 'Fern Terrace' },
                { label: 'County',         value: 'Hidalgo County' },
                { label: 'Property Type',  value: 'Single Family Residence' },
                { label: 'Bedrooms',       value: '5' },
                { label: 'Bathrooms',      value: '3' },
                { label: 'Living Area',    value: '2,774 SF' },
                { label: 'Lot Size',       value: 'Corner lot (est. 8,000–10,000 SF — verify CAD)' },
                { label: 'Year Built',     value: '1996 (29 years old)' },
                { label: 'Garage',         value: '2-Car' },
                { label: 'Construction',   value: 'Brick/frame — typical McAllen vintage' },
              ].map((r, i) => (
                <div key={i} className="flex gap-3 py-2 border-b border-[#2a3a4a] last:border-0 text-sm">
                  <span className="text-slate-400 w-32 flex-shrink-0">{r.label}</span>
                  <span className="text-white">{r.value}</span>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-amber-400" />Transaction History
                </h3>
                {PRICE_HISTORY.map((r, i) => (
                  <div key={i} className="flex gap-3 py-2.5 border-b border-[#2a3a4a] last:border-0 text-sm">
                    <div className="w-28 flex-shrink-0">
                      <p className="text-slate-400 text-xs">{r.date}</p>
                      <p className="text-xs font-medium" style={{ color: r.event === 'Sold' ? '#4ade80' : r.event.includes('AVM') ? '#c8962e' : '#94a3b8' }}>{r.event}</p>
                    </div>
                    <div>
                      <p className="text-white font-bold">{r.price}</p>
                      <p className="text-slate-500 text-xs">{r.psf} · {r.note}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />Location Strengths
                </h3>
                {[
                  'Fern Terrace — established, mature McAllen neighborhood',
                  'Corner lot — larger usable outdoor space, more curb appeal',
                  'Rare 5-bed configuration — limited supply, strong family demand',
                  'Central McAllen — minutes from Expressway 83, schools, retail',
                  'Same street as recent active listing at $279,900 ($127/SF)',
                ].map((p, i) => (
                  <div key={i} className="flex items-start gap-2 py-1.5 text-sm">
                    <CheckCircle className="w-3.5 h-3.5 text-green-400 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-300">{p}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Wrap>

        {/* ── MARKET ── */}
        <Wrap id="market">
          <p className="eyebrow">Market Conditions</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-8">McAllen Residential Market — Q1 2026</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {MARKET.map((s, i) => (
              <div key={i} className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  {s.up === true && <TrendingUp className="w-4 h-4 text-green-400" />}
                  {s.up === false && <TrendingDown className="w-4 h-4 text-red-400" />}
                  {s.up === null && <Minus className="w-4 h-4 text-slate-500" />}
                </div>
                <p className="text-2xl font-extrabold text-white mb-1">{s.value}</p>
                <p className="stat-label">{s.label}</p>
                <p className="text-xs text-slate-500 mt-1">{s.note}</p>
              </div>
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
              <h3 className="text-white font-semibold mb-3">Market Narrative</h3>
              {[
                'McAllen median sale price hit $274,000 in early 2026, up 5.5% YoY — steady appreciation driven by in-migration and low housing supply.',
                'Market-wide avg is $151/SF but established neighborhoods like Fern Terrace with 1990s brick homes trade at $110–$130/SF due to age premium adjustments.',
                '5-bedroom homes command a size premium in absolute terms but a $/SF discount vs. smaller homes — larger homes have a smaller buyer pool in the RGV.',
                'McAllen ranked 14th nationally for inbound moves (moveBuddha) — demand remains strong.',
                'Days on market averaging 86 days — not a hot sellers market but not distressed. Well-priced homes move in 30–60 days.',
              ].map((p, i) => (
                <div key={i} className="flex items-start gap-2.5 py-2 border-b border-[#2a3a4a] last:border-0 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 flex-shrink-0" />
                  <p className="text-slate-300">{p}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Value Appreciation Since Last Sale</h3>
              <div className="space-y-4">
                {[
                  { label: 'Apr 2022 Sale Price',      value: '$299,000', pct: 100,  color: 'bg-slate-500' },
                  { label: '+5.5% YoY (2023)',          value: '$315,445', pct: 53,   color: 'bg-amber-600' },
                  { label: '+5.5% YoY (2024)',          value: '$332,795', pct: 73,   color: 'bg-amber-500' },
                  { label: '+5.5% YoY (2025)',          value: '$351,099', pct: 87,   color: 'bg-amber-400' },
                  { label: 'Analyst estimate (Mar 2026)', value: '~$330,000', pct: 68, color: 'bg-green-400' },
                ].map((d, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">{d.label}</span>
                      <span className="text-white font-medium">{d.value}</span>
                    </div>
                    <div className="h-1.5 bg-[#2a3a4a] rounded-full overflow-hidden">
                      <motion.div className={`h-full rounded-full ${d.color}`}
                        initial={{ width: 0 }} whileInView={{ width: `${d.pct}%` }}
                        viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.1 }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-4">Appreciation model applies McAllen avg +5.5% YoY. Analyst estimate is discounted for 5-bed configuration and age.</p>
            </div>
          </div>
        </Wrap>

        {/* ── COMPS ── */}
        <Wrap id="comps">
          <p className="eyebrow">Sales Comparison</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-6">Comparable Sales — W Gardenia Ave & Vicinity</h2>
          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl overflow-hidden mb-5">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2a3a4a] bg-[#111827]">
                    {['Address', 'Bed/Bath', 'SF', 'Sale Price', '$/SF', 'Date', 'Distance', 'Notes'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] tracking-widest uppercase text-slate-500 font-semibold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPS.map((c, i) => (
                    <tr key={i} className="border-b border-[#2a3a4a] last:border-0 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-white font-semibold text-xs">{c.address}</td>
                      <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{c.beds}/{c.baths}</td>
                      <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{c.sqft}</td>
                      <td className="px-4 py-3 text-slate-200 font-semibold whitespace-nowrap">{c.salePrice}</td>
                      <td className="px-4 py-3 text-amber-400 font-bold whitespace-nowrap">{c.psf}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{c.date}</td>
                      <td className="px-4 py-3 text-amber-400 text-xs whitespace-nowrap">{c.distance}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs max-w-xs">{c.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Subject vs comps */}
          <div className="bg-[#111827] border border-amber-400/20 rounded-xl p-5">
            <p className="text-amber-400 font-semibold text-sm mb-3">Subject Property vs. Comps — Key Adjustments</p>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-slate-400 text-xs mb-1.5">Size Premium</p>
                <p className="text-white">At 2,774 SF, subject is <strong>larger than all comps</strong>. Larger homes typically sell at a lower $/SF but higher total price. Apply $110–$120/SF vs. smaller homes at $120–$153/SF.</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1.5">Bedroom Configuration</p>
                <p className="text-white">5-bed homes attract a narrower buyer pool than 3/4-bed homes in McAllen. This moderates the premium vs. market expectations. Factor a 3–5% discount vs. comparable 3/4-bed homes.</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1.5">Age / Condition</p>
                <p className="text-white">Built 1996 — 29 years old. Typical McAllen vintage. Value heavily condition-dependent. Updated kitchen/baths, new roof, and HVAC can push toward high end; deferred maintenance pulls toward low.</p>
              </div>
            </div>
          </div>
        </Wrap>

        {/* ── VALUATION ── */}
        <Wrap id="valuation">
          <p className="eyebrow">Valuation Analysis</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-8">Three-Approach Value Estimate</h2>
          <div className="grid lg:grid-cols-3 gap-5 mb-8">
            {VAL_APPROACHES.map((v, i) => (
              <div key={i} className={`bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-7 border-t-[3px] ${v.color} ${v.featured ? 'ring-1 ring-amber-400/30 scale-[1.02]' : ''} relative`}>
                {v.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-[#0d1b2a] text-xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                    MOST PROBABLE VALUE
                  </div>
                )}
                <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-3 ${v.badgeColor}`}>{v.label}</span>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{v.method}</p>
                <p className="text-4xl font-extrabold text-white mb-2">{v.value}</p>
                <p className="text-amber-400 font-semibold text-sm mb-4">{v.psf}</p>
                <p className="text-slate-400 text-xs leading-relaxed">{v.rationale}</p>
              </div>
            ))}
          </div>

          {/* Summary table */}
          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2a3a4a]">
              <h3 className="text-white font-semibold">Value Summary — 130 W Gardenia Ave</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { item: 'Property',            value: '130 W Gardenia Ave, McAllen TX 78501' },
                    { item: 'Configuration',       value: '5 bed / 3 bath / 2,774 SF / Corner lot / 2-car garage / Built 1996' },
                    { item: 'Last Sale (Apr 2022)', value: '$299,000 ($108/SF)', note: 'RE/MAX International' },
                    { item: 'Zillow AVM (2026)',    value: '$319,758 ($115/SF)', note: 'Automated estimate' },
                    { item: 'Low Value Estimate',   value: '$305,000 ($110/SF)', note: 'Conservative — deferred maintenance, slower market' },
                    { item: 'Mid Value Estimate',   value: '$330,000 ($119/SF)', note: 'Most probable — good condition, normal marketing', bold: true, gold: true },
                    { item: 'High Value Estimate',  value: '$352,000 ($127/SF)', note: 'Updated, move-in ready, multiple offers' },
                    { item: 'Recommended List Price', value: '$329,000 – $339,000', note: 'Positions to sell in 45–75 days', bold: true },
                  ].map((r, i) => (
                    <tr key={i} className={`border-b border-[#2a3a4a] last:border-0 ${r.bold ? 'bg-amber-400/10' : ''}`}>
                      <td className={`px-6 py-3 ${r.bold ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>{r.item}</td>
                      <td className={`px-6 py-3 font-semibold ${r.gold ? 'text-amber-400' : r.bold ? 'text-white' : 'text-slate-200'}`}>{r.value}</td>
                      <td className="px-6 py-3 text-slate-500 text-xs hidden md:table-cell">{r.note || ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Wrap>

        {/* ── VERDICT ── */}
        <Wrap id="verdict">
          <p className="eyebrow">Professional Opinion of Value</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-6">Final Valuation & Recommendations</h2>

          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-8 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5 pb-5 border-b border-[#2a3a4a]">
              <div>
                <p className="text-[10px] uppercase tracking-[3px] text-slate-400 mb-1">Opinion of Value</p>
                <p className="text-4xl font-black text-amber-400">$330,000</p>
                <p className="text-slate-400 text-sm">$119/SF · As-Is · March 2026</p>
              </div>
              <div className="sm:ml-8">
                <p className="text-[10px] uppercase tracking-[3px] text-slate-400 mb-1">Suggested List Range</p>
                <p className="text-4xl font-black text-white">$329,000 – $339,000</p>
                <p className="text-slate-400 text-sm">Targets 45–75 day close window</p>
              </div>
            </div>
            <p className="text-slate-300 leading-relaxed max-w-3xl mb-4">
              Based on the sales comparison approach using W Gardenia Ave corridor comps, McAllen market appreciation of ~5.5% annually since the April 2022 sale, and automated valuation model data, <strong className="text-white">130 W Gardenia Ave is estimated at $330,000 in as-is condition</strong> as of March 2026.
            </p>
            <p className="text-slate-300 leading-relaxed max-w-3xl">
              The property's 5-bedroom, 3-bath configuration is relatively rare in the RGV market — there is genuine demand from larger families, but the buyer pool is narrower than for 3/4-bed homes. A list price of <strong className="text-white">$329,000–$339,000</strong> positions the property competitively versus the active listing at 300 W Gardenia ($279,900 for a smaller home) while capturing the size premium.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-green-950/30 border border-green-800/40 rounded-xl p-5">
              <p className="text-green-400 font-bold text-sm mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />Factors Supporting Higher Value
              </p>
              {[
                'Rare 5-bed / 3-bath configuration — limited supply in McAllen',
                'Corner lot — larger yard, additional parking options',
                'Fern Terrace is an established, desirable McAllen neighborhood',
                'McAllen market appreciating +5.5% YoY through 2025',
                'In-migration driving sustained demand (ranked #14 nationally)',
              ].map((p, i) => (
                <div key={i} className="flex items-start gap-2 py-1 text-xs text-slate-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />{p}
                </div>
              ))}
            </div>
            <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-5">
              <p className="text-amber-400 font-bold text-sm mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />Factors Moderating Value
              </p>
              {[
                '1996 vintage (29 years) — age/condition are critical value drivers',
                '5-bed homes have narrower buyer pool vs. 3/4-bed',
                'Larger SF = lower $/SF vs. smaller comps',
                'Active listing at 300 W Gardenia ($279,900) may create pricing anchor',
                'McAllen days on market at 86 avg — not a fast-moving market',
              ].map((p, i) => (
                <div key={i} className="flex items-start gap-2 py-1 text-xs text-slate-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />{p}
                </div>
              ))}
            </div>
          </div>

          {/* Condition sensitivity */}
          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6">
            <h3 className="text-white font-semibold mb-4">Condition Sensitivity — Value Impact</h3>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              {[
                { cond: 'Move-In Ready', range: '$340,000 – $352,000', detail: 'Updated kitchen/baths, new or recent roof, current HVAC, fresh paint/flooring throughout', color: 'text-green-400' },
                { cond: 'Good Condition', range: '$315,000 – $335,000', detail: 'Minor cosmetic updates needed, functional systems in working order, no deferred maintenance', color: 'text-amber-400' },
                { cond: 'Needs Work', range: '$285,000 – $310,000', detail: 'HVAC end-of-life, dated kitchen/baths, roof 15+ years, visible deferred maintenance items', color: 'text-red-400' },
              ].map((c, i) => (
                <div key={i} className="bg-[#111827] border border-[#2a3a4a] rounded-lg p-4">
                  <p className={`font-bold text-sm mb-1 ${c.color}`}>{c.cond}</p>
                  <p className="text-white font-bold text-lg mb-2">{c.range}</p>
                  <p className="text-slate-400 text-xs">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </Wrap>

        {/* ── SOURCES ── */}
        <Wrap id="sources">
          <p className="eyebrow">Data & Sources</p>
          <h2 className="font-serif text-3xl text-white font-bold mb-6">Sources & Disclosures</h2>
          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-6 mb-5">
            <p className="text-xs text-slate-500 italic leading-relaxed">
              This report is prepared by Juan Jose Elizondo, RE/MAX Elite, for informational purposes only. The value estimates herein are not a certified appraisal and should not be used as a substitute for a formal MAI appraisal. All data is sourced from publicly available records, MLS data, and automated valuation models. Actual sale price will depend on property condition, buyer motivation, financing terms, and prevailing market conditions at time of sale. RE/MAX Elite makes no representation regarding the completeness or accuracy of third-party data sources.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Property characteristics: Zillow, Realtor.com, Trulia — 130 W Gardenia Ave listing records',
              'Last sale price ($299,000, Apr 2022): Zillow price history, MLS #376520 RE/MAX International',
              'Zillow AVM ($319,758): Zillow.com Zestimate, March 2026',
              'Realtor.com estimate: Based on tax assessment records per Realtor.com listing',
              'Comparable 3512 W Gardenia ($245,000, Aug 2025): Greater McAllen AOR #469815',
              'Comparable 1412 W Gardenia ($209,000, Aug 2025): Greater McAllen AOR #460388',
              'Active listing 300 W Gardenia ($279,900): RGVMLS, December 2025',
              'McAllen median sale price ($274,000): Redfin McAllen market report, 2025',
              'McAllen avg price/SF ($151): Movoto Q1 2026',
              'McAllen median days on market (86): Movoto Q1 2026',
              'McAllen market appreciation (+5.5% YoY): Redfin, 2025 year in review',
              'McAllen demographics / in-migration: moveBuddha 2025, U.S. Census Bureau 2024',
            ].map((s, i) => (
              <div key={i} className="flex items-start gap-3 bg-[#111827] border border-[#2a3a4a] rounded-lg p-3">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                <p className="text-slate-400 text-xs">{s}</p>
              </div>
            ))}
          </div>
        </Wrap>

        {/* ── CONTACT ── */}
        <section className="px-6 lg:px-12 py-14">
          <p className="eyebrow">Your Advisor</p>
          <div className="bg-[#1a2535] border border-[#2a3a4a] rounded-xl p-8 max-w-md">
            <p className="font-serif text-2xl text-white font-bold mb-1">Juan Jose Elizondo</p>
            <p className="text-amber-400 font-semibold mb-1">RE/MAX Elite</p>
            <p className="text-slate-400 text-sm mb-6">Residential & Commercial Real Estate · Rio Grande Valley, TX</p>
            <div className="space-y-3">
              <a href="tel:9563937828" className="flex items-center gap-3 text-slate-300 hover:text-amber-400 transition-colors text-sm">
                <Phone className="w-4 h-4 text-amber-400" />(956) 393-7828
              </a>
              <a href="mailto:elizondojuanjose@gmail.com" className="flex items-center gap-3 text-slate-300 hover:text-amber-400 transition-colors text-sm">
                <Mail className="w-4 h-4 text-amber-400" />elizondojuanjose@gmail.com
              </a>
            </div>
          </div>
        </section>

      </main>
    </div>
  )
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Check,
  FileBarChart2,
  Menu,
  PieChart,
  ShieldCheck,
  Target,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const PREVIEW_BARS = [
  { month: 'Jul', income: 72, expense: 48, incomeText: 'Rs. 175,000', expenseText: 'Rs. 116,400' },
  { month: 'Aug', income: 78, expense: 54, incomeText: 'Rs. 189,000', expenseText: 'Rs. 129,800' },
  { month: 'Sep', income: 85, expense: 51, incomeText: 'Rs. 204,000', expenseText: 'Rs. 122,500' },
  { month: 'Oct', income: 82, expense: 46, incomeText: 'Rs. 196,500', expenseText: 'Rs. 110,200' },
  { month: 'Nov', income: 92, expense: 58, incomeText: 'Rs. 213,000', expenseText: 'Rs. 135,500' },
  { month: 'Dec', income: 96, expense: 55, incomeText: 'Rs. 227,000', expenseText: 'Rs. 132,800' },
];

const ADVISOR_DEMOS = [
  {
    id: 'compare',
    label: 'Compare months',
    question: 'Compare my current month with last month and highlight where I can save more.',
    title: 'Month-over-Month Comparison Summary',
    reply:
      'Your total expenses decreased by Rs. 7,700 compared to last month while freelance income added Rs. 42,000, lifting your net savings rate to 41.5%.',
    metricA: { label: 'Food & Dining Cap', value: 'Rs. 16,200 / Rs. 15,000', tone: 'text-amber-400' },
    metricB: { label: 'Recommended Transfer', value: 'Rs. 35,000 to Reserve', tone: 'text-emerald-400' },
  },
  {
    id: 'top',
    label: 'Highest spending',
    question: 'Where am I spending the most this month?',
    title: 'Top Category Concentration',
    reply:
      'Housing & Rent leads at 36.1% of monthly outflows (Rs. 48,000), followed by Groceries (Rs. 18,400) and Food & Dining (Rs. 16,200).',
    metricA: { label: 'Discretionary Share', value: '27.4% of outflows', tone: 'text-slate-200' },
    metricB: { label: '12% Trim Potential', value: '+Rs. 4,360 / month', tone: 'text-emerald-400' },
  },
  {
    id: 'budget',
    label: 'Budget split',
    question: 'Give me a personalized 50/25/25 budget recommendation.',
    title: 'Personalized Allocation Plan',
    reply:
      'On Rs. 227,000 monthly inflows, cap essential needs at Rs. 113,500, flexible lifestyle at Rs. 56,750, and route Rs. 56,750 straight into reserves.',
    metricA: { label: 'Current Reserve Pace', value: '72.5% funded', tone: 'text-emerald-400' },
    metricB: { label: 'Target Completion', value: 'Approx. 3 months', tone: 'text-slate-200' },
  },
];

const FEATURES = [
  {
    span: 'md:col-span-2',
    icon: Wallet,
    title: '01. Smart Expense Tracking',
    body: 'Log income and expenses in seconds with payment method tagging, category filtering, instant search, and multi-column sorting. Every update recalculates your net balance and monthly trends automatically.',
  },
  {
    span: '',
    icon: Bot,
    title: '02. AI Financial Insights',
    body: 'Ask direct questions about category spikes, month-over-month deltas, and realistic savings targets grounded in your actual ledger.',
  },
  {
    span: '',
    icon: PieChart,
    title: '03. Personalized Budget Planning',
    body: 'Assign monthly spending caps per category with early amber alerts at 80% utilization and breach warnings at 100%.',
  },
  {
    span: '',
    icon: Target,
    title: '04. Savings Goal Tracking',
    body: 'Fund emergency reserves, equipment upgrades, or tuition targets with partial contributions and clear completion milestones.',
  },
  {
    span: '',
    icon: FileBarChart2,
    title: '05. Financial Reports',
    body: 'Switch between weekly and monthly views and download formatted PDF statements or CSV ledgers for your records.',
  },
];

function AnimatedNavLink({ href, to, children }) {
  const baseClass =
    'group relative py-1 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0';
  const underline = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-emerald-600 dark:bg-emerald-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out"
    />
  );

  if (to) {
    return (
      <Link to={to} className={baseClass}>
        <span>{children}</span>
        {underline}
      </Link>
    );
  }
  return (
    <a href={href} className={baseClass}>
      <span>{children}</span>
      {underline}
    </a>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState('overview');
  const [hoveredBarIndex, setHoveredBarIndex] = useState(null);
  const [activeAdvisorId, setActiveAdvisorId] = useState(ADVISOR_DEMOS[0].id);

  const activeAdvisor =
    ADVISOR_DEMOS.find((item) => item.id === activeAdvisorId) || ADVISOR_DEMOS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAFBFD] dark:bg-[#090F1E] text-slate-900 dark:text-slate-100">
        {/* Top Bar: 3-zone contract */}
        <header className="sticky top-0 z-40 bg-[#FAFBFD]/90 dark:bg-[#090F1E]/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            <Link
              to="/"
              className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0B1528] dark:bg-emerald-600 text-white text-xs font-bold transition-transform duration-200 group-hover:scale-105">
                FS
              </span>
              <span className="transition-colors duration-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                FinSight
              </span>
            </Link>

            <nav
              aria-label="Landing navigation"
              className="hidden md:flex items-center gap-7"
            >
              <AnimatedNavLink href="#features">Features</AnimatedNavLink>
              <AnimatedNavLink href="#how-it-works">How It Works</AnimatedNavLink>
              <AnimatedNavLink href="#ai-advisor">AI Advisor</AnimatedNavLink>
              <AnimatedNavLink to="/login">Login</AnimatedNavLink>
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="group relative overflow-hidden hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
                />
                <span className="relative">Get Started</span>
                <ArrowRight className="relative w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle mobile menu"
                className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3"
              >
                <a
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-700"
                >
                  Features
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-700"
                >
                  How It Works
                </a>
                <a
                  href="#ai-advisor"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-700"
                >
                  AI Advisor
                </a>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2.5 px-4 text-sm font-medium rounded-lg bg-[#0B1528] text-white dark:bg-emerald-600"
                >
                  Get Started
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5"
            >
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                AI Personal Finance Advisor
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                Clear financial decisions, built around your daily cashflow.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                Track income and expenses in PKR or global currencies, enforce realistic category budgets, fund savings milestones, and ask plain-language questions about your spending patterns.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/register"
                  className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 whitespace-nowrap shrink-0"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />
                  <span className="relative">Get Started</span>
                  <ArrowRight className="relative w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <a
                  href="#features"
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
                >
                  <span>Explore Features</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-y-0.5 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                  >
                    ↓
                  </span>
                </a>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6">
                {[
                  { value: 'PKR', label: 'Native Rs. formatting' },
                  { value: '6 Months', label: 'Cashflow trend tracking' },
                  { value: 'PDF & CSV', label: 'Instant statement exports' },
                ].map((stat) => (
                  <div
                    key={stat.value}
                    className="group cursor-default transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <p className="font-mono-nums text-xl font-semibold text-slate-900 dark:text-white transition-colors duration-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Interactive Product Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="lg:col-span-7"
            >
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden transition-shadow duration-300 hover:shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#0B1528] text-white">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span>FinSight Workspace</span>
                    <span aria-hidden="true">/</span>
                    <span className="text-white font-medium">Monthly Command View</span>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-800">
                    {[
                      { id: 'overview', label: 'Cashflow' },
                      { id: 'budgets', label: 'Budgets' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        className={`relative px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          activePreviewTab === tab.id
                            ? 'text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {activePreviewTab === tab.id && (
                          <motion.span
                            layoutId="hero-preview-tab"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-md bg-emerald-600"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
                    {[
                      { label: 'Net Balance', value: 'Rs. 564,200', tone: 'text-slate-900 dark:text-white' },
                      { label: 'Monthly Income', value: 'Rs. 227,000', tone: 'text-emerald-700 dark:text-emerald-400' },
                      { label: 'Expenses', value: 'Rs. 132,800', tone: 'text-slate-900 dark:text-white' },
                      { label: 'Savings Rate', value: '41.5%', tone: 'text-emerald-700 dark:text-emerald-400' },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="group rounded-lg p-1.5 -m-1.5 transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {metric.label}
                        </p>
                        <p
                          className={`mt-1 font-mono-nums text-lg font-semibold transition-transform duration-200 group-hover:translate-x-0.5 ${metric.tone}`}
                        >
                          {metric.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {activePreviewTab === 'overview' ? (
                      <motion.div
                        key="overview"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end"
                      >
                        <div className="sm:col-span-7">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              6-Month Income vs Expenses
                            </p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#0B1528] dark:bg-slate-400" />
                                Income
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                                Expenses
                              </span>
                            </div>
                          </div>

                          <div className="h-40 flex items-end justify-between gap-3 pt-4 border-b border-slate-200 dark:border-slate-800 relative">
                            {PREVIEW_BARS.map((bar, idx) => {
                              const isHovered = hoveredBarIndex === idx;
                              return (
                                <div
                                  key={bar.month}
                                  onMouseEnter={() => setHoveredBarIndex(idx)}
                                  onMouseLeave={() => setHoveredBarIndex(null)}
                                  className="relative flex-1 flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
                                >
                                  {isHovered && (
                                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[10px] font-mono-nums whitespace-nowrap shadow-md pointer-events-none">
                                      {bar.incomeText} / {bar.expenseText}
                                    </div>
                                  )}
                                  <div className="w-full flex items-end justify-center gap-1 h-32">
                                    <motion.div
                                      initial={{ scaleY: 0 }}
                                      animate={{ scaleY: isHovered ? 1.05 : 1 }}
                                      transition={{
                                        duration: 0.45,
                                        delay: idx * 0.04,
                                        ease: EASE_OUT_EXPO,
                                      }}
                                      className={`w-3 rounded-t origin-bottom transition-colors duration-150 ${
                                        isHovered
                                          ? 'bg-slate-700 dark:bg-slate-200'
                                          : 'bg-[#0B1528] dark:bg-slate-400'
                                      }`}
                                      style={{ height: `${bar.income}%` }}
                                    />
                                    <motion.div
                                      initial={{ scaleY: 0 }}
                                      animate={{ scaleY: isHovered ? 1.05 : 1 }}
                                      transition={{
                                        duration: 0.45,
                                        delay: idx * 0.04 + 0.05,
                                        ease: EASE_OUT_EXPO,
                                      }}
                                      className={`w-3 rounded-t origin-bottom transition-colors duration-150 ${
                                        isHovered ? 'bg-emerald-500' : 'bg-emerald-600'
                                      }`}
                                      style={{ height: `${bar.expense}%` }}
                                    />
                                  </div>
                                  <span
                                    className={`text-[11px] transition-colors ${
                                      isHovered
                                        ? 'font-semibold text-slate-900 dark:text-white'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {bar.month}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="sm:col-span-5 space-y-3">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Advisor Observation
                          </p>
                          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {hoveredBarIndex !== null
                              ? `${PREVIEW_BARS[hoveredBarIndex].month} inflows totaled ${PREVIEW_BARS[hoveredBarIndex].incomeText} against ${PREVIEW_BARS[hoveredBarIndex].expenseText} in recorded expenses.`
                              : 'Dining expenses dropped 18% compared to last month, freeing an extra Rs. 5,300 toward your Emergency Reserve target.'}
                          </p>
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400">
                              Emergency Reserve
                            </span>
                            <span className="font-mono-nums font-medium text-emerald-700 dark:text-emerald-400">
                              72.5% funded
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="budgets"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="space-y-4"
                      >
                        {[
                          { name: 'Housing & Rent', spent: 'Rs. 48,000', limit: 'Rs. 50,000', pct: 96, tone: 'bg-amber-600' },
                          { name: 'Groceries', spent: 'Rs. 18,400', limit: 'Rs. 22,000', pct: 84, tone: 'bg-emerald-600' },
                          { name: 'Food & Dining', spent: 'Rs. 16,200', limit: 'Rs. 15,000', pct: 100, tone: 'bg-red-600' },
                        ].map((row, idx) => (
                          <div key={row.name}>
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                {row.name}
                              </span>
                              <span className="font-mono-nums text-slate-500 dark:text-slate-400">
                                {row.spent} / {row.limit}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                                className={`h-full rounded-full origin-left ${row.tone}`}
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section — Asymmetric Bento Grid */}
        <section
          id="features"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="max-w-2xl"
            >
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Core Capabilities
              </p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Structured money management without spreadsheet friction
              </h2>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <motion.div
                    key={feat.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.05,
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`group ${feat.span} p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-900 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-600/40 dark:hover:border-emerald-500/40 hover:shadow-md`}
                  >
                    <div className="inline-flex p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 transition-transform duration-200 group-hover:scale-105">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-semibold text-slate-900 dark:text-white transition-colors duration-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                      {feat.body}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-20 border-t border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="lg:col-span-4"
              >
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Workflow
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Three deliberate habits that compound monthly
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Designed for students, freelancers, and salaried professionals who want clarity in under five minutes a week.
                </p>
              </motion.div>

              <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {[
                  {
                    step: '01. Track your money',
                    detail:
                      'Record salary deposits, freelance invoices, and daily expenses across cash, bank transfers, and mobile wallets.',
                  },
                  {
                    step: '02. Analyze your finances',
                    detail:
                      'Inspect category concentration, compare current month outflows against prior months, and catch recurring subscription drift.',
                  },
                  {
                    step: '03. Improve your financial decisions',
                    detail:
                      'Adjust category limits before overspending happens and redirect monthly cash surpluses straight into savings goals.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                    className="group py-6 px-3 -mx-3 rounded-lg flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8 transition-colors duration-200 hover:bg-slate-100/70 dark:hover:bg-slate-900/70"
                  >
                    <h3 className="sm:w-64 shrink-0 font-display text-lg font-semibold text-slate-900 dark:text-white transition-all duration-200 group-hover:translate-x-1.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                      {item.step}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.detail}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Advisor Showcase */}
        <section
          id="ai-advisor"
          className="py-20 border-t border-slate-200 dark:border-slate-800 bg-[#0B1528] text-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5"
            >
              <p className="text-sm font-medium text-emerald-400">AI Financial Advisor</p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Ask plain questions about your real spending
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
                Instead of decoding raw spreadsheets, review automated observations on top spending categories, unusual expense spikes, and personalized 50/25/25 budget targets.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {[
                  'One-click prompts for monthly expense breakdowns',
                  'Month-over-month income and outflow comparisons',
                  'Goal completion estimates based on your actual surplus',
                ].map((line) => (
                  <li
                    key={line}
                    className="group flex items-center gap-2.5 transition-transform duration-200 hover:translate-x-1"
                  >
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="group-hover:text-white transition-colors">{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  to="/register"
                  className="group relative overflow-hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <span className="relative">Try the Advisor Workspace</span>
                  <ArrowRight className="relative w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-7 space-y-3">
              {/* Interactive prompt selector */}
              <div className="flex flex-wrap items-center gap-2">
                {ADVISOR_DEMOS.map((demo) => (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => setActiveAdvisorId(demo.id)}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      activeAdvisorId === demo.id
                        ? 'border-emerald-500 bg-emerald-600/20 text-emerald-300'
                        : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    {demo.label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-slate-900 border border-slate-800 p-5 sm:p-6 min-h-[260px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeAdvisor.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="space-y-4"
                  >
                    <div className="flex justify-end">
                      <div className="max-w-md rounded-xl rounded-br-xs bg-emerald-600 text-white px-4 py-3 text-sm">
                        {activeAdvisor.question}
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="flex-1 rounded-xl rounded-tl-xs bg-slate-800/80 border border-slate-700/80 p-4 text-sm space-y-2.5">
                        <p className="font-semibold text-white">{activeAdvisor.title}</p>
                        <p className="text-slate-300 leading-relaxed">{activeAdvisor.reply}</p>
                        <div className="pt-2 border-t border-slate-700/80 grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-slate-400">{activeAdvisor.metricA.label}</span>
                            <p className={`font-mono-nums mt-0.5 ${activeAdvisor.metricA.tone}`}>
                              {activeAdvisor.metricA.value}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-400">{activeAdvisor.metricB.label}</span>
                            <p className={`font-mono-nums mt-0.5 ${activeAdvisor.metricB.tone}`}>
                              {activeAdvisor.metricB.value}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits & Proof */}
        <section className="py-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  {
                    icon: TrendingUp,
                    title: 'Built for Irregular & Salaried Income',
                    body: 'Combine fixed monthly salaries with variable freelance retainers without distorting your monthly budget baseline.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Early Budget Breach Prevention',
                    body: 'Visual progress thresholds turn amber at 80% and crimson at 100%, helping you course-correct mid-month.',
                  },
                  {
                    icon: Target,
                    title: 'Goal-First Cash Allocation',
                    body: 'Separate daily spending cash from dedicated reserves for emergencies, tuition, hardware upgrades, or travel.',
                  },
                  {
                    icon: FileBarChart2,
                    title: 'Audit-Ready Exports',
                    body: 'Export clean PDF financial summaries or CSV transaction sheets anytime for personal tax prep or project reviews.',
                  },
                ].map((benefit, idx) => {
                  const Icon = benefit.icon;
                  return (
                    <motion.div
                      key={benefit.title}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                      className="group space-y-2 rounded-lg p-3 -m-3 transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                    >
                      <Icon className="w-5 h-5 text-emerald-700 dark:text-emerald-400 transition-transform duration-200 group-hover:scale-110" />
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white transition-colors duration-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                        {benefit.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {benefit.body}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="lg:col-span-5 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-900 transition-all duration-200 hover:border-emerald-600/35 hover:shadow-sm"
              >
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  “Before FinSight, my freelance retainers and household bills lived in scattered bank screenshots. Within two months of tracking category caps in PKR, I cut unplanned dining spend by 22% and funded my six-month reserve ahead of schedule.”
                </p>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3.5">
                  <img
                    src="/src/assets/images/avatar_advisor.jpg"
                    alt="Ahsan Mahmood"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Ahsan Mahmood
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Product Designer · Islamabad, Pakistan
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 border-t border-slate-200 dark:border-slate-800">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className="max-w-4xl mx-auto px-4 sm:px-6 text-center"
          >
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Start managing your finances with clarity today
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              Create an account in seconds or explore the interactive workspace with preloaded PKR financial data.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
                />
                <span className="relative">Create Free Account</span>
                <ArrowRight className="relative w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
              >
                <span>Sign In</span>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 py-10 bg-white dark:bg-slate-900/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-slate-900 dark:text-white">
                FinSight
              </span>
              <span aria-hidden="true">·</span>
              <span>AI Personal Finance Advisor</span>
            </div>
            <div className="flex items-center gap-6">
              <AnimatedNavLink href="#features">Features</AnimatedNavLink>
              <AnimatedNavLink href="#how-it-works">How It Works</AnimatedNavLink>
              <AnimatedNavLink to="/login">Login</AnimatedNavLink>
              <AnimatedNavLink to="/register">Get Started</AnimatedNavLink>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

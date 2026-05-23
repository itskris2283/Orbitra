import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const features = [
  {
    icon: '📤',
    title: 'Upload Documents',
    desc: 'Drag and drop your flight tickets, hotel reservations, or any travel document.',
  },
  {
    icon: '🔍',
    title: 'Smart OCR Extraction',
    desc: 'Our AI-powered OCR extracts all relevant details from your documents automatically.',
  },
  {
    icon: '🧠',
    title: 'AI Itinerary Generation',
    desc: 'Gemini AI crafts a personalized day-by-day itinerary with local tips, dining, and attractions.',
  },
  {
    icon: '🔗',
    title: 'Share with Anyone',
    desc: 'Generate a shareable link to send your itinerary to family and friends instantly.',
  },
];

const stats = [
  { label: 'Trips Planned', value: '10,000+' },
  { label: 'Documents Processed', value: '50,000+' },
  { label: 'Countries Covered', value: '190+' },
  { label: 'Happy Travelers', value: '8,000+' },
];

const Landing = () => {
  return (
    <div className="min-h-screen hero-gradient grid-bg">
      <Navbar />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        {/* Glow orbs */}
        <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute top-20 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)' }}>
            <span className="text-xs font-semibold text-indigo-300">✨ Powered by Google Gemini AI</span>
          </div>

          {/* Headline */}
          <h1 className="text-6xl md:text-7xl font-black leading-none mb-6"
            style={{ fontFamily: 'Outfit, sans-serif' }}>
            Travel smarter with{' '}
            <span className="gradient-text">AI</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
            Upload your booking documents and let Orbitra create a stunning, personalized travel itinerary in seconds.
            No more manual planning.
          </p>

          {/* CTA buttons */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary px-8 py-3.5 text-base rounded-xl"
              >
                🚀 Start Planning for Free
              </motion.button>
            </Link>
            <Link to="/login">
              <button className="btn-secondary px-8 py-3.5 text-base rounded-xl">
                Sign In
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Mock UI preview */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-20 relative"
        >
          <div className="glass rounded-2xl overflow-hidden p-1 max-w-4xl mx-auto glow">
            <div className="rounded-xl overflow-hidden"
              style={{ background: 'rgba(17,24,39,0.8)', minHeight: '280px' }}>
              {/* Fake dashboard preview */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <div className="ml-4 h-5 skeleton flex-1 max-w-xs rounded" />
                </div>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { label: 'Total Trips', val: '12', icon: '✈️' },
                    { label: 'Countries', val: '8', icon: '🌍' },
                    { label: 'Days Planned', val: '87', icon: '📅' },
                  ].map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="stat-card"
                    >
                      <p className="text-2xl mb-1">{s.icon}</p>
                      <p className="text-2xl font-bold text-white">{s.val}</p>
                      <p className="text-xs text-slate-500">{s.label}</p>
                    </motion.div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { dest: 'Paris, France', dates: 'Jun 15 → Jun 22', days: 7, color: 'from-indigo-500 to-purple-500' },
                    { dest: 'Tokyo, Japan', dates: 'Aug 3 → Aug 14', days: 11, color: 'from-blue-500 to-cyan-500' },
                  ].map((t, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + i * 0.15 }}
                      className="glass-card overflow-hidden"
                    >
                      <div className={`h-1.5 w-full bg-gradient-to-r ${t.color}`} />
                      <div className="p-4">
                        <p className="font-semibold text-white text-sm">{t.dest}</p>
                        <p className="text-xs text-slate-400 mt-1">{t.dates}</p>
                        <span className="badge badge-primary mt-2">🗓️ {t.days} days</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Floating badges */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -top-4 -right-4 glass-card px-4 py-2 hidden md:block"
          >
            <p className="text-xs text-slate-300">✨ <span className="text-indigo-400 font-semibold">AI Generated</span> in 12s</p>
          </motion.div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, delay: 2 }}
            className="absolute -bottom-4 -left-4 glass-card px-4 py-2 hidden md:block"
          >
            <p className="text-xs text-slate-300">🔗 Share link <span className="text-indigo-400 font-semibold">copied!</span></p>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl font-black gradient-text" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  {stat.value}
                </p>
                <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
            How it <span className="gradient-text">works</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            From document upload to beautiful itinerary in four simple steps
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 relative overflow-hidden"
            >
              {/* Step number */}
              <div className="absolute top-4 right-4 text-5xl font-black opacity-5 text-white select-none"
                style={{ fontFamily: 'Outfit, sans-serif' }}>
                {i + 1}
              </div>
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA section */}
      <section className="py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto px-6 text-center"
        >
          <div className="glass rounded-3xl p-12 gradient-border">
            <h2 className="text-4xl font-black mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Ready to plan your next adventure?
            </h2>
            <p className="text-slate-400 mb-8 text-lg">
              Join thousands of travelers who use Orbitra to plan smarter trips.
            </p>
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary px-10 py-4 text-lg rounded-2xl"
              >
                🌍 Create Your Itinerary — Free
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <span className="text-white font-bold text-xs">O</span>
            </div>
            <span className="font-bold gradient-text" style={{ fontFamily: 'Outfit, sans-serif' }}>Orbitra</span>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} Orbitra. Built with ❤️ using MERN + AI.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

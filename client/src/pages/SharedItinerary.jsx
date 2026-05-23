import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { shareAPI } from '../services/api';
import ItineraryTimeline from '../components/ItineraryTimeline';
import LoadingSkeleton from '../components/LoadingSkeleton';
import toast from 'react-hot-toast';

const SharedItinerary = () => {
  const { shareId } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await shareAPI.getShared(shareId);
        setItinerary(data.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [shareId]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied!');
  };

  if (loading) {
    return (
      <div className="min-h-screen hero-gradient grid-bg flex items-center justify-center">
        <div className="max-w-3xl w-full mx-auto px-4">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
          </div>
          <LoadingSkeleton type="detail" />
        </div>
      </div>
    );
  }

  if (error || !itinerary) {
    return (
      <div className="min-h-screen hero-gradient grid-bg flex items-center justify-center">
        <div className="text-center px-6">
          <div className="text-7xl mb-6">🔍</div>
          <h1 className="text-3xl font-bold text-white mb-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Itinerary not found
          </h1>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            This shared itinerary may have been deleted or the link is invalid.
          </p>
          <Link to="/">
            <button className="btn-primary px-8 py-3 rounded-xl">
              Go to Orbitra →
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const gen = itinerary.generatedItinerary;
  const structured = itinerary.structuredData;
  const tabs = [
    { id: 'itinerary', label: '🗺️ Itinerary' },
    { id: 'details', label: '📋 Details' },
    { id: 'tips', label: '💡 Tips' },
  ];

  return (
    <div className="min-h-screen" style={{ background: '#080c14' }}>
      {/* Top bar */}
      <div className="glass-strong sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <span className="text-white font-bold text-xs">O</span>
            </div>
            <span className="font-bold gradient-text text-sm" style={{ fontFamily: 'Outfit, sans-serif' }}>Orbitra</span>
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={handleCopyLink} className="btn-secondary text-xs py-1.5 px-3">
              🔗 Copy Link
            </button>
            <Link to="/register">
              <button className="btn-primary text-xs py-1.5 px-3">
                Plan My Trip
              </button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, #6366f1, transparent 60%)' }} />
          <div className="relative">
            {/* Shared by */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white' }}>
                {itinerary.userId?.name?.charAt(0).toUpperCase() || 'O'}
              </div>
              <p className="text-slate-400 text-sm">
                Shared by <span className="text-white font-medium">{itinerary.userId?.name || 'an Orbitra user'}</span>
              </p>
              <span className="badge badge-primary ml-auto">🔗 Shared Itinerary</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white mb-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {gen?.title || itinerary.destination}
            </h1>

            {gen?.summary && (
              <p className="text-slate-300 text-base leading-relaxed mb-4 max-w-2xl">
                {gen.summary}
              </p>
            )}

            {/* Key stats */}
            <div className="flex flex-wrap gap-4">
              {itinerary.destination && (
                <div className="flex items-center gap-1.5 text-sm text-slate-300">
                  <span>📍</span> {itinerary.destination}
                </div>
              )}
              {itinerary.travelDates && (
                <div className="flex items-center gap-1.5 text-sm text-slate-300">
                  <span>📅</span> {itinerary.travelDates}
                </div>
              )}
              {gen?.totalDays && (
                <div className="flex items-center gap-1.5 text-sm text-slate-300">
                  <span>🗓️</span> {gen.totalDays} days
                </div>
              )}
              {structured?.travelerName && (
                <div className="flex items-center gap-1.5 text-sm text-slate-300">
                  <span>👤</span> {structured.travelerName}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Tab nav */}
        <div className="flex gap-1 p-1 mb-6 rounded-xl"
          style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
              style={activeTab === tab.id ? {
                background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))',
                border: '1px solid rgba(99,102,241,0.3)',
              } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'itinerary' && <ItineraryTimeline itinerary={gen} />}

          {activeTab === 'details' && (
            <div className="space-y-4">
              {structured?.destinations?.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-slate-300 mb-3">📍 Destinations</h3>
                  <div className="flex flex-wrap gap-2">
                    {structured.destinations.map((d, i) => (
                      <span key={i} className="badge badge-primary">{d}</span>
                    ))}
                  </div>
                </div>
              )}
              {structured?.flights?.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-slate-300 mb-3">✈️ Flights</h3>
                  {structured.flights.map((f, i) => (
                    <div key={i} className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 mb-2">
                      <p className="text-sm font-medium text-blue-300">{f.flightNumber} — {f.airline}</p>
                      <p className="text-xs text-slate-400 mt-1">{f.from} → {f.to} · {f.departureDate}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="space-y-4">
              {gen?.localTips?.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-slate-300 mb-4">💡 Local Tips</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {gen.localTips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                        style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                        <span className="text-indigo-400 font-bold text-sm flex-shrink-0">{i + 1}.</span>
                        <p className="text-sm text-slate-300 leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!gen?.localTips?.length && (
                <div className="text-center py-10 text-slate-500">No tips available.</div>
              )}
            </div>
          )}
        </motion.div>

        {/* CTA footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 glass-card p-8 text-center gradient-border"
        >
          <div className="text-4xl mb-4">🚀</div>
          <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Plan your own trip with AI
          </h2>
          <p className="text-slate-400 mb-6 max-w-md mx-auto text-sm">
            Upload your travel documents and get a personalized itinerary like this one in seconds.
          </p>
          <Link to="/register">
            <button className="btn-primary px-8 py-3 rounded-xl text-base">
              Get Started Free →
            </button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default SharedItinerary;

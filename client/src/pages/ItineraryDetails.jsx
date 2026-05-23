import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { itineraryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import ItineraryTimeline from '../components/ItineraryTimeline';
import TripSummary from '../components/TripSummary';
import LoadingSkeleton from '../components/LoadingSkeleton';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'itinerary', label: '🗺️ Itinerary', icon: '🗺️' },
  { id: 'summary', label: '📋 Trip Details', icon: '📋' },
  { id: 'packing', label: '🧳 Packing List', icon: '🧳' },
  { id: 'tips', label: '💡 Local Tips', icon: '💡' },
  { id: 'budget', label: '💰 Budget', icon: '💰' },
];

const ItineraryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    fetchItinerary();
  }, [id]);

  const fetchItinerary = async () => {
    try {
      setLoading(true);
      const { data } = await itineraryAPI.getById(id);
      setItinerary(data.data);
    } catch {
      toast.error('Itinerary not found');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/share/${itinerary.shareId}`;
    navigator.clipboard.writeText(url);
    toast.success('🔗 Share link copied to clipboard!');
  };

  const handleRegenerate = async () => {
    if (!window.confirm('Regenerate this itinerary? Your current itinerary will be replaced.')) return;
    setRegenerating(true);
    try {
      const { data } = await itineraryAPI.regenerate(id);
      setItinerary(data.data);
      toast.success('Itinerary regenerated! ✨');
    } catch {
      toast.error('Regeneration failed');
    } finally {
      setRegenerating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this itinerary? This cannot be undone.')) return;
    try {
      await itineraryAPI.delete(id);
      toast.success('Itinerary deleted');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: '#080c14' }}>
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <LoadingSkeleton type="detail" />
        </div>
      </div>
    );
  }

  const gen = itinerary?.generatedItinerary;
  const structured = itinerary?.structuredData;
  const packingList = gen?.packingList;
  const localTips = gen?.localTips || [];
  const budget = gen?.budgetEstimate;
  const weather = gen?.weatherInfo;
  const practical = gen?.practicalInfo;

  return (
    <div className="min-h-screen" style={{ background: '#080c14' }}>
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors group">
          <span className="transition-transform group-hover:-translate-x-1">←</span>
          Back to Dashboard
        </Link>

        {/* Hero header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-6 relative overflow-hidden"
        >
          {/* BG gradient */}
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top right, #6366f1, transparent 60%)' }} />

          <div className="flex flex-col md:flex-row md:items-start gap-6 relative">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="badge badge-primary">AI Generated</span>
                {gen?.totalDays && (
                  <span className="badge badge-success">🗓️ {gen.totalDays} days</span>
                )}
              </div>

              <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {gen?.title || itinerary.destination}
              </h1>

              <p className="text-slate-400 text-sm mb-4 max-w-2xl leading-relaxed">
                {gen?.summary || 'Your AI-generated travel itinerary is ready to explore.'}
              </p>

              {itinerary.travelDates && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <span>📅</span>
                  <span>{itinerary.travelDates}</span>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                onClick={handleShare}
                className="btn-primary py-2.5 px-5 flex items-center gap-2"
              >
                🔗 Share
              </motion.button>
              <button
                onClick={handleRegenerate}
                disabled={regenerating}
                className="btn-secondary py-2.5 px-4 flex items-center gap-2"
              >
                {regenerating ? (
                  <span className="w-4 h-4 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full animate-spin" />
                ) : '🔄'} Regenerate
              </button>
              <button onClick={handleDelete} className="btn-danger py-2.5 px-4">
                🗑️
              </button>
            </div>
          </div>

          {/* Practical info mini bar */}
          {practical && (
            <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-white/5">
              {practical.currency && (
                <div className="text-xs text-slate-400">
                  <span className="text-slate-500 mr-1">💱</span> {practical.currency}
                </div>
              )}
              {practical.language && (
                <div className="text-xs text-slate-400">
                  <span className="text-slate-500 mr-1">🗣️</span> {practical.language}
                </div>
              )}
              {practical.bestTimeToVisit && (
                <div className="text-xs text-slate-400">
                  <span className="text-slate-500 mr-1">🌤️</span> {practical.bestTimeToVisit}
                </div>
              )}
              {weather?.temperature && (
                <div className="text-xs text-slate-400">
                  <span className="text-slate-500 mr-1">🌡️</span> {weather.temperature}
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-1 p-1 mb-6 rounded-xl overflow-x-auto"
          style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-max px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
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

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'itinerary' && (
              <ItineraryTimeline itinerary={gen} />
            )}

            {activeTab === 'summary' && (
              <TripSummary structuredData={structured} generatedItinerary={gen} />
            )}

            {activeTab === 'packing' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {packingList && Object.entries(packingList).map(([category, items]) => (
                  <div key={category} className="glass-card p-5">
                    <h3 className="text-sm font-semibold text-slate-300 mb-3 capitalize flex items-center gap-2">
                      <span>{
                        { essentials: '🔑', clothing: '👗', electronics: '📱', documents: '📄' }[category] || '📦'
                      }</span>
                      {category}
                    </h3>
                    <ul className="space-y-2">
                      {(Array.isArray(items) ? items : []).map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                          <span className="text-indigo-400 mt-0.5 flex-shrink-0">○</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {!packingList && (
                  <div className="col-span-2 text-center py-10 text-slate-500">
                    <p>No packing list available for this itinerary.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tips' && (
              <div className="space-y-4">
                {/* Weather */}
                {weather && (
                  <div className="glass-card p-5">
                    <h3 className="text-sm font-semibold text-slate-300 mb-3">🌤️ Weather & Climate</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {weather.general && (
                        <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                          <p className="text-xs text-slate-500 mb-1">Overview</p>
                          <p className="text-sm text-slate-300">{weather.general}</p>
                        </div>
                      )}
                      {weather.temperature && (
                        <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/20">
                          <p className="text-xs text-slate-500 mb-1">Temperature</p>
                          <p className="text-sm text-slate-300">{weather.temperature}</p>
                        </div>
                      )}
                      {weather.whatToExpect && (
                        <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/20">
                          <p className="text-xs text-slate-500 mb-1">What to Expect</p>
                          <p className="text-sm text-slate-300">{weather.whatToExpect}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Local tips */}
                {localTips.length > 0 && (
                  <div className="glass-card p-5">
                    <h3 className="text-sm font-semibold text-slate-300 mb-3">💡 Insider Local Tips</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {localTips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                          style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                          <span className="text-indigo-400 font-bold text-sm flex-shrink-0">{i + 1}.</span>
                          <p className="text-sm text-slate-300 leading-relaxed">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Emergency info */}
                {gen?.emergencyInfo && (
                  <div className="glass-card p-5 border border-red-500/20">
                    <h3 className="text-sm font-semibold text-red-300 mb-3">🚨 Emergency Info</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {gen.emergencyInfo.emergencyNumber && (
                        <div>
                          <p className="text-xs text-slate-500 mb-0.5">Emergency Number</p>
                          <p className="text-sm text-white font-semibold">{gen.emergencyInfo.emergencyNumber}</p>
                        </div>
                      )}
                      {gen.emergencyInfo.touristPolice && (
                        <div>
                          <p className="text-xs text-slate-500 mb-0.5">Tourist Police</p>
                          <p className="text-sm text-slate-300">{gen.emergencyInfo.touristPolice}</p>
                        </div>
                      )}
                      {gen.emergencyInfo.nearestHospital && (
                        <div>
                          <p className="text-xs text-slate-500 mb-0.5">Medical</p>
                          <p className="text-sm text-slate-300">{gen.emergencyInfo.nearestHospital}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {!localTips.length && !weather && (
                  <div className="text-center py-10 text-slate-500">No tips available for this itinerary.</div>
                )}
              </div>
            )}

            {activeTab === 'budget' && (
              <div className="space-y-4">
                {budget ? (
                  <>
                    {/* Total */}
                    <div className="glass-card p-6 text-center gradient-border">
                      <p className="text-slate-400 text-sm mb-2">Estimated Total Trip Cost</p>
                      <p className="text-4xl font-black gradient-text" style={{ fontFamily: 'Outfit, sans-serif' }}>
                        {budget.total}
                      </p>
                      {budget.currency && (
                        <p className="text-slate-500 text-sm mt-1">in {budget.currency}</p>
                      )}
                    </div>

                    {/* Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { key: 'accommodation', label: 'Accommodation', icon: '🏨', color: 'purple' },
                        { key: 'food', label: 'Food & Dining', icon: '🍽️', color: 'green' },
                        { key: 'activities', label: 'Activities', icon: '🎭', color: 'blue' },
                        { key: 'transportation', label: 'Transportation', icon: '🚌', color: 'orange' },
                      ].map(({ key, label, icon, color }) =>
                        budget[key] ? (
                          <div key={key} className="glass-card p-4 flex items-center gap-4">
                            <div className="text-2xl">{icon}</div>
                            <div className="flex-1">
                              <p className="text-xs text-slate-500">{label}</p>
                              <p className="text-sm font-semibold text-white">{budget[key]}</p>
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10 text-slate-500">No budget estimate available.</div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ItineraryDetails;

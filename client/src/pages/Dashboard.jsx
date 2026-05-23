import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { itineraryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import ItineraryCard from '../components/ItineraryCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import toast from 'react-hot-toast';

const StatCard = ({ icon, value, label, gradient }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    className="stat-card flex items-center gap-4"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 bg-gradient-to-br ${gradient} bg-opacity-20`}
      style={{ background: 'rgba(99,102,241,0.1)' }}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchItineraries();
  }, []);

  const fetchItineraries = async () => {
    try {
      setLoading(true);
      const { data } = await itineraryAPI.getAll();
      setItineraries(data.data || []);
    } catch (err) {
      toast.error('Failed to load itineraries');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    await itineraryAPI.delete(id);
    setItineraries(prev => prev.filter(it => it._id !== id));
  };

  const filtered = itineraries.filter(it =>
    it.destination?.toLowerCase().includes(search.toLowerCase()) ||
    it.travelDates?.toLowerCase().includes(search.toLowerCase())
  );

  const totalDays = itineraries.reduce((sum, it) => {
    return sum + (it.generatedItinerary?.totalDays || 0);
  }, 0);

  const countries = new Set(
    itineraries.map(it => it.destination?.split(',').pop()?.trim()).filter(Boolean)
  ).size;

  return (
    <div className="min-h-screen" style={{ background: '#080c14' }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-slate-400">
            {itineraries.length === 0
              ? 'Upload your first travel document to get started'
              : `You have ${itineraries.length} trip${itineraries.length !== 1 ? 's' : ''} planned`}
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="✈️" value={itineraries.length} label="Trips Planned" gradient="from-indigo-500 to-purple-500" />
          <StatCard icon="🌍" value={countries} label="Countries" gradient="from-blue-500 to-cyan-500" />
          <StatCard icon="📅" value={totalDays} label="Days Planned" gradient="from-purple-500 to-pink-500" />
          <StatCard icon="🔗" value={itineraries.length} label="Shareable Links" gradient="from-pink-500 to-rose-500" />
        </div>

        {/* Action bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search destinations or dates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10 w-full"
              id="search-itineraries"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/upload')}
            className="btn-primary px-6 py-2.5 flex items-center gap-2 whitespace-nowrap"
          >
            <span>✈️</span> Plan New Trip
          </motion.button>
        </div>

        {/* Itineraries Grid */}
        {loading ? (
          <LoadingSkeleton type="card" count={3} />
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-16 text-center"
          >
            <div className="text-7xl mb-6 animate-float inline-block">🌍</div>
            <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {search ? 'No trips match your search' : 'No trips planned yet'}
            </h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              {search
                ? 'Try a different search term'
                : 'Upload your travel documents and let AI create a beautiful itinerary for your next adventure.'}
            </p>
            {!search && (
              <Link to="/upload">
                <button className="btn-primary px-8 py-3 text-base rounded-xl">
                  🚀 Upload First Document
                </button>
              </Link>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((itinerary, i) => (
              <motion.div
                key={itinerary._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <ItineraryCard itinerary={itinerary} onDelete={handleDelete} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

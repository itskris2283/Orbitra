import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';

const ItineraryCard = ({ itinerary, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this itinerary? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await onDelete(itinerary._id);
      toast.success('Itinerary deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/share/${itinerary.shareId}`;
    navigator.clipboard.writeText(url);
    toast.success('Share link copied to clipboard!');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
      });
    } catch { return dateStr; }
  };

  const initials = itinerary.destination
    ?.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || '??';

  const colors = [
    'from-indigo-500 to-purple-500',
    'from-purple-500 to-pink-500',
    'from-blue-500 to-indigo-500',
    'from-pink-500 to-rose-500',
    'from-teal-500 to-cyan-500',
  ];
  const colorIndex = itinerary._id?.charCodeAt(0) % colors.length || 0;
  const gradient = colors[colorIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="glass-card overflow-hidden"
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      {/* Color header */}
      <div className={`h-2 w-full bg-gradient-to-r ${gradient}`} />

      <div className="p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-bold text-sm">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white truncate text-sm leading-tight">
              {itinerary.destination || 'Unknown Destination'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {itinerary.travelDates || 'Dates not specified'}
            </p>
          </div>
        </div>

        {/* Trip title */}
        {itinerary.generatedItinerary?.title && (
          <p className="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">
            {itinerary.generatedItinerary.title}
          </p>
        )}

        {/* Stats */}
        <div className="flex gap-3 mb-4">
          <span className="badge badge-primary">
            🗓️ {itinerary.generatedItinerary?.totalDays || '?'} days
          </span>
          <span className="text-xs text-slate-500">
            Created {formatDate(itinerary.createdAt)}
          </span>
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-white/5">
          <Link to={`/itinerary/${itinerary._id}`} className="flex-1">
            <button className="btn-primary w-full text-xs py-2">
              View Details
            </button>
          </Link>
          <button
            onClick={handleShare}
            className="btn-secondary text-xs py-2 px-3"
            title="Copy share link"
          >
            🔗
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-danger text-xs py-2 px-3"
            title="Delete"
          >
            {deleting ? '...' : '🗑️'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ItineraryCard;

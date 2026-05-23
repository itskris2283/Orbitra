import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TimeSlot = ({ slot, data }) => {
  if (!data?.activity) return null;
  const icons = { morning: '🌅', afternoon: '☀️', evening: '🌙' };
  const colors = {
    morning: 'border-amber-500/30 bg-amber-500/5',
    afternoon: 'border-blue-500/30 bg-blue-500/5',
    evening: 'border-purple-500/30 bg-purple-500/5',
  };

  return (
    <div className={`rounded-xl p-4 border ${colors[slot]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icons[slot]}</span>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{slot}</span>
        {data.duration && (
          <span className="ml-auto text-xs text-slate-500">{data.duration}</span>
        )}
      </div>
      <p className="text-slate-200 text-sm leading-relaxed">{data.activity}</p>
      {data.tips && (
        <p className="text-slate-500 text-xs mt-2 italic">💡 {data.tips}</p>
      )}
    </div>
  );
};

const DayCard = ({ day, isActive, onClick }) => {
  return (
    <motion.div
      className={`day-card p-5 cursor-pointer ${isActive ? 'active' : ''}`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center gap-4">
        {/* Day number */}
        <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 transition-all ${
          isActive
            ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'
            : 'bg-slate-800 text-slate-400'
        }`}>
          <span className="text-xs font-medium leading-none">Day</span>
          <span className="text-lg font-bold leading-none">{day.day}</span>
        </div>

        <div className="flex-1 min-w-0">
          <h4 className={`font-semibold text-sm ${isActive ? 'text-indigo-300' : 'text-slate-200'}`}>
            {day.title || `Day ${day.day}`}
          </h4>
          {day.date && (
            <p className="text-xs text-slate-500 mt-0.5">{day.date}</p>
          )}
          {day.highlights && day.highlights.length > 0 && (
            <p className="text-xs text-slate-400 mt-1 truncate">
              ✨ {day.highlights.slice(0, 2).join(' • ')}
            </p>
          )}
        </div>

        <div className={`transition-transform ${isActive ? 'rotate-90' : ''}`}>
          <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-5 space-y-3">
              <TimeSlot slot="morning" data={day.morning} />
              <TimeSlot slot="afternoon" data={day.afternoon} />
              <TimeSlot slot="evening" data={day.evening} />

              {/* Meals */}
              {day.meals && (
                <div className="rounded-xl p-4 border border-green-500/20 bg-green-500/5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🍽️</span>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Meals</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {day.meals.breakfast && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Breakfast</p>
                        <p className="text-xs text-slate-300">{day.meals.breakfast}</p>
                      </div>
                    )}
                    {day.meals.lunch && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Lunch</p>
                        <p className="text-xs text-slate-300">{day.meals.lunch}</p>
                      </div>
                    )}
                    {day.meals.dinner && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Dinner</p>
                        <p className="text-xs text-slate-300">{day.meals.dinner}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Transport + Cost */}
              {(day.transportation || day.estimatedCost) && (
                <div className="flex gap-3">
                  {day.transportation && (
                    <div className="flex-1 rounded-xl p-3 border border-blue-500/20 bg-blue-500/5">
                      <p className="text-xs text-slate-500 mb-1">🚌 Transport</p>
                      <p className="text-xs text-slate-300">{day.transportation}</p>
                    </div>
                  )}
                  {day.estimatedCost && (
                    <div className="flex-1 rounded-xl p-3 border border-yellow-500/20 bg-yellow-500/5">
                      <p className="text-xs text-slate-500 mb-1">💰 Est. Cost</p>
                      <p className="text-xs text-slate-300">{day.estimatedCost}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const ItineraryTimeline = ({ itinerary }) => {
  const [activeDay, setActiveDay] = useState(0);
  const days = itinerary?.days || [];

  if (!days.length) {
    return (
      <div className="text-center py-12 text-slate-500">
        <span className="text-4xl block mb-3">🗺️</span>
        <p>No itinerary days found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Summary */}
      {itinerary.summary && (
        <div className="glass-card p-4 mb-6">
          <p className="text-slate-300 text-sm leading-relaxed">{itinerary.summary}</p>
        </div>
      )}

      {/* Timeline */}
      <div className="relative pl-0">
        {days.map((day, idx) => (
          <div key={idx} className="relative mb-3">
            <DayCard
              day={day}
              isActive={activeDay === idx}
              onClick={() => setActiveDay(activeDay === idx ? -1 : idx)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItineraryTimeline;

const TripSummary = ({ structuredData, generatedItinerary }) => {
  const flights = structuredData?.flights || [];
  const hotels = structuredData?.hotels || [];
  const destinations = structuredData?.destinations || [];
  const travelerName = structuredData?.travelerName;
  const notes = structuredData?.importantNotes || [];

  const InfoRow = ({ icon, label, value }) => (
    <div className="flex items-start gap-3 py-2.5 border-b border-white/5 last:border-0">
      <span className="text-lg flex-shrink-0">{icon}</span>
      <div>
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-sm text-slate-200 mt-0.5">{value || 'Not specified'}</p>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Trip Overview */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center text-xs">✈️</span>
          Trip Overview
        </h3>
        <div>
          {travelerName && <InfoRow icon="👤" label="Traveler" value={travelerName} />}
          {destinations.length > 0 && (
            <InfoRow icon="📍" label="Destinations" value={destinations.join(', ')} />
          )}
          {structuredData?.travelDates?.start && (
            <InfoRow icon="📅" label="Travel Period" value={
              `${structuredData.travelDates.start}${structuredData.travelDates.end ? ` → ${structuredData.travelDates.end}` : ''}`
            } />
          )}
          {generatedItinerary?.totalDays && (
            <InfoRow icon="🗓️" label="Duration" value={`${generatedItinerary.totalDays} days`} />
          )}
        </div>
      </div>

      {/* Flights */}
      {flights.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-blue-500/20 flex items-center justify-center text-xs">🛫</span>
            Flights ({flights.length})
          </h3>
          <div className="space-y-3">
            {flights.map((flight, i) => (
              <div key={i} className="rounded-xl p-3 bg-blue-500/5 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-blue-300 text-sm">{flight.flightNumber || 'Flight'}</span>
                  {flight.airline && <span className="text-xs text-slate-400">· {flight.airline}</span>}
                  {flight.class && <span className="badge badge-primary ml-auto">{flight.class}</span>}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>{flight.from}</span>
                  <span className="text-indigo-400">→</span>
                  <span>{flight.to}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {flight.departureDate} {flight.departureTime && `at ${flight.departureTime}`}
                </div>
                {flight.bookingRef && (
                  <div className="text-xs text-slate-500 mt-1">Ref: {flight.bookingRef}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hotels */}
      {hotels.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-purple-500/20 flex items-center justify-center text-xs">🏨</span>
            Hotels ({hotels.length})
          </h3>
          <div className="space-y-3">
            {hotels.map((hotel, i) => (
              <div key={i} className="rounded-xl p-3 bg-purple-500/5 border border-purple-500/20">
                <p className="font-semibold text-purple-300 text-sm">{hotel.name}</p>
                {hotel.city && <p className="text-xs text-slate-400">📍 {hotel.city}</p>}
                <div className="text-xs text-slate-400 mt-1">
                  {hotel.checkIn && `Check-in: ${hotel.checkIn}`}
                  {hotel.checkOut && ` → Check-out: ${hotel.checkOut}`}
                </div>
                {hotel.roomType && <p className="text-xs text-slate-500 mt-1">{hotel.roomType}</p>}
                {hotel.bookingRef && <p className="text-xs text-slate-500">Ref: {hotel.bookingRef}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Important Notes */}
      {notes.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-amber-500/20 flex items-center justify-center text-xs">📋</span>
            Important Notes
          </h3>
          <ul className="space-y-2">
            {notes.map((note, i) => (
              <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                <span className="text-amber-400 mt-0.5 flex-shrink-0">•</span>
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TripSummary;

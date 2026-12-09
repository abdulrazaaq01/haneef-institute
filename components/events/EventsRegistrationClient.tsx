'use client';

import { useState } from 'react';
import { SITE_CONFIG } from '@/lib/constants';

export interface PublicEventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  price: number;
  maxTickets: number;
  description: string;
}

export default function EventsRegistrationClient({
  events,
}: {
  events: PublicEventItem[];
}) {
  const [selectedEvent, setSelectedEvent] = useState<PublicEventItem>(events[0]);
  const [ticketCount, setTicketCount] = useState<number>(1);
  const [attendeeName, setAttendeeName] = useState<string>('');
  const [attendeeEmail, setAttendeeEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [ageRange, setAgeRange] = useState<string>('18-25');
  const [gender, setGender] = useState<string>('Male');
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSelectEvent = (ev: PublicEventItem) => {
    setSelectedEvent(ev);
    if (ticketCount > ev.maxTickets) {
      setTicketCount(1);
    }
  };

  const handleBuyTickets = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (selectedEvent.price === 0) {
      alert(
        `Jazakumullahu Khaeran! Successfully registered ${ticketCount} free seat(s) for "${selectedEvent.title}". Confirmation details have been sent to your email.`
      );
    } else {
      alert(
        `Jazakumullahu Khaeran! Successfully reserved ${ticketCount} ticket(s) for "${selectedEvent.title}". Payment gateway integration will proceed.`
      );
    }

    setIsSubmitting(false);
  };

  const totalCost = selectedEvent.price * ticketCount;
  const ticketOptions = Array.from({ length: selectedEvent.maxTickets }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <span className="inline-block px-4 py-1 bg-[#d4aa04]/20 text-[#661275] font-bold text-xs rounded-full uppercase tracking-wider">
            Institute Programs
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#661275]">
            Upcoming Events &amp; Seminars
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            Register for live masterclasses, physical gatherings, and special seminars hosted by{' '}
            {SITE_CONFIG.name}.
          </p>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              onClick={() => handleSelectEvent(ev)}
              className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedEvent.id === ev.id
                  ? 'border-[#661275] shadow-md ring-1 ring-[#661275]'
                  : 'border-gray-100 hover:border-gray-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span
                    className={`px-3 py-1 font-semibold text-xs rounded-full ${
                      ev.price === 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-[#661275]/10 text-[#661275]'
                    }`}
                  >
                    {ev.price === 0 ? 'Free' : `₦${ev.price.toLocaleString()}`}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">{ev.date}</span>
                </div>
                <h3 className="text-xl font-bold text-[#661275]">{ev.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{ev.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500 gap-2">
                <span>🕒 {ev.time}</span>
                <span className="text-right">📍 {ev.location}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Ticket Registration Form Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-10">
          <h2 className="text-xl font-bold text-[#661275] mb-6">
            {selectedEvent.price === 0 ? 'Register for Free Event:' : 'Secure Tickets for:'}{' '}
            <span className="text-gray-800">{selectedEvent.title}</span>
          </h2>

          <form onSubmit={handleBuyTickets} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Brother / Sister"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="example@domain.com"
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+234..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Age Range</label>
                <select
                  value={ageRange}
                  onChange={(e) => setAgeRange(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                >
                  <option value="Under 18">Under 18</option>
                  <option value="18-25">18 - 25</option>
                  <option value="26-35">26 - 35</option>
                  <option value="36-50">36 - 50</option>
                  <option value="50+">50+</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kwara"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ilorin"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-semibold text-gray-700">
                  {selectedEvent.price === 0 ? 'Number of Registrations' : 'Number of Tickets'}
                </label>
                <span className="text-xs text-gray-500 font-medium">
                  (Max allowed: {selectedEvent.maxTickets})
                </span>
              </div>
              <select
                value={ticketCount}
                onChange={(e) => setTicketCount(Number(e.target.value))}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
              >
                {ticketOptions.map((num) => (
                  <option key={num} value={num}>
                    {num}{' '}
                    {num === 1
                      ? selectedEvent.price === 0
                        ? 'Seat'
                        : 'Ticket'
                      : selectedEvent.price === 0
                      ? 'Seats'
                      : 'Tickets'}
                    {selectedEvent.price > 0
                      ? ` — ₦${(selectedEvent.price * num).toLocaleString()}`
                      : ' — Free'}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold py-4 rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 text-base"
            >
              {isSubmitting
                ? 'Processing...'
                : selectedEvent.price === 0
                ? 'Complete Free Registration'
                : `Pay ₦${totalCost.toLocaleString()} & Complete Registration`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
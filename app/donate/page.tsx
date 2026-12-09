'use client';

import { useState } from 'react';
import { SITE_CONFIG } from '@/lib/constants';

type Currency = 'NGN' | 'USD' | 'EUR' | 'GHS' | 'KES' | 'ZAR';

const CURRENCY_CONFIG: Record<Currency, { symbol: string; name: string; presets: number[] }> = {
  NGN: { symbol: '₦', name: 'Nigerian Naira', presets: [500, 5000, 25000, 50000, 100000] },
  USD: { symbol: '$', name: 'US Dollar', presets: [5, 25, 50, 100, 250] },
  EUR: { symbol: '€', name: 'Euro', presets: [5, 25, 50, 100, 250] },
  GHS: { symbol: 'GH₵', name: 'Ghanaian Cedi', presets: [50, 200, 500, 1000, 2500] },
  KES: { symbol: 'KSh', name: 'Kenyan Shilling', presets: [500, 2500, 5000, 10000, 25000] },
  ZAR: { symbol: 'R', name: 'South African Rand', presets: [100, 500, 1000, 2500, 5000] },
};

export default function DonatePage() {
  const [currency, setCurrency] = useState<Currency>('NGN');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(CURRENCY_CONFIG['NGN'].presets[1]); // default to 5000
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Handle currency switch changes
  const handleCurrencyChange = (newCurrency: Currency) => {
    setCurrency(newCurrency);
    setSelectedAmount(CURRENCY_CONFIG[newCurrency].presets[1]); // pick second preset as default
    setCustomAmount('');
  };

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Integration logic for payment gateways (e.g. Paystack / Flutterwave) can be hooked here
    alert('Jazakumullahu Khaeran! Your support for Haneef Institute is greatly appreciated. Payment gateway integration will proceed.');
    setIsSubmitting(false);
  };

  const currentConfig = CURRENCY_CONFIG[currency];
  const finalAmount = customAmount ? Number(customAmount) : selectedAmount;

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <span className="inline-block px-4 py-1 bg-[#d4aa04]/20 text-[#661275] font-bold text-xs rounded-full uppercase tracking-wider">
            Sadaqah Jariyah
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#661275]">
            Support {SITE_CONFIG.name}
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            Your contributions help sustain our educational programs, fund student scholarships, and spread authentic knowledge to seekers worldwide.
          </p>
        </div>

        {/* Donation Card Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-10">
          <form onSubmit={handleDonate} className="space-y-8">
            
            {/* Currency Selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Currency
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {(Object.keys(CURRENCY_CONFIG) as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => handleCurrencyChange(cur)}
                    className={`py-2 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all border ${
                      currency === cur
                        ? 'bg-[#661275] text-white border-[#661275] shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Contribution Amount ({currency})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentConfig.presets.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(amount);
                      setCustomAmount('');
                    }}
                    className={`py-3 px-4 rounded-xl font-bold text-sm transition-all border ${
                      selectedAmount === amount && !customAmount
                        ? 'bg-[#661275] text-white border-[#661275] shadow-md'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {currentConfig.symbol}{amount.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Amount Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Or Enter Custom Amount ({currency})
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 font-bold">
                  {currentConfig.symbol}
                </div>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter custom amount"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setSelectedAmount(null);
                  }}
                  className="block w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
            </div>

            {/* Donor Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Brother / Sister"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="example@domain.com"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#661275] focus:bg-white text-sm"
                />
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isSubmitting || (!selectedAmount && !customAmount)}
              className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold py-4 rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 text-base"
            >
              {isSubmitting ? 'Processing...' : `Proceed to Donate ${currentConfig.symbol}${finalAmount ? finalAmount.toLocaleString() : '0'}`}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
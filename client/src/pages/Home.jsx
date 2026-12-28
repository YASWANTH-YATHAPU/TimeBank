import React from 'react';
import { useNavigate } from 'react-router-dom';
import HowItWorksStep from '../components/HowItWorksStep';
import { useSelector } from 'react-redux';

const howItWorks = [
  {
    icon: '📝',
    title: 'Post or Browse Help',
    description: 'Share what you need or explore requests from others in your community.'
  },
  {
    icon: '🤝',
    title: 'Offer Time or Request Help',
    description: 'Lend a hand or ask for assistance. Every hour counts!'
  },
  {
    icon: '⏳',
    title: 'Earn or Spend Time Credits',
    description: 'Earn credits by helping, spend them when you need support.'
  }
];

export default function Home() {
  const navigate = useNavigate();
  const isLoggedIn = useSelector(state => state.auth.isAuthenticated);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-4 relative overflow-hidden bg-gradient-to-br from-primary to-primary-light">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-accent/10 pointer-events-none animate-fade-in" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 drop-shadow animate-fade-in-up">Welcome to TimeBank</h1>
        <p className="text-lg md:text-2xl text-accent mb-8 animate-fade-in-up delay-100">A community platform to exchange help and time.</p>
        <button
          onClick={() => isLoggedIn?navigate('/help-requests'):navigate('/register')}
          className="px-8 py-3 bg-accent text-primary font-bold rounded-full shadow hover:bg-accent-light transition-colors animate-fade-in-up delay-200"
        >
          Get Started
        </button>
      </section>

      {/* Why Join Section */}
      <section className="py-12 px-4 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl font-bold text-center mb-8 text-primary">Why Join TimeBank?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="bg-surface rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-4xl mb-2">🌱</span>
            <div className="font-semibold mb-1 text-primary">Build Skills</div>
            <div className="text-gray-600 text-sm">Learn new things by helping others and getting help in return.</div>
          </div>
          <div className="bg-surface rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-4xl mb-2">🤗</span>
            <div className="font-semibold mb-1 text-primary">Meet Neighbors</div>
            <div className="text-gray-600 text-sm">Connect with people nearby and grow your local network.</div>
          </div>
          <div className="bg-surface rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-4xl mb-2">💡</span>
            <div className="font-semibold mb-1 text-primary">Make a Difference</div>
            <div className="text-gray-600 text-sm">Every hour you give or receive helps build a stronger community.</div>
          </div>
        </div>
      </section>

      {/* How It Works Section (moved up) */}
      <section className="py-8 px-4 max-w-4xl mx-auto w-full">
        <h2 className="text-xl font-bold text-center mb-6 text-primary">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {howItWorks.map((step, idx) => (
            <HowItWorksStep key={idx} {...step} />
          ))}
        </div>
      </section>

      {/* How Time Credits Work Section */}
      <section className="py-8 px-4 max-w-3xl mx-auto w-full">
        <h2 className="text-xl font-bold text-center mb-4 text-primary">How Do Time Credits Work?</h2>
        <div className="bg-surface rounded-xl shadow p-6 text-center text-gray-700">
          <p className="mb-2">For every hour you help someone, you earn 1 time credit. When you need help, you can spend your credits to get support from others. It’s a fair, friendly way to share skills and time!</p>
          <div className="flex flex-col md:flex-row justify-center gap-4 mt-4">
            <div className="flex-1 bg-accent-light rounded-lg p-4">
              <div className="text-2xl font-bold text-accent mb-1">Give Help</div>
              <div className="text-sm text-gray-600">Earn credits by offering your time and skills.</div>
            </div>
            <div className="flex-1 bg-highlight/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-highlight mb-1">Get Help</div>
              <div className="text-sm text-gray-600">Spend credits to receive help when you need it.</div>
            </div>
          </div>
        </div>
      </section>

      

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-gray-500 bg-surface border-t">
        <div className="flex flex-col sm:flex-row justify-center gap-4 text-sm">
          <a href="#about" className="hover:underline">About</a>
          <span className="hidden sm:inline">•</span>
          <a href="#contact" className="hover:underline">Contact</a>
          <span className="hidden sm:inline">•</span>
          <a href="#privacy" className="hover:underline">Privacy</a>
        </div>
        <div className="mt-2 text-gray-400">&copy; {new Date().getFullYear()} TimeBank</div>
      </footer>

      {/* Animations */}
      <style>{`
        .animate-fade-in { animation: fadeIn 1s ease; }
        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(.39,.575,.565,1) both; }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
} 
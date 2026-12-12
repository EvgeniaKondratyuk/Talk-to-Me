export default function HomeScreen({ onChat, location }) {
  return (
    <div className="min-h-screen px-6 py-8 bg-gradient-to-b from-blue-50 to-white">
      
      {/* Hero */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Free, confidential emotional support
        </h1>
        <p className="text-sm text-gray-600 mt-2">
          Talk with someone who listens, anytime.
        </p>
      </div>

      {/* Action Cards */}
      <div className="space-y-4 max-w-md mx-auto">
        <button
          onClick={onChat}
          className="w-full bg-blue-500 text-white py-4 rounded-lg text-lg font-semibold"
        >
          Talk to Me
        </button>

        <button
          onClick={() => alert('Calm Space coming soon')}
          className="w-full bg-white border border-gray-300 py-4 rounded-lg text-gray-700"
        >
          Calm Space
        </button>

        <button
          onClick={() => alert('Journal coming soon')}
          className="w-full bg-white border border-gray-300 py-4 rounded-lg text-gray-700"
        >
          Journal
        </button>
      </div>

      {/* Optional local helpline */}
      {location?.label && (
        <p className="mt-6 text-center text-gray-600 text-sm">
          Find helpline resources for {location.label}
        </p>
      )}

      {/* What to Expect */}
      <div className="mt-12 max-w-lg mx-auto text-center text-gray-700 text-sm">
        <p>
          You might be feeling many different things right now —
          anxiety, sadness, stress, or loneliness. Emotional support
          services provide judgement-free listening and resources
          when you need someone to talk to.
        </p>
      </div>

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-gray-400">
        <p>About • Privacy • Contact</p>
      </footer>

    </div>
  );
}


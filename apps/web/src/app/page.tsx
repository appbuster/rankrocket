export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">RankRocket</h1>
          <nav className="hidden md:flex items-center gap-6">
            <a href="/users" className="text-gray-600 hover:text-gray-900">Users</a>
            <a href="/projects" className="text-gray-600 hover:text-gray-900">Projects</a>
            <a href="/keywords" className="text-gray-600 hover:text-gray-900">Keywords</a>
            <a href="/rankhistorys" className="text-gray-600 hover:text-gray-900">RankHistorys</a>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Get Started
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4 text-center bg-gradient-to-b from-white to-gray-50">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          Welcome to RankRocket
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          A powerful platform to manage your workflow. Built for teams who want to get things done.
        </p>
        <div className="flex gap-4 justify-center">
          <button className="px-8 py-4 bg-blue-600 text-white rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors">
            Start Free Trial
          </button>
          <button className="px-8 py-4 bg-gray-100 text-gray-800 rounded-lg text-lg font-medium hover:bg-gray-200 transition-colors">
            Watch Demo
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Everything you need</h3>
          <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">📝</div>
            <h3 className="text-xl font-semibold mb-2">Keyword Rank Tracking</h3>
            <p className="text-gray-600">Powerful keyword rank tracking functionality for your workflow.</p>
          </div>
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">🗂️</div>
            <h3 className="text-xl font-semibold mb-2">Competitor Analysis</h3>
            <p className="text-gray-600">Powerful competitor analysis functionality for your workflow.</p>
          </div>
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">🔗</div>
            <h3 className="text-xl font-semibold mb-2">SERP Feature Monitoring</h3>
            <p className="text-gray-600">Powerful serp feature monitoring functionality for your workflow.</p>
          </div>
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">🏷️</div>
            <h3 className="text-xl font-semibold mb-2">Rank Change Alerts</h3>
            <p className="text-gray-600">Powerful rank change alerts functionality for your workflow.</p>
          </div>
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Local SEO Tracking</h3>
            <p className="text-gray-600">Powerful local seo tracking functionality for your workflow.</p>
          </div>
          <div className="p-6 rounded-xl border bg-white hover:shadow-md transition-shadow">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2">Keyword Research Tools</h3>
            <p className="text-gray-600">Powerful keyword research tools functionality for your workflow.</p>
          </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-400 text-center">
        <p>© 2026 RankRocket. Built with AppLabs2.</p>
      </footer>
    </div>
  );
}

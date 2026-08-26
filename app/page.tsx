import { Activity, AlertTriangle, CheckCircle, GitPullRequest } from "lucide-react";

export default function Dashboard() {
  // We will replace this with your real GitHub data in the next step!
  const mockReviews = [
    { id: 1, pr: "#1", title: "Add buggy calculate function", status: "Issues Found", bugs: 3, time: "Just now" },
    { id: 2, pr: "#2", title: "Update API routing logic", status: "Passed", bugs: 0, time: "2 hours ago" },
    { id: 3, pr: "#3", title: "Refactor database schema", status: "Issues Found", bugs: 1, time: "Yesterday" },
  ];

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">AI Code Agent</h1>
            <p className="text-gray-400 mt-1">Autonomous pull request review dashboard</p>
          </div>
          <div className="flex items-center space-x-2 bg-green-500/10 text-green-400 px-4 py-2 rounded-full text-sm font-medium border border-green-500/20">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Agent Online</span>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
              <GitPullRequest className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Total PRs Reviewed</p>
              <h2 className="text-2xl font-bold text-white">124</h2>
            </div>
          </div>
          
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-red-500/10 rounded-lg text-red-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Bugs Squashed</p>
              <h2 className="text-2xl font-bold text-white">38</h2>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Clean Merges</p>
              <h2 className="text-2xl font-bold text-white">86</h2>
            </div>
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-800">
            <h3 className="text-lg font-semibold text-white">Recent AI Reviews</h3>
          </div>
          <div className="divide-y divide-gray-800">
            {mockReviews.map((review) => (
              <div key={review.id} className="p-6 flex items-center justify-between hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${review.bugs > 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                    {review.bugs > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-white font-medium flex items-center space-x-2">
                      <span className="text-gray-500 text-sm">{review.pr}</span>
                      <span>{review.title}</span>
                    </h4>
                    <p className="text-gray-400 text-sm mt-1">
                      {review.status} • {review.time}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {review.bugs > 0 ? (
                    <span className="inline-flex items-center space-x-1 text-red-400 text-sm font-medium bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">
                      <span>{review.bugs} issues</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 text-green-400 text-sm font-medium bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                      <span>Clean</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
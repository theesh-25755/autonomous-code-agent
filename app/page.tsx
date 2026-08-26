import { Activity, AlertTriangle, CheckCircle, GitPullRequest } from "lucide-react";
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase (this runs securely on the server)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Next.js will automatically re-fetch this data every time the page loads
export const revalidate = 0;

export default async function Dashboard() {
  // Fetch all reviews from Supabase, ordered by newest first
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching reviews:", error);
  }

  // Calculate live statistics
  const totalReviews = reviews?.length || 0;
  const bugsSquashed = reviews?.reduce((acc, review) => acc + (review.bugs_found || 0), 0) || 0;
  const cleanMerges = reviews?.filter(r => r.status === 'Passed').length || 0;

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

        {/* Live Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
              <GitPullRequest className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Total PRs Reviewed</p>
              <h2 className="text-2xl font-bold text-white">{totalReviews}</h2>
            </div>
          </div>
          
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-red-500/10 rounded-lg text-red-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Bugs Caught</p>
              <h2 className="text-2xl font-bold text-white">{bugsSquashed}</h2>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium">Clean PRs</p>
              <h2 className="text-2xl font-bold text-white">{cleanMerges}</h2>
            </div>
          </div>
        </div>

        {/* Live Database Feed */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-800">
            <h3 className="text-lg font-semibold text-white">Recent AI Reviews</h3>
          </div>
          <div className="divide-y divide-gray-800">
            {reviews?.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No reviews found in the database yet.</div>
            ) : (
              reviews?.map((review) => (
                <div key={review.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-gray-800/50 transition-colors gap-4">
                  <div className="flex items-start space-x-4">
                    <div className={`p-2 rounded-full mt-1 ${review.bugs_found > 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                      {review.bugs_found > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-white font-medium flex items-center space-x-2 text-lg">
                        <span className="text-gray-500">{review.pr_number}</span>
                        <span>{review.pr_title}</span>
                      </h4>
                      <p className="text-gray-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        {review.summary}
                      </p>
                      <p className="text-gray-500 text-xs mt-3">
                        Reviewed on {new Date(review.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-left md:text-right ml-11 md:ml-0">
                    {review.bugs_found > 0 ? (
                      <span className="inline-flex items-center space-x-1 text-red-400 text-sm font-medium bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">
                        <span>{review.bugs_found} issues</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-green-400 text-sm font-medium bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                        <span>Clean</span>
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </main>
  );
}


function authenticateUser(username: string, password: any) {
    // Hardcoded credentials for testing
    if (username === "admin" && password === "123456") {
        return true;
    }
    return false;
    sjssn,sbdsjbdn
    nsbjm
}
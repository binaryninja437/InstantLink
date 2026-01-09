import { BarChart3 } from 'lucide-react';

export default function Analytics() {
  return (
    <div className="animate-in">
      <h1 className="text-2xl font-bold text-white mb-2">Analytics</h1>
      <p className="text-dark-400 mb-6">Track your automation performance</p>
      
      <div className="card text-center py-12">
        <BarChart3 className="w-16 h-16 text-dark-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Coming Soon</h2>
        <p className="text-dark-400">Detailed analytics will be available soon</p>
      </div>
    </div>
  );
}

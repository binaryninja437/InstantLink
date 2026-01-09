// Contacts page placeholder
import { Users } from 'lucide-react';

export default function Contacts() {
  return (
    <div className="animate-in">
      <h1 className="text-2xl font-bold text-white mb-2">Contacts</h1>
      <p className="text-dark-400 mb-6">View and manage your captured leads</p>
      
      <div className="card text-center py-12">
        <Users className="w-16 h-16 text-dark-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Coming Soon</h2>
        <p className="text-dark-400">Contact management will be available soon</p>
      </div>
    </div>
  );
}

import React from 'react';
import { Trophy, Clock } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Bid = Database['public']['Tables']['bids']['Row'];

interface BidWithProfile extends Bid {
  profiles: Profile | null;
}

interface BidHistoryProps {
  bids: BidWithProfile[];
  loading: boolean;
}

export function BidHistory({ bids, loading }: BidHistoryProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900">Bid History</h3>
      </div>

      {bids.length === 0 ? (
        <div className="p-6 text-center text-gray-500">
          <Trophy className="h-12 w-12 mx-auto mb-2 text-gray-300" />
          <p>No bids yet. Be the first to bid!</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {bids.map((bid, index) => (
            <div
              key={bid.id}
              className={`p-4 flex items-center justify-between ${
                bid.is_winning ? 'bg-emerald-50' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    bid.is_winning
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {index === 0 ? (
                    <Trophy className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {bid.profiles?.username || 'Anonymous'}
                  </p>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="h-3 w-3" />
                    {formatTimeAgo(new Date(bid.created_at))}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold ${bid.is_winning ? 'text-emerald-600' : 'text-gray-900'}`}>
                  ${bid.amount.toFixed(2)}
                </p>
                {bid.is_winning && (
                  <span className="text-xs text-emerald-600 font-medium">Highest</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatTimeAgo(date: Date) {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

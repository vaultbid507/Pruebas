import React, { useState } from 'react';
import { DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../lib/database.types';

type Auction = Database['public']['Tables']['auctions']['Row'];

interface BidFormProps {
  auction: Auction;
  onBidPlaced: () => void;
}

export function BidForm({ auction, onBidPlaced }: BidFormProps) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const minBid = auction.current_price + 0.01;
  const isEnded = auction.status === 'ended' || auction.status === 'sold';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    const bidAmount = parseFloat(amount);

    if (isNaN(bidAmount)) {
      setError('Please enter a valid amount');
      setLoading(false);
      return;
    }

    if (bidAmount < minBid) {
      setError(`Minimum bid is $${minBid.toFixed(2)}`);
      setLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('Please sign in to place a bid');
        setLoading(false);
        return;
      }

      if (user.id === auction.seller_id) {
        setError('You cannot bid on your own auction');
        setLoading(false);
        return;
      }

      // Reset previous winning bid
      await supabase
        .from('bids')
        .update({ is_winning: false })
        .eq('auction_id', auction.id)
        .eq('is_winning', true);

      // Place new bid
      const { error: bidError } = await supabase
        .from('bids')
        .insert({
          auction_id: auction.id,
          bidder_id: user.id,
          amount: bidAmount,
          is_winning: true,
        });

      if (bidError) throw bidError;

      setSuccess(true);
      setAmount('');
      setTimeout(() => {
        onBidPlaced();
        setSuccess(false);
      }, 2000);
    } catch (err) {
      setError('Failed to place bid. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isEnded) {
    return (
      <div className="bg-gray-50 rounded-lg p-6 text-center">
        <p className="text-gray-600 font-medium">This auction has ended</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Place a Bid</h3>

      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Current Bid</span>
          <span className="text-2xl font-bold text-gray-900">
            ${auction.current_price.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-gray-600">Minimum Bid</span>
          <span className="text-lg font-semibold text-emerald-600">
            ${minBid.toFixed(2)}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg">
          <CheckCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm font-medium">Bid placed successfully!</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="relative mb-4">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            placeholder={`Min: $${minBid.toFixed(2)}`}
            step="0.01"
            min={minBid}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !amount}
          className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Placing Bid...' : 'Place Bid'}
        </button>
      </form>

      <p className="mt-4 text-xs text-gray-500 text-center">
        By placing a bid, you commit to purchasing this item if you win the auction.
      </p>
    </div>
  );
}

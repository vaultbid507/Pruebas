import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { AuctionCard } from '../components/auctions/AuctionCard';
import { Package, Users, DollarSign, TrendingUp, Heart, Award } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Auction = Database['public']['Tables']['auctions']['Row'];

export function Dashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const [myAuctions, setMyAuctions] = useState<Auction[]>([]);
  const [myBids, setMyBids] = useState<Auction[]>([]);
  const [watchlist, setWatchlist] = useState<Auction[]>([]);
  const [stats, setStats] = useState({
    totalAuctions: 0,
    activeAuctions: 0,
    totalBids: 0,
    wonAuctions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'auctions' | 'bids' | 'watchlist'>('overview');

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  async function loadDashboardData() {
    if (!user) return;

    setLoading(true);
    try {
      const { data: auctions } = await supabase
        .from('auctions')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });

      setMyAuctions(auctions || []);

      const { data: bids } = await supabase
        .from('bids')
        .select(`
          auction_id,
          auctions (*)
        `)
        .eq('bidder_id', user.id)
        .order('created_at', { ascending: false });

      const uniqueAuctions = Array.from(
        new Map((bids || []).map(b => [b.auction_id, b.auctions])).values()
      ) as Auction[];
      setMyBids(uniqueAuctions);

      const { data: watching } = await supabase
        .from('watchlist')
        .select(`
          auction_id,
          auctions (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setWatchlist((watching || []).map(w => w.auctions as Auction));

      const { count: bidCount } = await supabase
        .from('bids')
        .select('*', { count: 'exact', head: true })
        .eq('bidder_id', user.id);

      const { count: wonCount } = await supabase
        .from('auctions')
        .select('*', { count: 'exact', head: true })
        .eq('winner_id', user.id);

      setStats({
        totalAuctions: (auctions || []).length,
        activeAuctions: (auctions || []).filter(a => a.status === 'active').length,
        totalBids: bidCount || 0,
        wonAuctions: wonCount || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-emerald-600">
                {profile?.username?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {profile?.username || 'Dashboard'}
              </h1>
              <p className="text-gray-600">Manage your auctions and bids</p>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'auctions', label: 'My Auctions', icon: Package },
              { id: 'bids', label: 'My Bids', icon: DollarSign },
              { id: 'watchlist', label: 'Watchlist', icon: Heart },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === id
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="animate-pulse space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalAuctions}</p>
                        <p className="text-gray-600 text-sm">Total Listings</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stats.activeAuctions}</p>
                        <p className="text-gray-600 text-sm">Active Auctions</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalBids}</p>
                        <p className="text-gray-600 text-sm">Bids Placed</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center">
                        <Award className="h-6 w-6 text-rose-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stats.wonAuctions}</p>
                        <p className="text-gray-600 text-sm">Auctions Won</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Active Auctions</h2>
                  {myAuctions.filter(a => a.status === 'active').length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {myAuctions
                        .filter(a => a.status === 'active')
                        .slice(0, 3)
                        .map((auction) => (
                          <AuctionCard key={auction.id} auction={auction} />
                        ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No active auctions</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'auctions' && (
              <div>
                {myAuctions.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myAuctions.map((auction) => (
                      <AuctionCard key={auction.id} auction={auction} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg mb-4">You haven't listed any items yet</p>
                    <Link
                      to="/create-auction"
                      className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Create Your First Auction
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bids' && (
              <div>
                {myBids.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myBids.map((auction) => (
                      <AuctionCard key={auction.id} auction={auction} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg mb-4">You haven't placed any bids yet</p>
                    <Link
                      to="/browse"
                      className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Browse Auctions
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'watchlist' && (
              <div>
                {watchlist.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {watchlist.map((auction) => (
                      <AuctionCard key={auction.id} auction={auction} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg mb-4">Your watchlist is empty</p>
                    <Link
                      to="/browse"
                      className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Browse Auctions
                    </Link>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

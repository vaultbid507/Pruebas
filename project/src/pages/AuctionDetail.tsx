import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Users,
  Package,
  MapPin,
  Truck,
  ChevronLeft,
  ChevronRight,
  Share2,
  Heart,
  Flag,
  Tag,
  User
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { BidForm } from '../components/auctions/BidForm';
import { BidHistory } from '../components/auctions/BidHistory';
import type { Database } from '../lib/database.types';

type Auction = Database['public']['Tables']['auctions']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];
type Bid = Database['public']['Tables']['bids']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

interface AuctionDetails extends Auction {
  profiles: Profile | null;
  categories: Category | null;
}

interface BidWithProfile extends Bid {
  profiles: Profile | null;
}

export function AuctionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<AuctionDetails | null>(null);
  const [bids, setBids] = useState<BidWithProfile[]>([]);
  const [timeLeft, setTimeLeft] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [bidsLoading, setBidsLoading] = useState(true);
  const [isWatched, setIsWatched] = useState(false);
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    if (id) {
      loadAuction();
      loadBids();
      checkWatchlist();
      incrementViewCount();
    }
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (auction) {
        updateTimeLeft();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [auction]);

  async function loadAuction() {
    try {
      const { data, error } = await supabase
        .from('auctions')
        .select(`
          *,
          profiles:seller_id (id, username, avatar_url, created_at),
          categories:category_id (id, name, slug, description)
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        navigate('/browse');
        return;
      }

      setAuction(data);
      setIsEnded(new Date(data.end_time) < new Date() || data.status === 'ended' || data.status === 'sold');
      updateTimeLeft();
    } catch (error) {
      console.error('Error loading auction:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadBids() {
    setBidsLoading(true);
    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          *,
          profiles:bidder_id (id, username, avatar_url, created_at)
        `)
        .eq('auction_id', id)
        .order('amount', { ascending: false })
        .limit(10);

      if (error) throw error;
      setBids(data || []);
    } catch (error) {
      console.error('Error loading bids:', error);
    } finally {
      setBidsLoading(false);
    }
  }

  async function incrementViewCount() {
    try {
      await supabase.rpc('increment_view_count', { auction_id: id });
    } catch {
      // Ignore errors
    }
  }

  async function checkWatchlist() {
    if (!user || !id) return;

    try {
      const { data } = await supabase
        .from('watchlist')
        .select('id')
        .eq('user_id', user.id)
        .eq('auction_id', id)
        .maybeSingle();

      setIsWatched(!!data);
    } catch (error) {
      console.error('Error checking watchlist:', error);
    }
  }

  async function toggleWatchlist() {
    if (!user || !id) {
      navigate('/login');
      return;
    }

    try {
      if (isWatched) {
        await supabase
          .from('watchlist')
          .delete()
          .eq('user_id', user.id)
          .eq('auction_id', id);
        setIsWatched(false);
      } else {
        await supabase
          .from('watchlist')
          .insert({ user_id: user.id, auction_id: id });
        setIsWatched(true);
      }
    } catch (error) {
      console.error('Error toggling watchlist:', error);
    }
  }

  function updateTimeLeft() {
    if (!auction) return;

    const now = new Date();
    const endTime = new Date(auction.end_time);
    const diff = endTime.getTime() - now.getTime();

    if (diff <= 0) {
      setTimeLeft('Auction Ended');
      setIsEnded(true);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) {
      setTimeLeft(`${days}d ${hours}h ${minutes}m`);
    } else if (hours > 0) {
      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    } else {
      setTimeLeft(`${minutes}m ${seconds}s`);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-xl">Auction not found</p>
          <Link to="/browse" className="text-emerald-600 hover:text-emerald-700 mt-4 inline-block">
            Browse auctions
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === auction.seller_id;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/browse" className="hover:text-emerald-600 transition-colors">
              Browse
            </Link>
            <span>/</span>
            {auction.categories && (
              <>
                <Link
                  to={`/browse?category=${auction.category_id}`}
                  className="hover:text-emerald-600 transition-colors"
                >
                  {auction.categories.name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-gray-900 font-medium">{auction.title}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div>
            <div className="bg-white rounded-xl overflow-hidden shadow-md">
              {auction.image_urls.length > 0 ? (
                <>
                  <div className="relative aspect-video">
                    <img
                      src={auction.image_urls[currentImageIndex]}
                      alt={auction.title}
                      className="w-full h-full object-cover"
                    />
                    {auction.image_urls.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setCurrentImageIndex((prev) =>
                              prev === 0 ? auction.image_urls.length - 1 : prev - 1
                            )
                          }
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                        >
                          <ChevronLeft className="h-6 w-6" />
                        </button>
                        <button
                          onClick={() =>
                            setCurrentImageIndex((prev) =>
                              prev === auction.image_urls.length - 1 ? 0 : prev + 1
                            )
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                        >
                          <ChevronRight className="h-6 w-6" />
                        </button>
                      </>
                    )}
                  </div>
                  {auction.image_urls.length > 1 && (
                    <div className="p-4 flex gap-2 overflow-x-auto">
                      {auction.image_urls.map((url, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                            currentImageIndex === idx
                              ? 'border-emerald-500'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="aspect-video flex items-center justify-center bg-gray-100">
                  <Package className="h-24 w-24 text-gray-300" />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={toggleWatchlist}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-all ${
                  isWatched
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWatched ? 'fill-emerald-600' : ''}`} />
                {isWatched ? 'Watching' : 'Watch'}
              </button>
              <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all">
                <Share2 className="h-5 w-5" />
                Share
              </button>
              <button className="flex items-center justify-center px-4 py-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all">
                <Flag className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Auction Details */}
          <div className="space-y-6">
            {/* Title and Status */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-3xl font-bold text-gray-900">{auction.title}</h1>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold flex-shrink-0 ${
                    isEnded
                      ? 'bg-gray-100 text-gray-600'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {isEnded ? 'Ended' : auction.status === 'draft' ? 'Draft' : 'Active'}
                </span>
              </div>

              {/* Time Left */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-emerald-600" />
                    <div>
                      <p className="text-sm text-gray-600">Time Left</p>
                      <p className={`text-lg font-bold ${isEnded ? 'text-gray-600' : 'text-emerald-700'}`}>
                        {timeLeft}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Ends</p>
                    <p className="text-lg font-medium text-gray-900">
                      {new Date(auction.end_time).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Current Price */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-600">Current Bid</p>
                  <p className="text-4xl font-bold text-gray-900">
                    ${auction.current_price.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    <Users className="h-4 w-4 inline mr-1" />
                    {auction.bid_count} bids
                  </p>
                  {auction.buy_now_price && !isEnded && (
                    <p className="text-lg font-semibold text-emerald-600">
                      Buy Now: ${auction.buy_now_price.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>

              {/* Bid Form */}
              {!isOwner && !isEnded && (
                <BidForm auction={auction} onBidPlaced={loadBids} />
              )}

              {isEnded && (
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-gray-600 font-medium">
                    This auction has ended
                    {auction.winner_id && ' with a winning bid'}
                  </p>
                </div>
              )}
            </div>

            {/* Item Details */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Item Details</h2>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Tag className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Condition</p>
                    <p className="font-medium text-gray-900 capitalize">
                      {auction.condition.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium text-gray-900">
                      {auction.location || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Shipping</p>
                    <p className="font-medium text-gray-900">
                      {auction.shipping_info || 'Contact seller for shipping details'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description and Bid History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
            <div className="prose prose-gray max-w-none">
              {auction.description ? (
                <p className="text-gray-700 whitespace-pre-wrap">{auction.description}</p>
              ) : (
                <p className="text-gray-500 italic">No description provided</p>
              )}
            </div>
          </div>

          <div>
            <BidHistory bids={bids} loading={bidsLoading} />
          </div>
        </div>

        {/* Seller Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Seller Information</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
              {auction.profiles?.avatar_url ? (
                <img
                  src={auction.profiles.avatar_url}
                  alt={auction.profiles.username || ''}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="h-8 w-8 text-emerald-600" />
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-lg">
                {auction.profiles?.username || 'Unknown'}
              </p>
              <p className="text-sm text-gray-600">
                Member since{' '}
                {new Date(auction.profiles?.created_at || auction.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

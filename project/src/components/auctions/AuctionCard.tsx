import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, DollarSign, Package } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Auction = Database['public']['Tables']['auctions']['Row'];

interface AuctionCardProps {
  auction: Auction;
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const timeLeft = getTimeLeft(new Date(auction.end_time));
  const isEnded = auction.status === 'ended' || auction.status === 'sold';
  const statusColor = getStatusColor(isEnded, auction.status);

  return (
    <Link
      to={`/auction/${auction.id}`}
      className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {auction.image_urls.length > 0 ? (
          <img
            src={auction.image_urls[0]}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-16 w-16 text-gray-300" />
          </div>
        )}

        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${statusColor}`}>
          {isEnded ? 'Ended' : auction.status === 'draft' ? 'Draft' : 'Active'}
        </div>

        {!isEnded && timeLeft.isUrgent && (
          <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Ending Soon!
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
          {auction.title}
        </h3>

        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-500">Current Bid</p>
            <div className="flex items-center gap-1">
              <DollarSign className="h-4 w-4 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900">
                {auction.current_price.toFixed(2)}
              </span>
            </div>
          </div>
          {auction.buy_now_price && !isEnded && (
            <div className="text-right">
              <p className="text-sm text-gray-500">Buy Now</p>
              <p className="text-lg font-semibold text-gray-700">
                ${auction.buy_now_price.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{isEnded ? 'Ended' : formatTimeLeft(timeLeft)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{auction.bid_count} bids</span>
          </div>
        </div>

        {!isEnded && auction.current_price === auction.starting_price && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Starting at <span className="font-semibold text-gray-700">${auction.starting_price.toFixed(2)}</span>
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}

function getTimeLeft(endTime: Date) {
  const now = new Date();
  const diff = endTime.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: true, isUrgent: false };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return {
    days,
    hours,
    minutes,
    seconds,
    isEnded: false,
    isUrgent: diff < 24 * 60 * 60 * 1000
  };
}

function formatTimeLeft(timeLeft: ReturnType<typeof getTimeLeft>) {
  if (timeLeft.isEnded) return 'Ended';

  if (timeLeft.days > 0) {
    return `${timeLeft.days}d ${timeLeft.hours}h`;
  }

  if (timeLeft.hours > 0) {
    return `${timeLeft.hours}h ${timeLeft.minutes}m`;
  }

  return `${timeLeft.minutes}m ${timeLeft.seconds}s`;
}

function getStatusColor(isEnded: boolean, status: string) {
  if (isEnded) return 'bg-gray-100 text-gray-600';
  if (status === 'draft') return 'bg-yellow-100 text-yellow-700';
  return 'bg-emerald-100 text-emerald-700';
}

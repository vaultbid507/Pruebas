export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          avatar_url: string;
          is_admin: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          avatar_url?: string;
          is_admin?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          username?: string | null;
          avatar_url?: string;
          is_admin?: boolean;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
        };
      };
      auctions: {
        Row: {
          id: string;
          title: string;
          description: string;
          starting_price: number;
          current_price: number;
          buy_now_price: number | null;
          currency: string;
          category_id: string | null;
          seller_id: string;
          winner_id: string | null;
          status: 'draft' | 'active' | 'ended' | 'sold' | 'cancelled';
          start_time: string;
          end_time: string;
          image_urls: string[];
          condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
          location: string;
          shipping_info: string;
          view_count: number;
          bid_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          starting_price?: number;
          current_price?: number;
          buy_now_price?: number | null;
          currency?: string;
          category_id?: string | null;
          seller_id: string;
          winner_id?: string | null;
          status?: 'draft' | 'active' | 'ended' | 'sold' | 'cancelled';
          start_time?: string;
          end_time: string;
          image_urls?: string[];
          condition?: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
          location?: string;
          shipping_info?: string;
          view_count?: number;
          bid_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          starting_price?: number;
          current_price?: number;
          buy_now_price?: number | null;
          currency?: string;
          category_id?: string | null;
          winner_id?: string | null;
          status?: 'draft' | 'active' | 'ended' | 'sold' | 'cancelled';
          start_time?: string;
          end_time?: string;
          image_urls?: string[];
          condition?: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
          location?: string;
          shipping_info?: string;
          view_count?: number;
        };
      };
      bids: {
        Row: {
          id: string;
          auction_id: string;
          bidder_id: string;
          amount: number;
          is_winning: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          auction_id: string;
          bidder_id: string;
          amount: number;
          is_winning?: boolean;
          created_at?: string;
        };
        Update: {
          is_winning?: boolean;
        };
      };
      watchlist: {
        Row: {
          id: string;
          user_id: string;
          auction_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          auction_id: string;
          created_at?: string;
        };
        Update: {};
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}

import { supabase } from '@/lib/supabase';

export interface MarketSummary {
  id: string;
  summary_date: string;
  language: string;
  summary_text: string;
  rates_snapshot: {
    currency: string;
    change: number;
    buy: number;
  }[];
  created_at: string;
  expires_at: string;
}

export interface CurrencyInsight {
  id: string;
  currency: string;
  language: string;
  insight_text: string;
  buy_rate: number;
  sell_rate: number;
  change_percent: number;
  chart_data?: any;
  created_at: string;
  expires_at: string;
  last_price_snapshot: number;
}

export interface NewsBrief {
  id: string;
  news_source: string;
  original_title: string;
  original_content: string;
  brief_text: string;
  language: string;
  published_at: string;
  created_at: string;
  expires_at: string;
}

class AICacheService {
  /**
   * Get cached market summary for today
   * Returns null if no valid cache exists
   */
  async getMarketSummary(language: string = 'en'): Promise<MarketSummary | null> {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('market_summaries')
        .select('*')
        .eq('summary_date', today)
        .eq('language', language)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (error) {
        console.log('No cached market summary found:', error.message);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching market summary:', error);
      return null;
    }
  }

  /**
   * Cache a new market summary
   */
  async cacheMarketSummary(
    summaryText: string,
    ratesSnapshot: { currency: string; change: number; buy: number }[],
    language: string = 'en'
  ): Promise<boolean> {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { error } = await supabase
        .from('market_summaries')
        .upsert({
          summary_date: today,
          language,
          summary_text: summaryText,
          rates_snapshot: ratesSnapshot,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
        }, {
          onConflict: 'summary_date,language',
        });

      if (error) {
        console.error('Error caching market summary:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error caching market summary:', error);
      return false;
    }
  }

  /**
   * Get cached currency insight
   * Returns null if no valid cache exists
   */
  async getCurrencyInsight(
    currency: string,
    language: string = 'en'
  ): Promise<CurrencyInsight | null> {
    try {
      const { data, error } = await supabase
        .from('currency_insights')
        .select('*')
        .eq('currency', currency)
        .eq('language', language)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.log('No cached currency insight found:', error.message);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching currency insight:', error);
      return null;
    }
  }

  /**
   * Check if we should regenerate insight based on price change
   */
  async shouldRegenerateInsight(
    currency: string,
    currentPrice: number
  ): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('should_regenerate_insight', {
        p_currency: currency,
        p_current_price: currentPrice,
      });

      if (error) {
        console.error('Error checking regeneration:', error);
        return true; // Default to regenerate if check fails
      }

      return data === true;
    } catch (error) {
      console.error('Error checking regeneration:', error);
      return true; // Default to regenerate if check fails
    }
  }

  /**
   * Cache a new currency insight
   */
  async cacheCurrencyInsight(
    currency: string,
    insightText: string,
    buyRate: number,
    sellRate: number,
    changePercent: number,
    language: string = 'en',
    chartData?: any
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('currency_insights')
        .upsert({
          currency,
          language,
          insight_text: insightText,
          buy_rate: buyRate,
          sell_rate: sellRate,
          change_percent: changePercent,
          chart_data: chartData,
          last_price_snapshot: buyRate,
          expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
        }, {
          onConflict: 'currency,language',
        });

      if (error) {
        console.error('Error caching currency insight:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error caching currency insight:', error);
      return false;
    }
  }

  /**
   * Get cached news briefs
   * Returns most recent briefs that haven't expired
   */
  async getNewsBriefs(
    language: string = 'en',
    limit: number = 5
  ): Promise<NewsBrief[]> {
    try {
      const { data, error } = await supabase
        .from('news_briefs')
        .select('*')
        .eq('language', language)
        .gt('expires_at', new Date().toISOString())
        .order('published_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching news briefs:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching news briefs:', error);
      return [];
    }
  }

  /**
   * Cache a new news brief
   */
  async cacheNewsBrief(
    newsSource: string,
    originalTitle: string,
    originalContent: string,
    briefText: string,
    publishedAt: string,
    language: string = 'en'
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('news_briefs')
        .upsert({
          news_source: newsSource,
          original_title: originalTitle,
          original_content: originalContent,
          brief_text: briefText,
          language,
          published_at: publishedAt,
          expires_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // 12 hours
        }, {
          onConflict: 'news_source,original_title,language',
        });

      if (error) {
        console.error('Error caching news brief:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error caching news brief:', error);
      return false;
    }
  }

  /**
   * Clean up expired cache entries
   * Should be called periodically (e.g., on app startup)
   */
  async cleanupExpiredCache(): Promise<void> {
    try {
      await supabase.rpc('cleanup_expired_cache');
    } catch (error) {
      console.error('Error cleaning up expired cache:', error);
    }
  }
}

export const aiCacheService = new AICacheService();

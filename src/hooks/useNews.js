import { useState, useEffect } from "react"

const CACHE_KEY = "news_cache"
const CACHE_EXPIRY = 15 * 60 * 1000 // 15 minutes

export const useNews = (apiKey) => {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchNews = async (force = false) => {
    if (!apiKey || apiKey === "YOUR_NEWS_API_KEY_HERE") {
      setError("Please provide a valid API key in .env")
      setLoading(false)
      return
    }

    const cached = localStorage.getItem(CACHE_KEY)
    if (cached && !force) {
      const { data, timestamp } = JSON.parse(cached)
      if (Date.now() - timestamp < CACHE_EXPIRY) {
        setArticles(data)
        setLoading(false)
        return
      }
    }

    setLoading(true)
    try {
      let url = ""
      let newsArticles = []

      // Check if it's a NewsData.io key (starts with pub_) or NewsAPI key
      if (apiKey.startsWith("pub_")) {
        url = `https://newsdata.io/api/1/news?apikey=${apiKey}&q=breaking&language=en`
        const response = await fetch(url)
        if (!response.ok) throw new Error("Failed to fetch news from NewsData.io")
        const data = await response.json()
        
        newsArticles = (data.results || []).map(item => ({
          title: item.title,
          description: item.description || item.content,
          url: item.link,
          urlToImage: item.image_url,
          publishedAt: item.pubDate,
          source: { name: item.source_id },
          author: item.creator ? item.creator.join(", ") : "Unknown"
        }))
      } else {
        url = `https://newsapi.org/v2/everything?q=global-breaking-news&sortBy=publishedAt&pageSize=20&apiKey=${apiKey}`
        const response = await fetch(url)
        if (!response.ok) throw new Error("Failed to fetch news from NewsAPI.org")
        const data = await response.json()
        newsArticles = data.articles || []
      }
      
      setArticles(newsArticles)
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: newsArticles,
        timestamp: Date.now()
      }))
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNews()
  }, [apiKey])

  return { articles, loading, error, refresh: () => fetchNews(true) }
}

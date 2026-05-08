import React, { useState, useMemo } from "react"
import { Newspaper, Search, Filter, ExternalLink, PieChart as ChartIcon } from "lucide-react"
import { Pie } from "react-chartjs-2"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"

ChartJS.register(ArcElement, Tooltip, Legend)

const NewsDashboard = ({ articles, loading, error, refresh }) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("date")

  const filteredArticles = useMemo(() => {
    let result = articles.filter(article => 
      article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.source?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.author?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (sortBy === "source") {
      result.sort((a, b) => a.source.name.localeCompare(b.source.name))
    } else {
      result.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    }

    return result
  }, [articles, searchTerm, sortBy])

  const chartData = useMemo(() => {
    const sources = {}
    articles.slice(0, 10).forEach(article => {
      const name = article.source.name
      sources[name] = (sources[name] || 0) + 1
    })

    return {
      labels: Object.keys(sources),
      datasets: [
        {
          data: Object.values(sources),
          backgroundColor: [
            "#e63946", "#457b9d", "#1d3557", "#a8dadc", "#f1faee",
            "#ffb703", "#fb8500", "#219ebc", "#8ecae6", "#023047"
          ],
          borderWidth: 1,
        },
      ],
    }
  }, [articles])

  if (error) return (
    <div className="card animate-fade-in" style={{ padding: "4rem", textAlign: "center" }}>
      <div style={{ color: "var(--accent-color)", marginBottom: "1rem" }}>⚠️ {error}</div>
      <button className="theme-toggle" onClick={refresh} style={{ margin: "0 auto" }}>
        Retry Fetching News
      </button>
    </div>
  )

  return (
    <div className="card animate-fade-in" style={{ marginTop: "0" }}>
      <div className="card-title">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Newspaper size={24} />
          Breaking News
        </div>
        <button className="theme-toggle" onClick={refresh}>
          Refresh
        </button>
      </div>

      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
          <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
          <input
            type="text"
            className="chat-input"
            style={{ width: "100%", paddingLeft: "40px" }}
            placeholder="Search title, source, author..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="theme-toggle" 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          style={{ appearance: "none" }}
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: "2rem" }}>
        <div className="news-list" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {loading ? (
            <div style={{ padding: "2rem", textAlign: "center" }}>Loading news...</div>
          ) : filteredArticles.length > 0 ? (
            filteredArticles.slice(0, 10).map((article, i) => (
              <div key={i} className="metric-box" style={{ display: "flex", gap: "1.5rem", padding: "1.2rem" }}>
                {article.urlToImage && (
                  <img src={article.urlToImage} alt="" style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "8px" }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--accent-color)", fontWeight: "bold", marginBottom: "0.3rem" }}>
                    {article.source.name} • {new Date(article.publishedAt).toLocaleDateString()}
                  </div>
                  <h4 style={{ marginBottom: "0.5rem", fontSize: "1rem" }}>{article.title}</h4>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "-webkit-box", WebkitLineClamp: "2", WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {article.description}
                  </p>
                  <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "5px", marginTop: "0.5rem", color: "var(--accent-color)", textDecoration: "none", fontSize: "0.85rem", fontWeight: "600" }}>
                    Read More <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: "center", padding: "2rem" }}>No articles found.</div>
          )}
        </div>

        <div className="charts-sidebar">
          <div className="metric-box">
            <h3 className="metric-label" style={{ marginBottom: "1rem" }}>News Distribution</h3>
            <div style={{ height: "250px" }}>
              <Pie data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } } }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewsDashboard

import React, { useState, useEffect } from "react"
import "./App.css"
import { useISSData } from "./hooks/useISSData"
import { useNews } from "./hooks/useNews"
import ISSTracker from "./components/ISSTracker"
import NewsDashboard from "./components/NewsDashboard"
import Chatbot from "./components/Chatbot"
import { Moon, Sun, Activity } from "lucide-react"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light")
  const { 
    data: issData, 
    loading: issLoading, 
    autoRefresh, 
    setAutoRefresh, 
    refresh: refreshISS 
  } = useISSData()
  
  const { 
    articles, 
    loading: newsLoading, 
    error: newsError, 
    refresh: refreshNews 
  } = useNews(import.meta.env.VITE_NEWS_API_KEY)

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    localStorage.setItem("theme", theme)
  }, [theme])

  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light")

  const chartData = {
    labels: issData.speedHistory.map(h => h.time),
    datasets: [
      {
        label: "ISS Speed (km/h)",
        data: issData.speedHistory.map(h => h.speed),
        borderColor: "#e63946",
        backgroundColor: "rgba(230, 57, 70, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: "rgba(0,0,0,0.05)" },
      },
      x: {
        grid: { display: false },
      },
    },
  }

  return (
    <div className="app-container">
      <header className="header animate-fade-in">
        <div className="header-content">
          <div className="subtitle">Mission Control Dashboard</div>
          <h1>Real-Time ISS and News Intelligence</h1>
        </div>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          Switch to {theme === "light" ? "Dark" : "Light"}
        </button>
      </header>

      <main>
        <div className="dashboard-grid">
          <ISSTracker 
            data={issData} 
            loading={issLoading} 
            autoRefresh={autoRefresh} 
            setAutoRefresh={setAutoRefresh}
            refresh={refreshISS}
          />
          
          <div className="sidebar animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <div className="card-title">
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Activity size={24} color="var(--accent-color)" />
                  ISS Speed Trend
                </div>
              </div>
              <div style={{ flex: 1, minHeight: "500px", marginTop: "1rem" }}>
                <Line data={chartData} options={chartOptions} />
              </div>
              <div style={{ marginTop: "2rem" }}>
                <div className="metric-box">
                  <div className="metric-label">Current Altitude</div>
                  <div className="metric-value">{issData.altitude.toFixed(2)} km</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <NewsDashboard 
          articles={articles} 
          loading={newsLoading} 
          error={newsError}
          refresh={refreshNews}
        />
      </main>

      <Chatbot 
        dashboardData={{
          iss: issData,
          news: articles
        }}
      />
      
      <footer style={{ marginTop: "2rem", textAlign: "center", paddingBottom: "2rem", color: "var(--text-secondary)", fontSize: "0.8rem" }}>
        © 2026 Mission Control Dashboard | Full-Screen Intelligence Portal
      </footer>
    </div>
  )
}

export default App

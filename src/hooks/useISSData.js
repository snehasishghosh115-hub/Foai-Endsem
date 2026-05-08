import { useState, useEffect, useRef } from "react"
import { calculateSpeed, fetchReverseGeocode } from "../utils/helpers"

export const useISSData = (refreshInterval = 15000) => {
  const [data, setData] = useState({
    latitude: 0,
    longitude: 0,
    speed: 0,
    altitude: 0,
    timestamp: Date.now(),
    place: "Loading...",
    history: [],
    speedHistory: [],
    trackedPositions: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const prevDataRef = useRef(null)

  const fetchData = async () => {
    try {
      const proxyUrl = "https://api.allorigins.win/raw?url="
      const apiUrl = "http://api.open-notify.org/iss-now.json"
      const response = await fetch(`${proxyUrl}${encodeURIComponent(apiUrl)}`)
      if (!response.ok) throw new Error("Failed to fetch ISS data from OpenNotify")
      const result = await response.json()
      
      const latitude = parseFloat(result.iss_position.latitude)
      const longitude = parseFloat(result.iss_position.longitude)
      const timestamp = result.timestamp

      let currentSpeed = 0 
      if (prevDataRef.current) {
        const pos1 = { lat: prevDataRef.current.latitude, lng: prevDataRef.current.longitude }
        const pos2 = { lat: latitude, lng: longitude }
        const timeSec = (timestamp - prevDataRef.current.timestamp)
        
        if (timeSec > 0) {
          currentSpeed = calculateSpeed(pos1, pos2, timeSec)
        }
      }

      const place = await fetchReverseGeocode(latitude, longitude)

      setData(prev => {
        const newHistory = [...prev.history, [latitude, longitude]].slice(-15)
        const newSpeedHistory = [...prev.speedHistory, {
          time: new Date(timestamp * 1000).toLocaleTimeString(),
          speed: currentSpeed
        }].slice(-20)
        
        return {
          latitude,
          longitude,
          timestamp,
          altitude: 408, // Default ISS altitude as OpenNotify doesn't provide it
          speed: currentSpeed,
          place,
          history: newHistory,
          speedHistory: newSpeedHistory,
          trackedPositions: prev.trackedPositions + 1
        }
      })
      
      prevDataRef.current = { latitude, longitude, timestamp }
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    let interval
    if (autoRefresh) {
      interval = setInterval(fetchData, refreshInterval)
    }
    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval])

  return { data, loading, error, autoRefresh, setAutoRefresh, refresh: fetchData }
}

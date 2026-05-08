import React, { useState, useEffect, useRef } from "react"
import { MessageSquare, X, Send, Trash2, Bot, User } from "lucide-react"

const Chatbot = ({ dashboardData }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat_history")
    return saved ? JSON.parse(saved) : [
      { id: 1, text: "Hello! I'm your ISS & News Assistant. How can I help you today?", sender: "bot", time: new Date().toLocaleTimeString() }
    ]
  })
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
    localStorage.setItem("chat_history", JSON.stringify(messages.slice(-30)))
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: "user",
      time: new Date().toLocaleTimeString()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    try {
      const response = await fetch(
        "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: `[INST] You are a dashboard assistant. ONLY use the following real-time data to answer questions. 
            If the answer is not in the data, say "I don't have that information". 
            Do not guess or use general knowledge.
            
            DASHBOARD DATA:
            - ISS Location: ${dashboardData.iss.latitude}, ${dashboardData.iss.longitude}
            - ISS Speed: ${dashboardData.iss.speed} km/h
            - Nearest Place: ${dashboardData.iss.place}
            - Tracked Positions: ${dashboardData.iss.trackedPositions}
            - Latest News: ${dashboardData.news.slice(0, 3).map(n => n.title).join("; ")}
            
            USER QUESTION: ${input} [/INST]`,
            parameters: {
              max_new_tokens: 150,
              temperature: 0.7,
              return_full_text: false
            }
          }),
        }
      )

      const result = await response.json()
      let botText = "I'm sorry, I'm having trouble connecting to the AI."
      
      if (Array.isArray(result) && result[0]?.generated_text) {
        botText = result[0].generated_text.trim()
      } else if (result.error) {
        botText = result.error
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: botText,
        sender: "bot",
        time: new Date().toLocaleTimeString()
      }])
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "Error: Could not reach the assistant.",
        sender: "bot",
        time: new Date().toLocaleTimeString()
      }])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <>
      <button className="chatbot-trigger" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X /> : <MessageSquare />}
      </button>

      {isOpen && (
        <div className="chat-window animate-fade-in">
          <div className="chat-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Bot size={20} color="var(--accent-color)" />
              <h3 style={{ fontSize: "1rem" }}>AI Assistant</h3>
            </div>
            <button 
              onClick={() => {
                setMessages([{ id: 1, text: "Chat cleared. How can I help?", sender: "bot", time: new Date().toLocaleTimeString() }])
              }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.sender}`}>
                <div style={{ fontSize: "0.85rem" }}>{msg.text}</div>
                <div style={{ fontSize: "0.6rem", opacity: 0.6, marginTop: "4px", textAlign: msg.sender === "user" ? "right" : "left" }}>
                  {msg.time}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="message bot">
                <div className="loader" style={{ width: "20px", height: "20px", borderWidth: "2px" }}></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about ISS or News..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
            />
            <button 
              onClick={handleSend}
              style={{ background: "var(--accent-color)", color: "white", border: "none", width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyCenter: "center", cursor: "pointer" }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default Chatbot

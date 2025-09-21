import React, { createContext, useContext, useState, useEffect } from "react";
import { useauthstore } from "../../Store/Authstore";

const ChatContext = createContext(null); // null so we can detect missing provider

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedChatIndex, setSelectedChatIndex] = useState(null); // 👈 selected chat

  const {token} = useauthstore();

  const fetchChats = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch("http://localhost:3000/msg", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to fetch chats");
      const data = await res.json();
      setChats(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching chats:", err);
    } finally {
      setLoading(false);
    }
  };

  const addChat = (prompt, response) => {
    setChats(prev => [{ userPrompt: prompt, aiResponse: response, createdAt: new Date() }, ...prev]);
  };

  useEffect(() => {
    fetchChats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <ChatContext.Provider value={{ chats, loading, fetchChats, addChat,selectedChatIndex,setSelectedChatIndex,  }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);

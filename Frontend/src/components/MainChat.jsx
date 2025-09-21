import React, { useEffect, useState,useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSend, FiMic, FiMicOff } from "react-icons/fi";
import { Check } from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useTranslation } from "react-i18next";
import { useauthstore } from "../../Store/Authstore";
import { useChat } from "../context/chatContext";
import { useNavigate } from "react-router-dom";

const MainChat = () => {
  const { t, i18n } = useTranslation();
  const chatEndRef = useRef(null);
  const {token} = useauthstore();

  const navigate = useNavigate();

  const { chats, selectedChatIndex,setSelectedChatIndex } = useChat();


  const [symselected, setSymSelected] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const sentence = { hidden: { opacity: 1 }, visible: { opacity: 1, transition: { delay: 0.2, staggerChildren: 0.04 } } };
  const letter = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

     const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("i18nextLng", lng);
  };

    useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
  if (selectedChatIndex !== null && chats[selectedChatIndex]) {
    const chat = chats[selectedChatIndex];
    setMessages([
      { sender: "user", text: chat.userPrompt },
      { sender: "assistant", text: chat.aiResponse }
    ]);
  } else {
    setMessages([]); // or default greeting
  }
}, [selectedChatIndex, chats]);

  const symptoms = [
    t("symptoms.fever", "Fever"),
    t("symptoms.cough", "Cough"),
    t("symptoms.headache", "Headache"),
    t("symptoms.soreThroat", "Sore Throat"),
    t("symptoms.fatigue", "Fatigue"),
    t("symptoms.shortBreath", "Shortness of Breath"),
    t("symptoms.lossSmell", "Loss of Smell"),
    t("symptoms.bodyAches", "Body Aches"),
    t("symptoms.runnyNose", "Runny Nose"),
    t("symptoms.nausea", "Nausea"),
  ];

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  const startListening = () => SpeechRecognition.startListening({ continuous: true, language: "en-IN" });
  const stopListening = () => SpeechRecognition.stopListening();

  // Function to format message text with proper line breaks and styling
  const formatMessage = (text) => {
    if (!text) return null;

    return text.split('\n').map((line, index) => {
      // Handle numbered lists
      if (line.match(/^\d+\.\s\*\*/)) {
        const parts = line.split('**');
        return (
          <div key={index} className="mt-3 mb-2">
            <span className="font-bold text-blue-600">{parts[0]}</span>
            <span className="font-bold">{parts[1]}</span>
            <span>{parts[2]}</span>
          </div>
        );
      }
      
      // Handle bullet points with asterisks
      if (line.match(/^\s*\*\s/)) {
        return (
          <div key={index} className="ml-6 mt-1">
            <span className="text-gray-600">• </span>
            <span>{line.replace(/^\s*\*\s/, '')}</span>
          </div>
        );
      }
      
      // Handle bold text with **
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <div key={index} className="mt-2 mb-1">
            {parts.map((part, partIndex) => (
              partIndex % 2 === 1 ? 
                <span key={partIndex} className="font-bold text-gray-900">{part}</span> : 
                <span key={partIndex}>{part}</span>
            ))}
          </div>
        );
      }
      
      // Handle empty lines
      if (line.trim() === '') {
        return <div key={index} className="h-2"></div>;
      }
      
      // Regular lines
      return (
        <div key={index} className="mt-1">
          {line}
        </div>
      );
    });
  };

  const toggleSymptom = (symptom) => {
    setSymSelected((prev) => {
      let updated;
      if (prev.includes(symptom)) updated = prev.filter((s) => s !== symptom);
      else updated = [...prev, symptom];

      let sentence = "";
      if (updated.length > 0) {
        const joined = updated.join(t("mainChat.and", " and "));
        sentence = t("mainChat.symptomSentence", "I am suffering from {{joined}}. Suggest me some medicines for it.", { joined });
      }
      setInput(sentence);
      return updated;
    });
  };

  const handleSend = async () => {
    if (input.trim() === "" || isStreaming) return;

    const userInput = input;
    setMessages((prev) => [...prev, { sender: "user", text: userInput }]);
    setInput("");
    setIsStreaming(true);

    // Add empty assistant message that we'll update as chunks arrive
    const assistantMessageIndex = messages.length + 1;
    setMessages((prev) => [...prev, { sender: "assistant", text: "", isStreaming: true }]);

    try {
      // Use EventSource for Server-Sent Events
      const eventSource = new EventSource(`http://localhost:3000/msg`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: userInput })
      });

      // Since EventSource doesn't support POST directly, we'll use fetch with streaming
      const response = await fetch("http://localhost:3000/msg", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "text/event-stream",
          "Authorization": `Bearer ${token}` // 👈 send JWT

        },
        body: JSON.stringify({ prompt: userInput }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      console.log(token)

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          setIsStreaming(false);
          // Mark the message as complete
          setMessages((prev) => 
            prev.map((msg, index) => 
              index === assistantMessageIndex 
                ? { ...msg, isStreaming: false }
                : msg
            )
          );
          break;
        }

        // Decode the chunk
        buffer += decoder.decode(value, { stream: true });
        
        // Process complete lines
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.type === 'chunk') {
                // Update the streaming message with new content
                setMessages((prev) => 
                  prev.map((msg, index) => 
                    index === assistantMessageIndex 
                      ? { ...msg, text: msg.text + data.content }
                      : msg
                  )
                );
              } else if (data.type === 'done') {
                console.log("✅ Streaming complete");
                setIsStreaming(false);
                setMessages((prev) => 
                  prev.map((msg, index) => 
                    index === assistantMessageIndex 
                      ? { ...msg, isStreaming: false }
                      : msg
                  )
                );
                break;
              } else if (data.type === 'error') {
                console.error("❌ Stream error:", data.message);
                setMessages((prev) => 
                  prev.map((msg, index) => 
                    index === assistantMessageIndex 
                      ? { ...msg, text: "Error getting response", isStreaming: false }
                      : msg
                  )
                );
                setIsStreaming(false);
                break;
              }
            } catch (err) {
              console.error("❌ Parse error:", err);
            }
          }
        }
      }
    } catch (err) {
      console.error("❌ Fetch error:", err);
      setMessages((prev) => 
        prev.map((msg, index) => 
          index === assistantMessageIndex 
            ? { ...msg, text: "Error getting response", isStreaming: false }
            : msg
        )
      );
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex-1 bg-white relative flex flex-col">
      {/* Top Bar */}
      <div className="flex justify-end items-center h-[60px] px-6 border-b border-gray-200">
       <div className=''>
 <button
  onClick={() => changeLanguage(i18n.language === "en" ? "hi" : "en")}
  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-black shadow-sm hover:shadow-md transition"
>
  <span className="text-sm font-medium">
    {i18n.language === "en" ? "English" : "हिन्दी"}
  </span>

  <span className="relative inline-flex items-center w-12 h-6 bg-gray-200 rounded-full p-0.5">
    <span
      className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
        i18n.language === "hi" ? "translate-x-6" : "translate-x-0"
      }`}
    />
    <span className="absolute left-1 text-[10px]">EN</span>
    <span className="absolute right-1 text-[10px]">HI</span>
  </span>
</button>

       </div>

        <button onClick={() => setSelectedChatIndex(null)} className="ml-4 px-4 py-2 bg-black text-white rounded-lg flex items-center gap-2 text-sm hover:bg-gray-900">
          {t("mainChat.newChat", "+ New Chat")}
        </button>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {messages.length === 0 ? (
          <motion.div key="greeting" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.2 }} className="flex-1 flex flex-col overflow-y-auto items-center justify-center text-center px-6">
            <div className="w-58 h-58 rounded-full flex items-center justify-center">
              <img src="/logo/l1.4.png" className="h-full w-full object-fit" alt="" />
            </div>
            <div className="text-center">
              <motion.p className="text-gray-500 text-sm" variants={sentence} initial="hidden" animate="visible">
                {t("mainChat.greeting", "Good Morning, John").split("").map((char, i) => (
                  <motion.span key={i} variants={letter}>{char}</motion.span>
                ))}
              </motion.p>
              <motion.h1 className="text-2xl font-bold mt-1" variants={sentence} initial="hidden" animate="visible">
                {t("mainChat.assist", "How can I ").split("").map((char, i) => (
                  <motion.span key={i} variants={letter}>{char}</motion.span>
                ))}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
                  {t("mainChat.assistHighlight", "assist you").split("").map((char, i) => (
                    <motion.span key={i} variants={letter}>{char}</motion.span>
                  ))}
                </span>
                {t("mainChat.today", " today?").split("").map((char, i) => (
                  <motion.span key={i} variants={letter}>{char}</motion.span>
                ))}
              </motion.h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-8 max-w-3xl w-full">
              {symptoms.map((symptom, i) => {
                const isSelected = symselected.includes(symptom);
                return (
                  <button key={i} onClick={() => toggleSymptom(symptom)} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium border transition-all duration-200 ${isSelected ? "bg-blue-500 text-white border-blue-600 shadow-md scale-105" : "bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:shadow-sm hover:scale-105"}`}>
                    <span className={`w-5 h-5 flex items-center justify-center rounded-md border transition-colors ${isSelected ? "bg-white text-blue-500 border-transparent" : "bg-gray-100 border-gray-300 text-transparent"}`}>
                      <Check className="w-4 h-4" />
                    </span>
                    {symptom}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
               <motion.div
            key="chat"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col px-4 mb-28 overflow-y-auto"
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex mt-4 ${
                  msg.sender === "user"
                    ? "justify-end"
                    : "justify-start max-w-[75%]"
                }`}
              >
                <div
                  className={`px-4 py-2 text-sm ${
                    msg.sender === "user"
                      ? "bg-black rounded-2xl text-white"
                      : "text-gray-800 mt-5"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {formatMessage(msg.text)}
                    {msg.isStreaming && (
                      <span className="inline-block w-2 h-4 bg-gray-400 ml-1 animate-pulse">
                        |
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {/* dummy div for auto-scroll */}
            <div ref={chatEndRef} />
          </motion.div>
        )}
      </AnimatePresence>

     {/* Chat Input */}
<div className="border-t border-gray-200 px-4 py-3 bg-white fixed bottom-0 w-full">
  <div className="max-w-[75%] flex items-center border border-gray-400 rounded-xl px-4 py-2 bg-white">
    <input
      type="text"
      placeholder={t("mainChat.inputPlaceholder", "Ask me anything...")}
      className="flex-1 outline-none text-sm text-gray-800 placeholder-gray-400"
      value={input}
      onChange={(e) => setInput(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && handleSend()}
      disabled={isStreaming}
    />
    <div className="flex items-center gap-3 ml-3">
      <button
        onClick={listening ? stopListening : startListening}
        className={`w-8 h-8 rounded-full flex items-center justify-center ${
          listening ? "bg-red-500 text-white" : "bg-gray-200 text-black"
        }`}
        disabled={isStreaming}
      >
        {listening ? <FiMicOff /> : <FiMic />}
      </button>
      <button
        onClick={handleSend}
        className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${
          isStreaming
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-black hover:bg-gray-900"
        }`}
        disabled={isStreaming}
      >
        <FiSend className="text-lg" />
      </button>
    </div>
  </div>
</div>

    </div>
  );
};

export default MainChat;
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSend, FiMic, FiMicOff, FiMenu, FiChevronUp, FiChevronDown, FiFileText } from "react-icons/fi";
import { Check } from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useChat } from "../context/chatContext";
import { useauthstore } from "../../Store/Authstore";
import { useTranslation } from "react-i18next";

const MainChatMobile = () => {
  const { t, i18n } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);

  const chatEndRef = useRef(null);
  const { token,logout } = useauthstore();
  const { chats, selectedChatIndex, setSelectedChatIndex } = useChat();
  const [symselected, setSymSelected] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showPrevChats, setShowPrevChats] = useState(false);

  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const sentence = { hidden: { opacity: 1 }, visible: { opacity: 1, transition: { delay: 0.2, staggerChildren: 0.04 } } };
  const letter = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

    const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

       const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("i18nextLng", lng);
  };
  // ✅ Use t() for symptoms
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
    if (selectedChatIndex !== null && chats[selectedChatIndex]) {
      const chat = chats[selectedChatIndex];
      setMessages([
        { sender: "user", text: chat.userPrompt },
        { sender: "assistant", text: chat.aiResponse }
      ]);
    } else {
      setMessages([]);
    }
  }, [selectedChatIndex, chats]);

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startListening = () => SpeechRecognition.startListening({ continuous: true, language: "en-IN" });
  const stopListening = () => SpeechRecognition.stopListening();

  const toggleSymptom = (symptom) => {
    setSymSelected((prev) => {
      let updated = prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom];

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
    if (input.trim() === "") return;
    const userInput = input;
    setMessages((prev) => [...prev, { sender: "user", text: userInput }]);
    setInput("");

    const assistantMessageIndex = messages.length + 1;
    setMessages((prev) => [...prev, { sender: "assistant", text: "", isStreaming: true }]);

    try {
      const response = await fetch("http://localhost:3000/msg", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "text/event-stream",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: userInput }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          setMessages((prev) => prev.map((msg, i) => i === assistantMessageIndex ? { ...msg, isStreaming: false } : msg));
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'chunk') {
                setMessages((prev) => prev.map((msg, i) => i === assistantMessageIndex ? { ...msg, text: msg.text + data.content } : msg));
              } else if (data.type === 'done') {
                setMessages((prev) => prev.map((msg, i) => i === assistantMessageIndex ? { ...msg, isStreaming: false } : msg));
              } else if (data.type === 'error') {
                setMessages((prev) => prev.map((msg, i) => i === assistantMessageIndex ? { ...msg, text: t("mainChat.errorResponse", "Error getting response"), isStreaming: false } : msg));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => prev.map((msg, i) => i === assistantMessageIndex ? { ...msg, text: t("mainChat.errorResponse", "Error getting response"), isStreaming: false } : msg));
    }
  };

  const formatMessage = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => <div key={i}>{line}</div>);
  };

  return (
    <div className="lg:hidden px-4 py-3 min-h-screen flex flex-col justify-between">
      {/* Top bar */}
      <div className="flex justify-between mt-3 items-center">
        <button
          onClick={() => setShowPrevChats((prev) => !prev)}
          className="flex-1 items-center gap-1 text-sm text-gray-600 px-2 py-1 rounded-lg"
        >
          <FiMenu className="w-6 h-6 cursor-pointer" />
          {showPrevChats ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        <button
          onClick={() => {
            setSelectedChatIndex(null);
            setShowPrevChats(false);
          }}
          className="flex-1 hover:cursor-grab bg-black text-white px-4 py-1 rounded-full text-lg text-center"
        >
          {t("mainChat.newChat", "New Chat")}
        </button>
 <div className="flex-1 flex justify-end items-center relative">
      {/* Profile Button */}
      <h2
        onClick={() => setMenuOpen((prev) => !prev)}
        className="bg-blue-500 w-9 h-9 rounded-full flex justify-center items-center text-white cursor-pointer select-none"
      >
        N
      </h2>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="px-4 border border-gray-400 rounded-2xl absolute top-14 backdrop-blur-xl flex flex-col gap-3 justify-between items-center py-4 bg-white shadow-lg"
          >
            {/* Language Toggle */}
            <button
              onClick={() => changeLanguage(i18n.language === "en" ? "hi" : "en")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-white border-black shadow-sm hover:shadow-md transition"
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

            {/* Logout */}
            <div
              onClick={handleLogout}
              className="bg-red-500 text-white px-6 py-1 rounded-lg cursor-pointer hover:bg-red-600 transition"
            >
              Logout
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
      </div> 

      {/* Previous Chats */}
      <AnimatePresence>
        {showPrevChats && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-4"
          >
            <p className="text-sm text-gray-500 mb-2">{t("mainChat.previousChat", "Previous Chat")}</p>
            <div className="flex flex-col gap-2 absolute backdrop-blur-2xl max-w-[85%] p-4 rounded-2xl ">
              {chats.map((chat, i) => (
                <motion.div
                  key={i}
                  onClick={() => {
                    setSelectedChatIndex(i);
                    setShowPrevChats(false);
                  }}
                  initial={false}
                  animate={{
                    backgroundColor: selectedChatIndex === i ? "#f3f4f6" : "#ffffff",
                    borderColor: selectedChatIndex === i ? "#3b82f6" : "#e5e7eb",
                    scale: selectedChatIndex === i ? 1.01 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-full cursor-pointer border rounded-lg px-3 py-2 text-sm text-gray-700 flex items-center gap-2"
                  whileHover={{ scale: 1.01, backgroundColor: "#f9fafb" }}
                >
                  <FiFileText className="text-gray-500" />
                  <span className="truncate">{chat.userPrompt || chat}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <AnimatePresence mode="wait">
        {messages.length === 0 ? (
          <motion.div key="mobileGreeting" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }} className="flex flex-col items-center gap-14 mt-10 flex-1">
            <div className="w-58 h-58 rounded-full flex items-center justify-center -mb-8">
              <img src="/logo/l1.4.png" className="h-full w-full object-fit" alt="" />
            </div>
            <div className="text-center">
              <motion.p className="text-gray-500 text-sm" variants={sentence} initial="hidden" animate="visible">
                {t("mainChat.greeting", "Good Morning, John").split("").map((char, i) => <motion.span key={i} variants={letter}>{char}</motion.span>)}
              </motion.p>
              <motion.h1 className="text-2xl font-bold mt-1" variants={sentence} initial="hidden" animate="visible">
                {/* {t("mainChat.assistPrefix", "How can I ").split("").map((char, i) => <motion.span key={i} variants={letter}>{char}</motion.span>)} */}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
                  {t("mainChat.assistHighlight", "assist you").split("").map((char, i) => <motion.span key={i} variants={letter}>{char}</motion.span>)}
                </span>
                {t("mainChat.today", " today?").split("").map((char, i) => <motion.span key={i} variants={letter}>{char}</motion.span>)}
              </motion.h1>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {symptoms.slice(0, 6).map((symptom, i) => {
                const isSelected = symselected.includes(symptom);
                return (
                  <button key={i} onClick={() => toggleSymptom(symptom)} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium border transition-all duration-200 ${isSelected ? "bg-blue-500 text-white border-blue-600 shadow-md scale-105" : "bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:shadow-sm hover:scale-105"}`}>
                    <span className={`w-5 h-5 flex items-center justify-center rounded-md border transition-colors ${isSelected ? "bg-white text-blue-500 border-transparent" : "bg-gray-100 border-gray-300 text-transparent"}`}><Check className="w-4 h-4" /></span>
                    {symptom}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div key="mobileChat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }} className="flex flex-col mb-12 flex-1 mt-6 space-y-4 overflow-y-auto">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`px-4 py-2 rounded-lg text-sm ${msg.sender === "user" ? "bg-black text-white" : "bg-gray-100 text-gray-800"}`}>
                  {formatMessage(msg.text)}
                  {msg.isStreaming && <span className="inline-block w-2 h-4 bg-gray-400 ml-1 animate-pulse">|</span>}
                </p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Box */}
      <div className="border-gray-200 fixed bottom-2 left-0 bg-white w-full flex justify-center">
        <div className="border border-gray-400 rounded-xl px-4 py-2 flex items-center justify-between w-full mx-2">
          <input
            type="text"
            placeholder={t("mainChat.inputPlaceholder", "Ask me anything...")}
            className="flex-1 outline-none text-sm text-gray-800 placeholder-gray-400"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <div className="flex items-center gap-3 ml-3">
            <button onClick={listening ? stopListening : startListening} className={`w-8 h-8 rounded-full flex items-center justify-center ${listening ? "bg-red-500 text-white" : "bg-gray-200 text-black"}`}>
              {listening ? <FiMicOff /> : <FiMic />}
            </button>
            <button onClick={handleSend} className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white hover:bg-gray-900">
              <FiSend className="text-lg" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainChatMobile;

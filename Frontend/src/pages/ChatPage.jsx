import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMessageSquare,
  FiVideo,
  FiSmile,
  FiImage,
  FiCode,
  FiFileText,
  FiPaperclip,
  FiSend,
  FiMenu,  
  FiMic,
  FiMicOff,
} from "react-icons/fi";
import { Check } from "lucide-react";
import SpeechRecognition, {useSpeechRecognition,} from "react-speech-recognition";
import Sidebar from "../components/Sidebar";
import MainChat from "../components/MainChat";
import MainChatMobile from "../components/MainChatMobile";

const ChatPage = () => {

  return (
     <>
      {/* ---------------- Desktop ---------------- */}
      <div className="hidden lg:flex w-full">
        {/* ------------------- Side Bar ----------------------- */}
        <Sidebar />

        {/* --------------------- Chat Section ------------------ */}
        <div className="flex-1 ml-[23%]">
          <MainChat />
        </div>
      </div>

      {/* ---------------- Mobile ---------------- */}
      <MainChatMobile />
    </>
  );
};

export default ChatPage;

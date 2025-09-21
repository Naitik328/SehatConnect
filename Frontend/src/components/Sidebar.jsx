import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiFileText } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { useauthstore } from "../../Store/Authstore.js";
import { useChat } from "../context/chatContext.jsx";
 // 👈 import chat context

const Sidebar = () => {
  const { t } = useTranslation();
  const { user } = useauthstore();
const { chats, loading, selectedChatIndex, setSelectedChatIndex } = useChat();

  return (
    <div className="fixed top-0 left-0 border-r border-gray-200 h-screen w-[23%] px-4 bg-white flex flex-col justify-between overflow-y-auto">
      {/* Top Section */}
      <div>
        {/* Logo + Header */}
        <div className="flex justify-between items-center h-[60px]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <img src="/logo/l1.4.png" alt="logo" />
            </div>
            <span className="font-semibold text-gray-800">
              {t("appName", "SehatConnect")}
            </span>
          </div>
          <button className="text-gray-500 hover:text-gray-700">⋮</button>
        </div>

        {/* Previous Chats */}
        <div className="mt-6">
          <p className="text-sm text-gray-500 mb-2">
            {t("sidebar.previousChat", "Previous Chat")}
          </p>

          <div className="flex flex-col gap-2">
            {loading && <p className="text-xs text-gray-400">Loading...</p>}

            {chats.length === 0 && !loading && (
              <p className="text-xs text-gray-400">No chats yet</p>
            )}

     {chats.map((chat, i) => (
  <motion.div
    key={i}
    onClick={() => setSelectedChatIndex(i)} // 👈 set selected chat in context
    animate={{
      backgroundColor: selectedChatIndex === i ? "#f3f4f6" : "#ffffff",
      borderColor: selectedChatIndex === i ? "#3b82f6" : "#e5e7eb",
      scale: selectedChatIndex === i ? 1.01 : 1,
    }}
    className="w-full cursor-pointer border rounded-lg px-3 py-2 text-sm text-gray-700 flex items-center gap-2"
  >
    <FiFileText className="text-gray-500" />
    <span className="truncate">{chat.userPrompt}</span>
  </motion.div>
))}
          </div>
        </div>
      </div>

      {/* Bottom Section (user profile) */}
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <img
            src="https://via.placeholder.com/40"
            alt="profile"
            className="w-10 h-10 rounded-full"
          />
          <div>
            <p className="text-sm font-medium text-gray-800">{user.firstname}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <button className="ml-auto text-gray-500 hover:text-gray-700">⋮</button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

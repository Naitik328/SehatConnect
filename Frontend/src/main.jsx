import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import "./i18n"; // make sure this is imported
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import { GoogleOAuthProvider } from '@react-oauth/google'
import { ChatProvider } from './context/chatContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
   <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <BrowserRouter>
    <I18nextProvider i18n={i18n}>
          <ChatProvider>

      <App />
          </ChatProvider>

    </I18nextProvider>
</BrowserRouter>
</GoogleOAuthProvider>
  </StrictMode>,
)

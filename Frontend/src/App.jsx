import React from "react";
import { Route, Routes } from "react-router";
import Start from "./pages/Start";
import ChatPage from "./pages/ChatPage";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import { useauthstore } from "../Store/Authstore.js";
import { Navigate } from "react-router";

const App = () => {

const ProtectedRoute = ({ children }) => {
	const { isAuthenticated, user } = useauthstore();

	if (!isAuthenticated) {
		return <Navigate to='/login' replace />;
	}

	if (!user.isVerified) {
		return <Navigate to='/verify-email' replace />;
	}

	return children;
};

const RedirectAuthenticatedUser = ({ children }) => {
	const { isAuthenticated, user } = useauthstore();

	if (isAuthenticated && user.isVerified) {
		return <Navigate to='/' replace />;
	}

	return children;
};
  

  return (
    <div>
      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/login" element={<RedirectAuthenticatedUser><Login /></RedirectAuthenticatedUser>} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </div>
  );
};

export default App;

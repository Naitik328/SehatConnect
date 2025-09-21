import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useauthstore } from "/Store/Authstore.js";
import { useTranslation } from "react-i18next";

export default function Signup() {
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const { t, i18n } = useTranslation();

  const navigate = useNavigate();
  const { signup, googleLogin, loading, error } = useauthstore();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return setMessage(" Passwords do not match");
    }

    const success = await signup({
      firstname: formData.firstname,
      lastname: formData.lastname,
      email: formData.email,
      password: formData.password,
    });

    if (success) {
      setMessage(" Account created successfully! Redirecting...");
      setTimeout(() => navigate("/login"), 1000);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const success = await googleLogin(credentialResponse.credential);
    if (success) {
      setMessage(" Google signup successful! Redirecting...");
      setTimeout(() => navigate("/chat"), 1000);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white lg:bg-gradient-to-r lg:from-gray-400 lg:to-gray-200">
      <div className="flex justify-between lg:p-10 w-[1000px] rounded-2xl lg:shadow-lg overflow-hidden bg-white">
        <div className="w-[350px] hidden lg:flex items-center justify-center ">
        <img src="/logo/l1-Photoroom.png" alt="" />
        </div>

        <div className="lg:w-1/2 p-8 flex flex-col justify-center">
          <h2 className="font-bold text-3xl text-gray-800">Create Your Account</h2>
          <p className="text-sm text-gray-400 mt-2">
            Already have an account?{" "}
            <a href="/login" className="text-blue-600 hover:underline">
              Log in
            </a>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="flex flex-row space-x-4">
              <input
                type="text"
                name="firstname"
                value={formData.firstname}
                onChange={handleChange}
                placeholder="First Name"
                className="w-1/2 rounded-lg outline-none border border-gray-400 text-black px-3 py-2"
                required
              />
              <input
                type="text"
                name="lastname"
                value={formData.lastname}
                onChange={handleChange}
                placeholder="Last Name"
                className="w-1/2 rounded-lg outline-none border border-gray-400 text-black px-3 py-2"
                required
              />
            </div>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full px-3 py-2 outline-none rounded-lg border border-gray-400 text-black"
              required
            />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter Password"
              className="w-full px-3 py-2 outline-none rounded-lg border border-gray-400 text-black"
              required
            />

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              className="w-full px-3 py-2 outline-none rounded-lg border border-gray-400 text-black"
              required
            />

            <div className="flex items-center gap-3">
              <input type="checkbox" id="terms" className="accent-indigo-500" required />
              <label htmlFor="terms" className="text-sm text-gray-800">
                I agree to the{" "}
                <a href="#" className="text-indigo-600 hover:underline">
                  terms & conditions
                </a>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg px-3 py-2 text-white font-semibold hover:opacity-90 transition"
            >
              Create Account
            </button>
          </form>

          {message && <p className="text-center mt-4 font-medium">{message}</p>}

          <p className="text-gray-500 text-center mt-6">
            ------------- or continue with ----------------
          </p>

          <div className="flex justify-center mt-3">
                    <GoogleLogin
             onSuccess={handleGoogleSuccess}
             onError={() => alert("Google Login Failed")}
             theme="filled_black"   // options: outline, filled_blue, filled_black
             size="large"           // options: large, medium, small
             shape="pill"           // options: rect, circle, pill
             logo_alignment="left"  // options: left, center
           />
          </div>
        </div>
      </div>
    </div>
  );
}

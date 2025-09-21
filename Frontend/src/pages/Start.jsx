import React, { useRef, useState } from 'react';
import { motion, animate,AnimatePresence } from 'framer-motion';
import AppDemoCarousel from '../components/AppDemoCrousel';
import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

const Start = () => {

    const [showLogin, setShowLogin] = useState(false);
  const { t, i18n } = useTranslation();
  


  const introRef = useRef(null);
  const aboutRef = useRef(null);
  const actionRef = useRef(null);

  const scrollToSection = (ref) => {
    if (ref.current) {
      const top = ref.current.offsetTop;
      animate(window.scrollY, top, {
        duration: 1, // 1 second smooth scroll
        onUpdate: (value) => window.scrollTo(0, value),
      });
    }
  };

    const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("i18nextLng", lng);
  };

    const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch("http://localhost:3000/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Google signup failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Google Signup/Login successful Redirecting...");
      setTimeout(() => navigate("/chat"), 1000);
      
    } catch (err) {
      console.error(err);
      alert("Google login failed");
    }
  };

  return (
    <>
    <div className='hidden md:block'>
      {/* -----------------------------Navbar------------------------------- */}
      <div className='h-[80px] flex justify-between items-center w-full px-8 top-0 fixed'>
        <div className='w-15 h-15'>
      <img src="/logo/l1.4.png" alt="" />
        </div>
        <div className=' border-gray-600 border-[0.1px] rounded-full px-5 py-2 flex justify-between gap-7 text-sm font-light text-gray-500 backdrop-blur-2xl'>
          <button onClick={() => scrollToSection(introRef)}> {t("navbar.intro")}</button>
          <button onClick={() => scrollToSection(aboutRef)}>{t("navbar.about")}</button>
          <button>{t("navbar.services")}</button>
          <button onClick={() => scrollToSection(actionRef)}>{t("navbar.action")}</button>
        </div>
        <div className='flex flex-col mt-16'>

 <Link to ="/chat" className='text-black border rounded-full border-black px-6 py-1'>
          {t("navbar.getStarted")}
        </Link>

       <div className='mt-4'>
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
           
        </div>
       
      </div>

      {/* -----------------------------Sections------------------------------- */}

      {/* ------------------------1 Intro------------------------- */}
      <motion.div
        ref={introRef}
        className='flex flex-col justify-center items-center gap-12 h-screen'
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className='text-black text-6xl max-w-[600px] flex flex-col text-center leading-17 tracking-wide'>
        {t("intro.heading")}
        </h2>
        <div className='bg-white h-[340px] w-[340px]'>
          <img src="/logo/l1-Photoroom.png" alt="" />
        </div>
        <p className='text-gray-500 text-sm max-w-[600px]'>
{t("intro.description")}        </p>
      </motion.div>

      {/* ------------------------2 About------------------------- */}
      <motion.div
        ref={aboutRef}
        className='flex justify-between items-center px-30 h-screen'
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className='text-black flex flex-col gap-36'>
          <p className='leading-14 text-6xl font-extralight max-w-[700px]'>
       {t("about.heading")}
          </p>
          <p className='font-extralight text-[16px] text-gray-400 max-w-[550px]'>
         {t("about.description")}
          </p>
        </div>
        <div className='w-[420px]'>
          <img src="/img.png" alt="" />
        </div>
      </motion.div>

      {/* ------------------------3 Action------------------------- */}
      <motion.div
        ref={actionRef}
        className='h-screen justify-between items-center'
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className='text-black text-6xl text-center font-light'>
{t("action.heading")}        </h2>
        <div className='flex justify-center mt-17'>
          <AppDemoCarousel />
        </div>
      </motion.div>
    </div>



    {/* ------------------------Mobile------------------------ */}
{}
    <div className='h-screen flex flex-col md:hidden'>
      <motion.div
        ref={introRef}
        className=' h-screen'
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className='px-6 py-6 flex justify-end'>
  <button className='text-black border text-lg rounded-full border-black py-1 px-6'>
            हिन्दी
          </button>        </div>

        <div className='flex flex-col mt-5 items-center gap-12'>


                <div className='h-[300px] w-[300px] rounded-full'>
                  
                    <img src="/logo/l1-Photoroom.png" alt="" />
                </div>


                {/* ---------------------get started---------------------- */}

     <AnimatePresence mode="wait">
        {!showLogin ? (
          // --------------------- Get Started ----------------------
          <motion.div
            key="get-started"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full flex flex-col gap-8"
          >
            <h2 className="text-black text-3xl sm:text-xl flex flex-col text-center tracking-wide">
              Building Pathways to a <br />
              <span>Healthier Tomorrow</span>
            </h2>
            <p className="text-gray-500 text-sm px-6 text-center">
              Rynex Tech Valley empowers rural and semi-urban communities through
              AI-driven multilingual healthcare solutions, delivering preventive care,
              vaccination awareness, and real-time outbreak alerts across India.
            </p>

            <div className="w-full px-8">
              <button
                onClick={() => setShowLogin(true)}
                className="text-white bg-black border text-lg rounded-full py-3 w-full"
              >
                Get Started
              </button>
              
            </div>
          </motion.div>
        ) : (
          // --------------------- Login ----------------------
          <motion.div
            key="login"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.6 }}
            className="gap-15 flex flex-col w-full items-center px-8"
          >
            <h2 className="text-black text-3xl sm:text-xl flex flex-col text-center tracking-wide">
              Welcome to <br />
              <span>SehatConnect</span>
            </h2>

            <div className="text-black flex flex-col gap-4 w-full text-lg">
          <GoogleLogin
  onSuccess={handleGoogleSuccess}
  onError={() => alert("Google Login Failed")}
  theme="filled_black"   // options: outline, filled_blue, filled_black
  size="large"           // options: large, medium, small
  shape="pill"           // options: rect, circle, pill
  logo_alignment="left"  // options: left, center
/>

              {/* <button className="border rounded-full w-full border-black py-3 bg-white flex items-center justify-center gap-3">
  <img src="/google.png" alt="Google" className="w-6 h-6" />
  Continue with Google
</button> */}
                 <Link to =  "/login" className="border rounded-full w-full text-white text-sm border-black bg-[#202124] flex items-center justify-between gap-3">
  <div className='bg-white p-[5px] ml-[2px] rounded-full'>
  <img src="/mail.png" alt="Google" className="w-6 h-6" />
  </div>
     <h2 className=' py-[9px]'>Login with Email</h2>
     <div></div>
</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
            </div>

      </motion.div>
    </div>
    </>
  );
};

export default Start;

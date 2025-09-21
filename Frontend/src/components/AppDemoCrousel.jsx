import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AppDemoCarousel = () => {
  const videos = [
    { src: "/1.mp4", title: "Chatbot Demo", desc: "See how SehatConnect answers health queries in real-time." },
    { src: "/videos/demo2.mp4", title: "Vaccination Alerts", desc: "Get instant reminders and alerts for upcoming vaccinations." },
    { src: "/videos/demo3.mp4", title: "Preventive Healthcare", desc: "Educating rural communities through AI-powered awareness." },
  ];

  const [current, setCurrent] = useState(0);

  const prevSlide = () => {
    setCurrent(current === 0 ? videos.length - 1 : current - 1);
  };

  const nextSlide = () => {
    setCurrent(current === videos.length - 1 ? 0 : current + 1);
  };

  return (
    <div className="bg-black text-white w-[700px] md:w-[800px] rounded-xl shadow-lg flex flex-col items-center p-6 space-y-4">
      
      {/* Video */}
      <video
        key={videos[current].src}
        src={videos[current].src}
        autoPlay
        loop
        muted
        className="rounded-lg w-full h-[450px] object-cover"
      />

      {/* Title + Description */}
      <h3 className="text-xl font-semibold">{videos[current].title}</h3>
      <p className="text-gray-300 text-center text-sm">{videos[current].desc}</p>

      {/* Navigation */}
      <div className="flex items-center space-x-6 mt-2">
        <button onClick={prevSlide} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700">
          <ChevronLeft size={20} />
        </button>

        <div className="flex space-x-2">
          {videos.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 w-2 rounded-full ${idx === current ? "bg-white" : "bg-gray-500"}`}
            />
          ))}
        </div>

        <button onClick={nextSlide} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default AppDemoCarousel;

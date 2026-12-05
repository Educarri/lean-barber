"use client";

import { useState, useEffect } from "react";

const images = [
  "/images/carousel1.jpg",
  "/images/carousel2.jpg",
  "/images/carousel3.jpg",
];

export default function HomeCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ 
      position: "absolute", 
      top: 0, 
      left: 0, 
      width: "100%", 
      height: "100%", 
      zIndex: 0,
      overflow: "hidden" 
    }}>
      {images.map((img, idx) => (
        <div 
          key={idx}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage: `linear-gradient(180deg, rgba(15,15,16,0.28) 0%, rgba(15,15,16,0.52) 48%, rgba(15,15,16,0.97) 96%), linear-gradient(90deg, rgba(15,15,16,0.72), rgba(15,15,16,0.2)), url(${img})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: currentIndex === idx ? 1 : 0,
            transition: "opacity 1.5s ease-in-out",
          }}
        />
      ))}
    </div>
  );
}

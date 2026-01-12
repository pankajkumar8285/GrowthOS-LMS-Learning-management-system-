import React, { useEffect, useRef } from "react";
import { FaStar } from "react-icons/fa";
import { useSelector } from "react-redux";

const ReviewCard = () => {
  const scrollRef = useRef(null);

  const { reviewData } = useSelector((state) => state.review);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const interval = setInterval(() => {
      const cardWidth = container.firstChild?.offsetWidth + 32;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;

      if (container.scrollLeft >= maxScrollLeft) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-8 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-gray-500 tracking-wide uppercase mb-2 text-sm">
          STUDENTS SAY
        </p>

        <h2 className="text-3xl md:text-4xl font-bold mb-10">
          <span className="text-blue-600">Satisfaction</span> is always present
        </h2>

        <div
          ref={scrollRef}
          className="flex gap-8 overflow-x-auto overflow-y-hidden scroll-smooth no-scrollbar"
        >
          {reviewData.map((review, index) => (
            <Card key={index} review={review} />
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-4">
          <span className="bg-green-500 text-white px-4 py-1.5 rounded-full text-sm font-semibold">
            Trust
          </span>
          <p className="text-gray-800 font-medium text-lg text-center">
            More than 10,000 students trust and study at GrowthOs
          </p>
        </div>
      </div>
    </section>
  );
};

const Card = ({ review }) => (
  <div
    className="w-[85%] sm:w-[45%] lg:w-[23%] shrink-0 max-w-full bg-white/70 backdrop-blur-md border border-blue-100 rounded-2xl shadow-lg p-6 relative transition-all duration-300
    hover:-translate-y-2 hover:shadow-xl flex flex-col
  "
  >
    {/* Header */}
    <div className="mb-5 pb-5 border-b relative flex items-center gap-4">
      <div className="relative shrink-0">
        <img
          src={review?.user?.avatar}
          alt={review?.user?.name}
          className="w-14 h-14 rounded-full object-cover border-2 border-blue-400"
        />
        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></span>
      </div>

      <div className="flex flex-col items-start min-w-0">
        <h3 className="font-semibold text-lg text-gray-900 leading-tight truncate">
          {review.user.name}
        </h3>
        <p className="text-sm text-gray-500 bg-gray-100 rounded-xl px-2 pb-1">
          {review.user.role}
        </p>
      </div>

      <div className="absolute left-1/2 -bottom-3 -translate-x-1/2">
        <div className="w-3 h-3 bg-white border-l border-t border-blue-100 rotate-45"></div>
      </div>
    </div>

    {/* Comment */}
    <p className="text-gray-700 italic text-sm leading-relaxed mb-6 wrap-break-word whitespace-normal">
      “{review.comment}”
    </p>

    {/* Rating */}
    <div className="flex items-center gap-1 mt-auto">
      {[...Array(review.rating)].map((_, i) => (
        <FaStar
          key={i}
          size={18}
          className="text-yellow-400 transition-transform duration-200 hover:scale-110"
        />
      ))}
    </div>
  </div>
);

export default ReviewCard;

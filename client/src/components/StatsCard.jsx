import { useEffect, useRef, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { FaUsers, FaBookOpen, FaSmile, FaStar } from "react-icons/fa";

const StatsCard = () => {
  const scrollRef = useRef(null);
  const { users } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);
  const { reviewData } = useSelector((state) => state.review);

  const totalReview = reviewData?.length;

  const satisfactionRate = useMemo(() => {
  if (!reviewData?.length) return 0;
  return (
    (reviewData.filter(r => r.rating >= 4).length * 100) /
    reviewData.length
  );
}, [reviewData]);

  const stats = [
    {
      number: users?.length || 0,
      label: "Active Students",
      color: "text-blue-600",
      icon: <FaUsers />,
      iconBg: "bg-blue-100",
    },
    {
      number: courses?.length || 0,
      label: "Courses Created",
      color: "text-green-600",
      icon: <FaBookOpen />,
      iconBg: "bg-green-100",
    },
    {
      number: satisfactionRate,
      label: "Satisfaction Rate",
      color: "text-purple-600",
      icon: <FaSmile />,
      iconBg: "bg-purple-100",
      isPercent: true,
    },
    {
      number: totalReview,
      label: "Total Reviews",
      color: "text-orange-600",
      icon: <FaStar />,
      iconBg: "bg-orange-100",
    },
  ];

  const [counts, setCounts] = useState(stats.map(() => 0));

  useEffect(() => {
    const interval = setInterval(() => {
      setCounts((prev) =>
        prev.map((count, i) => {
          const target = stats[i].number;
          const increment = target / 80;
          return count < target ? Math.min(count + increment, target) : count;
        })
      );
    }, 30);

    return () => clearInterval(interval);
  }, [stats]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const interval = setInterval(() => {
      const cardWidth = container.firstChild?.offsetWidth + 16;
      const maxScroll = container.scrollWidth - container.clientWidth;

      if (container.scrollLeft >= maxScroll) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative py-6 sm:py-12 bg-white overflow-hidden">
      

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto overflow-y-hidden scroll-smooth no-scrollbar"
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="min-w-full sm:min-w-[48%] lg:min-w-[24%] bg-gray-100/25 backdrop-blur-md rounded-2xl p-6 text-center shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${stat.iconBg} text-xl ${stat.color}`}
              >
                {stat.icon}
              </div>

              <p
                className={`text-xl sm:text-3xl lg:text-3xl font-extrabold mb-2 ${stat.color}`}
              >
                {stat.isPercent
                  ? `${counts[i].toFixed(1)}%`
                  : Math.floor(counts[i]).toLocaleString()}
              </p>

              <div className="mx-auto mb-3 w-10 h-1 rounded-full bg-gray-200"></div>

              <p className="text-xl md:text-[18px] font-medium text-gray-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsCard;

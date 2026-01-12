import { FiPlus, FiMinus } from "react-icons/fi";
import HomeImage from "../assets/home-img-2.png";
import { useState } from "react";

function ExperienceCard() {
  const faqs = [
    {
      question: "What types of courses do you offer?",
      answer:
        "We offer a wide range of professional and skill-based courses including technology, business, health, and creativity. Each course is designed with real-world application in mind.",
    },
    {
      question: "Who can join these courses?",
      answer:
        "Anyone interested in learning new skills or improving existing ones. Whether you're a student, working professional, or entrepreneur, these courses are designed for all levels.",
    },
    {
      question: "Do I need prior experience to enroll in a course?",
      answer:
        "No prior experience is required! We offer courses for beginners, intermediate learners, and advanced professionals.",
    },
    {
      question: "What devices can I use to access the courses?",
      answer:
        "Courses can be accessed from laptops, tablets, and even your mobile device. All you need is an internet connection.",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <>
      <section className="lg:py-5 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 px-6 lg:px-12 items-center">
        
          <div>
            <p className="text-gray-500 uppercase tracking-widest text-sm text-center lg:text-left mb-2">
              Premium Learning
            </p>

            <h2 className="text-3xl lg:text-5xl font-bold leading-snug text-center lg:text-left mb-8">
              State of the art e-Learning{" "}
              <span className="text-blue-600">Experience</span>
            </h2>

           
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <div key={index} className="border-b border-gray-200 pb-4">
                  
                  <div
                    className="flex justify-between items-center cursor-pointer group"
                    onClick={() => toggleFAQ(index)}
                  >
                    <h3 className="text-lg font-medium text-gray-800 group-hover:text-gray-600 transition-colors duration-300">
                      {faq.question}
                    </h3>

                    
                    <span
                      className={`text-xl transform transition-all duration-300
                      ${
                        activeIndex === index
                          ? "rotate-180 text-blue-600"
                          : "rotate-0 text-gray-600"
                      }`}
                    >
                      {activeIndex === index ? <FiMinus /> : <FiPlus />}
                    </span>
                  </div>

                  {activeIndex === index && (
                    <p className="mt-3 text-gray-600 text-sm leading-relaxed animate-fadeIn">
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

         
          <div className="relative flex justify-center lg:justify-end">
            <div className="absolute top-10 right-10 w-64 h-64 bg-blue-100 rounded-xl -z-10"></div>

            <div className="absolute top-0 right-0 grid grid-cols-4 gap-2 -z-10 p-4">
              {Array(16)
                .fill("")
                .map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-blue-300 rounded-full"
                  ></div>
                ))}
            </div>

            <img
              src={HomeImage}
              alt="Learning"
              className="relative z-10 w-[80%] max-w-md"
            />
          </div>
        </div>
      </section>
    </>
  );
}

export default ExperienceCard;

import LMSChatWidget from "./LMSChatWiget.jsx"; 

export default function GlobalAIChat({ location }) {
  const pathname = location.pathname.toLowerCase();


  const RESTRICTED_ROUTES = ["test", "exam", "quiz", "attempt", "result", "login", "signup", "admin", "analytics"];

  const shouldHide = RESTRICTED_ROUTES.some((route) =>
    pathname.includes(route)
  );


  if (shouldHide) return null;

  let context = {
    courseName: "",
    lectureTitle: "",
    courseContent: "",
    studentLevel: "intermediate",
  };

  
  if (pathname.includes("/lecture")) {
    try {
      const lecture = JSON.parse(localStorage.getItem("currentLecture"));
      const course = JSON.parse(localStorage.getItem("currentCourse"));

      if (lecture && course) {
        context = {
          courseName: course.title,
          lectureTitle: lecture.title,
          courseContent: lecture.description,
          studentLevel: "intermediate",
        };
      }
    } catch (e) {
      console.error("Context parse error", e);
    }
  }

  return <LMSChatWidget {...context} />;
}
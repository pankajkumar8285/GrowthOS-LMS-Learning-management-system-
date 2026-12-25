import SEO from "../../components/SEO";
import React, { useEffect, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { setSelectedCourse } from "../../redux/courseSlice";
import img from "../../assets/empty.jpg";
import { FaStar } from "react-icons/fa";
import { FaPlayCircle } from "react-icons/fa";
import { FaLock } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../../App";
import Card from "../../components/Card";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

function ViewCourse() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const dispatch = useDispatch();
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [creatorCourses, setCreatorCourses] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const { userData } = useSelector((state) => state.user);
  const { courseData, publishedStatus } = useSelector((state) => state.course);
  const selectedCourse = courseData?.find(
    (c) => String(c._id) === String(courseId),
  );

  const handleReview = async () => {
    if (!userData?._id) {
      navigate("/login", { state: { from: `/viewcourse/${courseId}` } });
      return;
    }
    if (!isEnrolled || !Number(rating) || !comment.trim()) {
      toast.error("Enroll and enter a rating and review first");
      return;
    }
    if (loading) return;
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/review/createreview`,
        {
          rating,
          comment,
          courseId,
        },
        { withCredentials: true },
      );
      setLoading(false);
      toast.success("Review Added");
      setRating(0);
      setComment("");
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.response?.data?.message || "Unable to submit review");
      setRating(0);
      setComment("");
    }
  };

  const handleEnroll = async () => {
    if (!userData?._id) {
      navigate("/login", { state: { from: `/viewcourse/${courseId}` } });
      return;
    }
    if (!selectedCourse || !window.Razorpay) {
      toast.error("Payment unavailable");
      return;
    }
    const userId = userData._id;
    try {
      const orderData = await axios.post(
        `${serverUrl}/order/razorpay-order`,
        { userId, courseId },
        { withCredentials: true },
      );
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.data.data.amount,
        currency: "INR",
        name: "GrowthOS",
        description: "COURSE ENROLLEMENT PAYMENT",
        order_id: orderData.data.data.id,
        handler: async (response) => {
          try {
            await axios.post(
              `${serverUrl}/order/verifypayment`,
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                userId,
                courseId,
              },
              { withCredentials: true },
            );

            setIsEnrolled(true);
            toast.success("Enrollment successful");
          } catch (error) {
            toast.error(
              error.response?.data?.message || "Payment verification failed",
            );
          }
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error("Something went wrong while enrollment");
    }
  };

  const checkEnrollment = () => {
    const verify = userData?.enrolledCourses?.some((c) => {
      const enrolledCourseId = typeof c === "string" ? c : c?._id;
      return enrolledCourseId?.toString() === courseId?.toString();
    });

    setIsEnrolled(!!verify);
  };

  useEffect(() => {
    setSelectedLecture(null);
    setSelectedCreator(null);
    setCreatorCourses([]);
  }, [courseId]);

  useEffect(() => {
    const handleCreator = async () => {
      try {
        if (selectedCourse?.creator) {
          const result = await axios.post(
            `${serverUrl}/course/creator`,
            { userId: selectedCourse.creator?._id || selectedCourse.creator },
            { withCredentials: true },
          );
          setSelectedCreator(result.data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    handleCreator();
  }, [selectedCourse]);

  useEffect(() => {
    if (Array.isArray(courseData) && selectedCreator?._id) {
      const creatorCourse = courseData.filter(
        (course) =>
          String(course.creator?._id || course.creator) ===
            String(selectedCreator._id) && course._id !== courseId,
      );
      setCreatorCourses(creatorCourse);
    }
  }, [courseData, selectedCreator, courseId]);

  useEffect(() => {
    if (courseData?.length > 0) {
      const course = courseData.find((c) => c._id === courseId);
      if (course) {
        dispatch(setSelectedCourse(course));
      }
    }
  }, [courseData, courseId, dispatch]);

  useEffect(() => {
    checkEnrollment();
  }, [userData, courseId]);

  const calculateAvgReview = (reviews) => {
    if (!reviews || reviews.length === 0) {
      return 0;
    }
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);

    return (total / reviews.length).toFixed(1);
  };

  const avgRating = calculateAvgReview(selectedCourse?.reviews);
  const totalReviews = selectedCourse?.reviews?.length || 0;

  if (!selectedCourse)
    return (
      <main className="min-h-screen p-12 mt-16">
        <SEO title="Course details" noIndex={publishedStatus === "success"} />
        {publishedStatus === "error"
          ? "Unable to load courses. Please refresh."
          : publishedStatus === "success"
            ? "Course not found."
            : "Loading course…"}
      </main>
    );
  const description = String(
    selectedCourse.description ||
      selectedCourse.subTitle ||
      selectedCourse.title,
  )
    .replace(/<[^>]*>/g, " ")
    .trim();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: selectedCourse.title,
    description,
    provider: { "@type": "Organization", name: "Skill OS" },
  };
  return (
    <div className="min-h-screen mt-15 bg-gray-100 p-6">
      <SEO
        title={selectedCourse.title}
        description={description.slice(0, 160)}
        image={selectedCourse.thumbnail || "/og-image.png"}
        structuredData={schema}
      />
      <div className="max-w-6xl mx-auto bg-white shadow-md rounded-xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/2">
            <FaArrowLeftLong
              onClick={() => navigate(-1)}
              className="w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition mb-3"
            />

            <img
              src={selectedCourse?.thumbnail || img}
              alt={`${selectedCourse.title} course thumbnail`}
              fetchPriority="high"
              className="rounded-xl w-full object-cover"
            />
          </div>
          {/* courseInfo */}
          <div className="flex-1 space-y-2 mt-5">
            <h1 className="text-2xl font-bold">{selectedCourse?.title}</h1>
            <p className="text-gray-600">{selectedCourse?.subTitle}</p>

            <div className="flex items-start flex-col justify-between">
              <div className="text-yellow-500 font-medium flex gap-2">
                <span className="flex items-center justify-start gap-1">
                  <FaStar /> {avgRating}
                </span>
                <span className="text-gray-400">({totalReviews} Reviews)</span>
              </div>
              <div>
                <span className="text-xl font-semibold text-black">
                  ₹{selectedCourse?.price}
                </span>
                {"  "}
              </div>
              <ul className="text-sm text-gray-700 space-y-1 pt-2">
                <li>{selectedCourse.lectures?.length || 0} lectures</li>
              </ul>

              {isEnrolled ? (
                <button
                  className="bg-green-200 text-green-500 px-6 py-2 rounded hover:bg-green-400 hover:text-white mt-3 cursor-pointer"
                  onClick={() => navigate(`/viewlectures/${courseId}`)}
                >
                  Watch Now
                </button>
              ) : (
                <button
                  className="bg-black text-white px-6 py-2 rounded hover:bg-gray-700 mt-3 cursor-pointer"
                  onClick={handleEnroll}
                >
                  {userData ? "Enroll Now" : "Login to Enroll"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">About this course</h2>
          <p className="text-gray-700 whitespace-pre-line">{description}</p>
          <h2 className="text-xl font-semibold mb-2">What You'll Learn</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Learn {selectedCourse?.category} from Beginning</li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-2">Who This Course is For</h2>
          <p className="text-gray-700">
            Beginners, aspiring developers, and professionals looking to upgrade
            skills
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="bg-white w-full md:w-2/5 p-6 rounded-2xl shadow-lg border border-gray-200">
            <h2 className="text-xl font-bold mb-1 text-gray-800">
              Course Curriculum
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              {selectedCourse?.lectures?.length} Lectures
            </p>
            <div className="flex flex-col gap-3">
              {selectedCourse?.lectures?.map((lecture, index) => (
                <button
                  key={index}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-200 text-left ${
                    lecture.isPreviewFree
                      ? "hover:bg-gray-100 cursor-pointer border-gray-300"
                      : "cursor-not-allowed opacity-60 border-gray-200"
                  }
                  ${
                    selectedLecture?.lectureTitle === lecture?.lectureTitle
                      ? "bg-gray-100 border-gray-400"
                      : ""
                  }`}
                  disabled={!lecture.isPreviewFree}
                  onClick={() => {
                    if (lecture.isPreviewFree) {
                      setSelectedLecture(lecture);
                    }
                  }}
                >
                  <span className="text-lg text-gray-700">
                    {lecture?.isPreviewFree ? <FaPlayCircle /> : <FaLock />}
                  </span>
                  <span className="text-sm font-medium text-gray-800">
                    {lecture?.lectureTitle}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-white w-full md:w-3/5 p-6 rounded-2xl shadow-lg border border-gray-200">
            <div className="aspect-video w-full rounded-lg overflow-hidden mb-4 bg-black flex items-center justify-center">
              {selectedLecture?.videoUrl ? (
                (() => {
                  const isYoutube =
                    selectedLecture.videoUrl.includes("youtube.com") ||
                    selectedLecture.videoUrl.includes("youtu.be");

                  return isYoutube ? (
                    <iframe
                      src={selectedLecture.videoUrl}
                      className="w-full h-full"
                      title="YouTube preview"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={selectedLecture.videoUrl}
                      controls
                      className="w-full h-full object-cover"
                    />
                  );
                })()
              ) : (
                <span className="text-white text-sm">
                  Select a preview lecture to watch
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-6">
          <h2 className="text-2xl font-semibold mb-2">Write a Reviews</h2>
          <div className="mb-4">
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  className={
                    star <= rating ? "fill-amber-300" : "fill-gray-300"
                  }
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
            <textarea
              name=""
              id=""
              onChange={(e) => setComment(e.target.value)}
              value={comment}
              className="w-full border border-gray-300 rounded-lg p-2"
              placeholder="Write your review here..."
              rows={3}
            />
            <button
              className="bg-black text-white mt-3 px-4 py-2 rounded hover:bg-gray-800 cursor-pointer"
              disabled={loading}
              onClick={handleReview}
            >
              {loading ? (
                <ClipLoader size={30} color="white" />
              ) : (
                "Submit Review"
              )}
            </button>
          </div>
        </div>
        {/* For CreatorInfo */}

        <div className="flex items-center gap-4 pt-4 border-t">
          <img
            src={selectedCreator?.avatar || img}
            alt=""
            className=" border w-16 h-16 rounded-full object-cover"
          />
          <div>
            <h2 className="text-lg font-semibold">{selectedCreator?.name}</h2>
            <p className="md:text-sm text-gray-600 text-[10px]">
              {selectedCreator?.description}
            </p>
          </div>
        </div>
        <div>
          <p className="text-xl font-semibold mb-2">
            Other Published Courses by the Educator -
          </p>
        </div>
        <div className="w-full transition-all duration-300 py-5 flex items-start justify-center lg:justify-start flex-wrap gap-6 lg:px-20">
          {creatorCourses?.map((course, index) => (
            <Card
              key={course?._id || index}
              thumbnail={course?.thumbnail}
              id={course?._id}
              title={course?.title}
              subTitle={course?.subTitle}
              category={course?.category}
              price={course?.price}
              enrolledStudents={
                course.enrolledStudentCount ??
                course.enrolledStudents?.length ??
                0
              }
              lectures={course.lectures?.length}
              avgRating={calculateAvgReview(course?.reviews)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ViewCourse;

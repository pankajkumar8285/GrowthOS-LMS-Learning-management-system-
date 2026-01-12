import { useState } from "react";
import FooterSection from "./Footer";
import Nav from "../components/Nav";
import { toast } from "react-toastify";
import axios from "axios";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/auth/contact`,
        { name, email, message },
        { withCredentials: true }
      );
      setLoading(false);
      toast.success("Mail Send Successfully");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong");
      setLoading(false);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <>
      <div className="min-h-screen w-full bg-white overflow-hidden">
        <Nav />

        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-0 bg-gray-900" />

          <div className="relative max-w-7xl mx-auto px-6 py-28 text-center text-white">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight drop-shadow-lg">
              Get In Touch
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-white/90">
              We’d love to hear from you. Let’s build something great together.
            </p>
          </div>
        </section>

        <section className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <div className="relative bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] p-8 sm:p-10 transition hover:shadow-[0_25px_80px_-20px_rgba(0,0,0,0.25)]">
              <h2 className="text-3xl font-bold mb-8 tracking-tight">
                Send us a message
              </h2>

              <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your Name..."
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    className="w-full rounded-xl border border-gray-300 bg-white/70 px-4 py-3 text-gray-800 shadow-sm focus:border-gray-500 outline-none transition"
                    required
                  />
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your Email..."
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    className="w-full rounded-xl border border-gray-300 bg-white/70 px-4 py-3 text-gray-800 shadow-sm focus:border-gray-500 outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    rows="5"
                    value={message}
                    placeholder="Type your message here..."
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white/70 px-4 py-3 text-gray-800 shadow-sm focus:border-gray-600  outline-none transition resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full overflow-hidden rounded-xl bg-gray-800 py-4 font-bold cursor-pointer text-white shadow-lg transition hover:bg-gray-700 hover:scale-[1.02] hover:shadow-xl"
                  onClick={handleSubmit}
                >
                  <span className="relative z-10">
                    {loading ? (
                      <ClipLoader size={30} color="white" />
                    ) : (
                      "Send Message"
                    )}
                  </span>
                </button>
              </form>
            </div>

            <div className="space-y-10">
              <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl shadow-xl p-8 sm:p-10">
                <h3 className="text-2xl font-bold mb-8">Contact Information</h3>

                <div className="space-y-6">
                  {[
                    {
                      icon: "📧",
                      label: "Email",
                      value: "gangwarpankaj94163@gmail.com",
                      bg: "bg-blue-100",
                    },
                    {
                      icon: "📞",
                      label: "Phone",
                      value: "+91 7268869494",
                      bg: "bg-green-100",
                    },
                    {
                      icon: "📍",
                      label: "Address",
                      value: "Bareilly, Uttar Pradesh, India",
                      bg: "bg-purple-100",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 ${item.bg} rounded-xl flex items-center justify-center text-2xl`}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold">{item.label}</h4>
                        <p className="text-gray-600">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="relative overflow-hidden rounded-3xl bg-gray-800 p-10 text-white shadow-2xl">
                <h3 className="text-2xl font-bold mb-4">
                  Need Immediate Help?
                </h3>
                <p className="text-white/90 mb-6">
                  Visit our Help Center for quick answers to common questions.
                </p>
                <button className="rounded-xl bg-white px-6 py-3 font-semibold cursor-pointer text-gray-800 shadow hover:bg-gray-200 transition">
                  Visit Help Center
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <FooterSection />
    </>
  );
};

export default Contact;

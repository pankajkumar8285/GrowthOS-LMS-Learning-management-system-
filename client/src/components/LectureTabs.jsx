import React, { useState } from "react";
import { FaInfoCircle } from "react-icons/fa";
import { MdNotes } from "react-icons/md";
import { HiDocumentText } from "react-icons/hi";
import { IoChatbubbleEllipses } from "react-icons/io5";

const LectureTabs = ({ selectedLecture }) => {
  const [activeTab, setActiveTab] = useState("about");
  const [showFull, setShowFull] = useState(false);

  const tabs = [
    { id: "about", label: "About", icon: <FaInfoCircle /> },
    { id: "notes", label: "Notes", icon: <MdNotes /> },
    { id: "dpp", label: "DPP", icon: <HiDocumentText /> },
    { id: "chat", label: "Chat", icon: <IoChatbubbleEllipses /> },
  ];

  const handleDownload = (url, filename = "file") => {
    try {
      //  Cloudinary download
      const downloadUrl = url.replace("/upload/", "/upload/fl_attachment/");

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", filename);
      link.setAttribute("target", "_blank");

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const formatDescription = (text) => {
    if (!text) return [];

    const lines = text.split("\n");

    return lines.map((line, index) => {
      const trimmed = line.trim();

      if (trimmed.endsWith(":")) {
        return (
          <h3 key={index} className="text-base md:text-lg font-semibold mt-4">
            {trimmed}
          </h3>
        );
      }

      if (trimmed.startsWith("-")) {
        return (
          <li key={index} className="ml-5 list-disc text-gray-700">
            {trimmed.replace("-", "").trim()}
          </li>
        );
      }

      return (
        <p
          key={index}
          className="text-gray-600 text-sm md:text-base leading-relaxed"
        >
          {trimmed}
        </p>
      );
    });
  };
  return (
    <div className="mt-6">
      {/* Tabs Navbar */}
      <div className="border-b border-gray-200 overflow-x-auto scrollbar-hide">
        <div className="flex gap-8 sm:gap-12 md:gap-15 lg:gap-20 min-w-max px-2 md:px-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 pb-3 text-sm md:text-base font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "text-black border-b-2 border-black"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              <span className="text-lg">{tab.icon}</span>

              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 px-1 md:px-0">
        {activeTab === "about" && (
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-2">
              About Lecture
            </h3>
            <div>
              <div className="relative">
                <div
                  className={`text-gray-600 text-sm md:text-base leading-relaxed space-y-2 transition-all duration-300 ${
                    showFull ? "" : "line-clamp-4"
                  }`}
                >
                  {formatDescription(
                    selectedLecture?.description ||
                      "No description provided for this lecture.",
                  )}
                </div>

                {/* Fade effect */}
                {!showFull && (
                  <div className="absolute bottom-0 left-0 w-full h-10 bg-gradient-to-t from-white to-transparent"></div>
                )}
              </div>

              {/* Toggle Button */}
              {selectedLecture?.description && (
                <button
                  onClick={() => setShowFull(!showFull)}
                  className="mt-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  {showFull ? "Show Less ▲" : "Show More ▼"}
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === "notes" && (
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-2">Notes</h3>
            {selectedLecture?.notes ? (
              <button
                onClick={() =>
                  handleDownload(selectedLecture.notes, "lecture-notes.pdf")
                }
                className="inline-block mt-2 px-4 py-2 text-sm md:text- cursor-pointer bg-black text-white rounded-lg hover:bg-gray-800 transition"
              >
                📄 Download Notes
              </button>
            ) : (
              <p className="text-gray-500 text-sm">No notes available.</p>
            )}
          </div>
        )}

        {activeTab === "dpp" && (
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-2">DPP</h3>
            {selectedLecture?.attachment ? (
              <button
                onClick={() =>
                  handleDownload(selectedLecture.attachment, "lecture-dpp.pdf")
                }
                className="inline-block mt-2 px-4 py-2 text-sm md:text-base bg-black cursor-pointer text-white rounded-lg hover:bg-gray-800 transition"
              >
                📝 Download DPP
              </button>
            ) : (
              <p className="text-gray-500 text-sm">No DPP available.</p>
            )}
          </div>
        )}

        {activeTab === "chat" && (
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-2">Chat</h3>

            {/* Chat Box */}
            <div className="border rounded-lg p-3 md:p-4 h-40 md:h-52 overflow-y-auto text-sm text-gray-600 bg-gray-50">
              Coming soon... (Integrate live chat here)
            </div>

            {/* Input */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button className="px-4 py-2 bg-black text-white rounded-lg text-sm">
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LectureTabs;

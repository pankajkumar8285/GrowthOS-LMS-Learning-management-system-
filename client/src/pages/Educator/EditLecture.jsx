import axios from "axios";
import React, { useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { setLectureData } from "../../redux/lectureSlice";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

function EditLecture() {
  const { courseId, lectureId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { lectureData } = useSelector((state) => state.lecture);

  const selectedLecture = lectureData.find(
    (lecture) => lecture._id === lectureId,
  );

  const [lectureTitle, setLectureTitle] = useState(
    selectedLecture?.lectureTitle || "",
  );

  const [uploadType, setUploadType] = useState("file");
  const [notesFile, setNotesFile] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");

  const [isPreviewFree, setIsPreviewFree] = useState(
    selectedLecture?.isPreviewFree || false,
  );

  const [loading, setLoading] = useState(false);

  const handleEditLecture = async () => {
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("lectureTitle", lectureTitle);
      formData.append("description", description);
      formData.append("isPreviewFree", String(isPreviewFree));

      if (uploadType === "file" && videoFile) {
        formData.append("video", videoFile);
      }

      if (uploadType === "link" && videoUrl) {
        formData.append("videoUrl", videoUrl);
      }

      if (notesFile) {
        formData.append("notes", notesFile);
      }

      if (attachmentFile) {
        formData.append("attachment", attachmentFile);
      }

      const result = await axios.post(
        `${serverUrl}/course/editlecture/${lectureId}`,
        formData,
        { withCredentials: true },
      );

      const updatedLecture = result.data.data;

      const updatedLectures = lectureData.map((lecture) =>
        lecture._id === lectureId ? updatedLecture : lecture,
      );

      dispatch(setLectureData(updatedLectures));

      toast.success("Lecture Updated Successfully");
      navigate(`/createlecture/${courseId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center mt-16 justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-xl shadow-lg p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <FaArrowLeftLong
            onClick={() => navigate(`/createlecture/${courseId}`)}
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition"
          />

          <h2 className="text-xl font-semibold text-gray-800">
            Update Course Lecture
          </h2>
        </div>

        {/* Lecture Title */}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lecture Title *
          </label>

          <input
            className="w-full p-3 border border-gray-300 rounded-md"
            type="text"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lecture Description
          </label>

          <textarea
            rows="4"
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            placeholder="Explain what this lecture covers (topics, key concepts, and outcomes)"
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-black"
          />

          <p className="text-xs text-gray-500 mt-1">
            Mention topics covered, concepts explained, and what students will
            learn.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Notes (PDF)
          </label>

          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setNotesFile(e.target.files[0])}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Attachment
          </label>

          <input
            type="file"
            onChange={(e) => setAttachmentFile(e.target.files[0])}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* Upload Type */}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Video Source
          </label>

          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="file">Upload Video</option>
            <option value="link">Video URL</option>
          </select>
        </div>

        {/* Video Upload */}

        {uploadType === "file" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload Video
            </label>

            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files[0])}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        )}

        {/* Video URL */}

        {uploadType === "link" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Video URL
            </label>

            <input
              type="text"
              placeholder="Paste YouTube or video link"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        )}

        {/* Free Preview */}

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isPreviewFree}
            onChange={() => setIsPreviewFree((prev) => !prev)}
          />

          <label>Is This Video FREE ?</label>
        </div>

        {/* Button */}

        <button
          onClick={handleEditLecture}
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-700 transition"
        >
          {loading ? <ClipLoader size={25} color="white" /> : "Update Lecture"}
        </button>
      </div>
    </div>
  );
}

export default EditLecture;

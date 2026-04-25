import multer from "multer";
import path from "path";
import fs from "fs";

if (!fs.existsSync("public/uploads")) {
  fs.mkdirSync("public/uploads", { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "application/pdf",

    // video
    "video/mp4",
    "video/webm",

    // images
    "image/jpeg",
    "image/png",
    "image/jpg",

    // documents (ADD THESE)
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
    "application/msword", // DOC
    "text/plain",

    // csv
    "text/csv",

    // excel
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];

  const isValidMime = allowedMimeTypes.includes(file.mimetype);

  const ext = file.originalname.toLowerCase();
  const isValidExtension =
    ext.endsWith(".pdf") ||
    ext.endsWith(".docx") ||
    ext.endsWith(".doc") ||
    ext.endsWith(".csv") ||
    ext.endsWith(".txt") ||
    ext.endsWith(".xlsx");

  if (isValidMime || isValidExtension) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
});

export { upload };
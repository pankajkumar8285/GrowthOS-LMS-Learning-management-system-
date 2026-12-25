
import bcrypt from "bcryptjs";
import { Admin } from "../models/admin.model.js";
import { User } from "../models/user.model.js";
import { Course } from "../models/courses.model.js";
import jwt from "jsonwebtoken";

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const adminLogout = async (req, res) => {
  try {
    res.clearCookie("adminToken", {
      httpOnly: true,
      sameSite: process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production", // true in production (HTTPS)
    });

    return res.json({
      message: "Admin logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAdminMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
    message: "Admin fetched successfully",
  });
};

// Get all students
export const getAllStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      role: "student",
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };

    const students = await User.find(query)
      .select("-password -refreshToken")
      .populate({
        path: "enrolledCourses",
        select: "title category isPublished",
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      students,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete student
export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 🔒 ensure only student is deleted
    if (student.role !== "student") {
      return res.status(403).json({ message: "Not a student account" });
    }

    // ✅ SOFT DELETE (recommended for LMS)
    student.isActive = false;

    await student.save();

    res.json({ message: "Student deactivated successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Student enrolled courses
export const studentCourses = async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .select("role enrolledCourses")
      .populate({
        path: "enrolledCourses",
        select: "title category level isPublished thumbnail",
      });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 🔒 Role validation
    if (student.role !== "student") {
      return res.status(403).json({ message: "Not a student account" });
    }

    res.json({
      studentId: student._id,
      courses: student.enrolledCourses,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all educators
export const getAllEducators = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      role: "educator",
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };

    const educators = await User.find(query)
      .select("-password -refreshToken")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      educators,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reject educator
export const deleteEducator = async (req, res) => {
  try {
    const educator = await User.findById(req.params.id);

    if (!educator) {
      return res.status(404).json({ message: "Educator not found" });
    }

    // 🔒 ensure only educator is deleted
    if (educator.role !== "educator") {
      return res.status(403).json({ message: "Not an educator account" });
    }

    // 🔥 SOFT DELETE (recommended for LMS)
    educator.isActive = false;

    await educator.save();

    res.json({ message: "Educator deactivated successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create course
export const createCourse = async (req, res) => {
  try {
    const { title, category, description, price, creator } = req.body;

    // 1. Validate required fields
    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required" });
    }

    // 2. Validate creator exists
    const educator = await User.findById(creator);

    if (!educator) {
      return res.status(404).json({ message: "Creator not found" });
    }

    // 3. Ensure creator is educator
    if (educator.role !== "educator") {
      return res.status(403).json({ message: "Only educators can create courses" });
    }

    // 4. Create course safely (NO req.body injection)
    const course = await Course.create({
      title,
      category,
      description,
      price,
      creator,
      isPublished: false,
      enrolledStudents: [],
      lectures: [],
    });

    res.status(201).json(course);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update course
export const updateCourse = async (req, res) => {
  try {
    const { title, category, description, price, thumbnail, level } = req.body;

    // 1. Check course exists
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // 2. Update only allowed fields (NO req.body injection)
    course.title = title || course.title;
    course.category = category || course.category;
    course.description = description || course.description;
    course.price = price ?? course.price;
    course.thumbnail = thumbnail || course.thumbnail;
    course.level = level || course.level;

    await course.save();

    res.json({
      message: "Course updated successfully",
      course,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete course
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.isDeleted) {
      return res.status(400).json({ message: "Course already deleted" });
    }

    course.isPublished = false;

    await course.save();

    res.json({
      message: "Course soft deleted successfully",
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//get all course 
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("creator", "name email")
      .sort({ createdAt: -1 });

    res.json({ courses });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// dashboard 
export const getDashboardStats = async (req, res) => {
  try {
    // Run in parallel (faster performance)
    const [
      totalStudents,
      totalEducators,
      totalCourses,
      publishedCourses,
      unpublishedCourses,
      allCourses,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "educator" }),
      Course.countDocuments(),
      Course.countDocuments({ isPublished: true }),
      Course.countDocuments({ isPublished: false }),
      Course.find().select("enrolledStudents"),
    ]);

    // Calculate total enrollments
    let totalEnrollments = 0;

    allCourses.forEach((course) => {
      totalEnrollments += course.enrolledStudents.length;
    });

    res.json({
      totalStudents,
      totalEducators,
      totalCourses,
      publishedCourses,
      unpublishedCourses,
      totalEnrollments,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getEnrollmentTrend = async (req, res) => {
  try {
    const courses = await Course.find()
      .select("enrolledStudents createdAt")
      .lean();

    const stats = {};

    courses.forEach((course) => {
      const month = new Date(course.createdAt).toLocaleString("default", {
        month: "short",
        year: "numeric",
      });

      if (!stats[month]) {
        stats[month] = 0;
      }

      stats[month] += course.enrolledStudents?.length || 0;
    });

    // Convert to sorted array (BEST for charts)
    const sortedStats = Object.entries(stats)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([month, count]) => ({
        month,
        enrollments: count,
      }));

    res.json(sortedStats);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getPopularCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isPublished: true })
      .populate("creator", "name")
      .select("title enrolledStudents creator")
      .lean();

    const result = courses.map((course) => ({
      title: course.title,
      students: course.enrolledStudents?.length || 0,
      educator: course.creator?.name || "Unknown",
    }));

    result.sort((a, b) => b.students - a.students);

    res.json(result.slice(0, 5));

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getTopEducators = async (req, res) => {
  try {
    const educators = await User.find({ role: "educator" })
      .select("name email")
      .lean();

    const data = await Promise.all(
      educators.map(async (edu) => {
        const courseCount = await Course.countDocuments({
          creator: edu._id,
        });

        return {
          name: edu.name,
          email: edu.email,
          courses: courseCount,
        };
      })
    );

    data.sort((a, b) => b.courses - a.courses);

    res.json(data.slice(0, 5));

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserGrowth = async (req, res) => {
  try {
    const users = await User.find()
      .select("createdAt role")
      .lean();

    const stats = {};

    users.forEach((user) => {
      const month = new Date(user.createdAt).toLocaleString("default", {
        month: "short",
        year: "numeric",
      });

      if (!stats[month]) {
        stats[month] = { month, students: 0, educators: 0 };
      }

      if (user.role === "student") stats[month].students++;
      if (user.role === "educator") stats[month].educators++;
    });

    // Convert object → sorted array (IMPORTANT for charts)
    const result = Object.values(stats).sort(
      (a, b) => new Date(a.month) - new Date(b.month)
    );

    res.json(result);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

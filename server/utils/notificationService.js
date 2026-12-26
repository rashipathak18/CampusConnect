
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// Send notification to one user
export const sendNotification = async (io, data) => {
  try {
    const notification = await Notification.create({
      recipient: data.recipient,
      title: data.title,
      message: data.message,
      type: data.type || "general",
      link: data.link || ""
    });

    io?.to(data.recipient.toString()).emit(
      "notification:new",
      notification
    );

    return notification;
  } catch (error) {
    console.error("Notification error:", error.message);
    return null;
  }
};

// Notify all students
export const notifyAllStudents = async (io, data) => {
  try {
    const students = await User.find({
      role: "student"
    }).select("_id");

    const notifications = await Notification.insertMany(
      students.map((student) => ({
        recipient: student._id,
        title: data.title,
        message: data.message,
        type: data.type || "general",
        link: data.link || ""
      }))
    );

    notifications.forEach((notification) => {
      io?.to(notification.recipient.toString()).emit(
        "notification:new",
        notification
      );
    });

    return notifications;
  } catch (error) {
    console.error("Bulk notification error:", error.message);
    return [];
  }
};

// Notify all admins
export const notifyAdmins = async (io, data) => {
  try {
    const admins = await User.find({
      role: "admin"
    }).select("_id");

    return await Promise.all(
      admins.map((admin) =>
        sendNotification(io, {
          ...data,
          recipient: admin._id
        })
      )
    );
  } catch (error) {
    console.error("Admin notification error:", error.message);
    return [];
  }
};

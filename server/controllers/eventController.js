
import Event from "../models/Event.js";
import { notifyAllStudents } from "../utils/notificationService.js";

// Get all events
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name")
      .sort({ eventDate: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create event (Admin only)
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      eventDate,
      registrationDeadline,
      capacity
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !venue?.trim() ||
      !eventDate ||
      !registrationDeadline ||
      capacity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    const parsedEventDate = new Date(eventDate);
    const parsedDeadline = new Date(registrationDeadline);
    const parsedCapacity = Number(capacity);

    if (
      Number.isNaN(parsedEventDate.getTime()) ||
      Number.isNaN(parsedDeadline.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event date or registration deadline."
      });
    }

    if (parsedDeadline > parsedEventDate) {
      return res.status(400).json({
        success: false,
        message: "Registration deadline cannot be after the event date."
      });
    }

    if (
      !Number.isInteger(parsedCapacity) ||
      parsedCapacity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Capacity must be a positive whole number."
      });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      venue: venue.trim(),
      eventDate: parsedEventDate,
      registrationDeadline: parsedDeadline,
      capacity: parsedCapacity,
      createdBy: req.user.id
    });
await notifyAllStudents(req.app.get("io"), {
  title: "New Campus Event",
  message: `${event.title} is now open for registration at ${event.venue}.`,
  type: "event",
  link: "/events"
});
    res.status(201).json({
      success: true,
      message: "Event created successfully!",
      event
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update event (Admin only)
export const updateEvent = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "category",
      "venue",
      "eventDate",
      "registrationDeadline",
      "capacity"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const nextEventDate = new Date(
      updates.eventDate ?? event.eventDate
    );

    const nextDeadline = new Date(
      updates.registrationDeadline ?? event.registrationDeadline
    );

    if (
      Number.isNaN(nextEventDate.getTime()) ||
      Number.isNaN(nextDeadline.getTime()) ||
      nextDeadline > nextEventDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check the event date and registration deadline."
      });
    }

    if (updates.capacity !== undefined) {
      const capacity = Number(updates.capacity);

      if (
        !Number.isInteger(capacity) ||
        capacity < event.registrations.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Capacity cannot be less than existing registrations."
        });
      }

      updates.capacity = capacity;
    }

    for (const field of ["title", "description", "venue"]) {
      if (updates[field] !== undefined) {
        if (
          typeof updates[field] !== "string" ||
          !updates[field].trim()
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} cannot be empty.`
          });
        }

        updates[field] = updates[field].trim();
      }
    }

    Object.assign(event, updates);
    await event.save();

    res.status(200).json({
      success: true,
      message: "Event updated successfully!",
      event
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete event (Admin only)
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Register student for an event
export const registerForEvent = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can register for events."
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const userId = req.user.id;

    if (event.eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "This event has already started or ended."
      });
    }

    if (event.registrationDeadline < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Registration deadline has passed."
      });
    }

    const alreadyRegistered = event.registrations.some(
      (id) => id.toString() === userId
    );

    if (alreadyRegistered) {
      return res.status(409).json({
        success: false,
        message: "You are already registered for this event."
      });
    }

    if (event.registrations.length >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: "Sorry, all event seats are filled."
      });
    }

    event.registrations.push(userId);
    await event.save();

    res.status(200).json({
      success: true,
      message: "Event registration successful!",
      event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Cancel student registration
export const cancelRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const userId = req.user.id;

    const isRegistered = event.registrations.some(
      (id) => id.toString() === userId
    );

    if (!isRegistered) {
      return res.status(400).json({
        success: false,
        message: "You are not registered for this event."
      });
    }

    if (event.eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Registration cannot be cancelled after the event starts."
      });
    }

    event.registrations = event.registrations.filter(
      (id) => id.toString() !== userId
    );

    await event.save();

    res.status(200).json({
      success: true,
      message: "Event registration cancelled successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

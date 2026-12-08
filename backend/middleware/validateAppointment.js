const mongoose = require("mongoose");

const ALLOWED_TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];
const ALLOWED_VISIT_TYPES = ["in-person", "video"];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Valid doctorId is required",
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: "Appointment date is required",
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date",
    });
  }

  const appointmentDayUtc = Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  );
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  if (appointmentDayUtc < todayUtc) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past",
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid timeSlot. Allowed slots: 09:00 to 12:30 in 30-minute steps",
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visitType. Allowed values: in-person, video",
    });
  }

  next();
}

module.exports = validateAppointment;

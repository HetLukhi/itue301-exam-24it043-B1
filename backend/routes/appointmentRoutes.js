const express = require("express");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const router = express.Router();

const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

// POST /api/v1/appointments
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType } = req.body;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Doctor does not exist or is currently unavailable",
        });
      }

      const parsedDate = new Date(date);
      const appointmentDate = new Date(
        Date.UTC(
          parsedDate.getUTCFullYear(),
          parsedDate.getUTCMonth(),
          parsedDate.getUTCDate()
        )
      );

      const existingBooking = await Appointment.findOne({
        doctorId,
        date: appointmentDate,
        timeSlot,
        status: { $ne: "cancelled" },
      });

      if (existingBooking) {
        return res.status(409).json({
          success: false,
          message: "This doctor and time slot are already booked",
        });
      }

      const finalVisitType = visitType || "in-person";
      const fee =
        finalVisitType === "video"
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId: doctor._id,
        date: appointmentDate,
        timeSlot,
        visitType: finalVisitType,
        fee,
        status: "booked",
      });

      return res.status(201).json({
        success: true,
        appointmentNo: appointment.appointmentNo,
        appointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/appointments/my
router.get("/my", authGuard, authorize("patient"), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/appointments/:id/cancel
router.patch("/:id/cancel", authGuard, authorize("patient"), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only cancel your own appointment",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/appointments/:id/status
router.patch("/:id/status", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const nextStatus = NEXT_STATUS[appointment.status];
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition appointment from '${appointment.status}'`,
      });
    }

    if (req.body && req.body.status && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition: next allowed status is '${nextStatus}'`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const generateAppointmentNo = require("../utils/generateAppointmentNo");
const appointmentEvents = require("../events/appointmentEvents");

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor unavailable or not found",
      });
    }

    const selectedDate = new Date(date);
    selectedDate.setUTCHours(0, 0, 0, 0);

    const existing = await Appointment.findOne({
      doctorId,
      date: selectedDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked",
      });
    }

    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: selectedDate,
      timeSlot,
      visitType,
      fee,
    });

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked",
      appointment,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id,
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    res.json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
};

exports.cancelAppointment = async (req, res, next) => {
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
        message: "You cannot cancel another patient's appointment",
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

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const nextStatus = {
      booked: "checked-in",
      "checked-in": "in-consultation",
      "in-consultation": "completed",
    };

    if (nextStatus[appointment.status] !== req.body.status) {
      return res.status(400).json({
        success: false,
        message: "Invalid status transition",
      });
    }

    appointment.status = req.body.status;
    await appointment.save();

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
};

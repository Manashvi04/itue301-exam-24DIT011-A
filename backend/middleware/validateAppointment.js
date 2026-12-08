const mongoose = require("mongoose");

const slots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.Types.ObjectId.isValid(doctorId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid doctor ID" });
  }

  const selectedDate = new Date(date);

  if (
    !date ||
    Number.isNaN(selectedDate.getTime()) ||
    selectedDate.toISOString().slice(0, 10) <
      new Date().toISOString().slice(0, 10)
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid or past date" });
  }

  if (!slots.includes(timeSlot)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid time slot" });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid visit type" });
  }

  next();
};

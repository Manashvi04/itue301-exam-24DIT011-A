const Doctor = require("../models/Doctor");

exports.getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find();
    res.json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable: req.body.isAvailable },
      { new: true, runValidators: true },
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
};

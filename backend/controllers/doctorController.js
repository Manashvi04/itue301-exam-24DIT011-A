const NodeCache = require("node-cache");

const doctorCache = new NodeCache({ stdTTL: 60 });
const Doctor = require("../models/Doctor");

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = doctorCache.get("doctors");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find();

    doctorCache.set("doctors", doctors);

    res.set("X-Cache", "MISS");

    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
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
    doctorCache.del("doctors");

    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
};

exports.getDoctors = getDoctors;

const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    console.log("[REMINDER] start:", new Date().toISOString());

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log("[REMINDER] done:", {
      appointmentNo: data.appointmentNo,
      doctorName: data.doctorName,
      date: data.date,
      timeSlot: data.timeSlot,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[REMINDER] error:", error.message);
  }
});

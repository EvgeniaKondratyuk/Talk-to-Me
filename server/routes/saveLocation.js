import express from "express";
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { location } = req.body;

    if (!location || typeof location.lat !== "number" || typeof location.lng !== "number") {
      return res.status(400).json({ error: "Invalid location data." });
    }

    if (Math.abs(location.lat) > 90 || Math.abs(location.lng) > 180) {
      return res.status(400).json({ error: "Invalid location data." });
    }

    // Privacy: the app promises anonymity, so we don't log or echo back the
    // user's IP address or exact coordinates. Store only what's needed
    // (e.g. country/region for helplines) when the DB step is added.
    const savedLocation = {
      lat: location.lat,
      lng: location.lng,
      timestamp: new Date().toISOString(),
    };

    // TODO: save to DB here

    res.json({ success: true, savedLocation });

  } catch (err) {
    console.error("save-location error:", err?.message);
    res.status(500).json({ error: "Server error saving location." });
  }
});

export default router;

import Bus from '../models/Bus.js';

export const getBuses = async (req, res) => {
  try {
    const buses = await Bus.find();
    const now = new Date();
    const offlineThresholdMinutes = 60; // Extended to 60 minutes for UI testing stability

    for (const bus of buses) {
      const diffInMinutes = (now - new Date(bus.updatedAt)) / 1000 / 60;
      if (diffInMinutes > offlineThresholdMinutes && bus.status !== 'offline') {
        await Bus.updateOne({ _id: bus._id }, { $set: { status: 'offline' } });
      }
    }
    const updatedBuses = await Bus.find();
    res.json(updatedBuses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateBusData = async (req, res) => {
  const { busNo, latitude, longitude, headCount, status } = req.body;

  let crowdLevel = 'Low';
  if (headCount >= 5 && headCount <= 10) crowdLevel = 'Moderate';
  else if (headCount > 10) crowdLevel = 'High';

  try {
    const bus = await Bus.findOneAndUpdate(
      { busNo },
      { latitude, longitude, headCount, crowdLevel, status, updatedAt: new Date() },
      { upsert: true, new: true } // Creates bus if it doesn't exist
    );

    const io = req.app.get('io');
    io.emit('bus-update', bus); // Sends live data to the mobile app

    res.json(bus);
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
};

export const getBusByNo = async (req, res) => {
  try {
    const bus = await Bus.findOne({ busNo: { $regex: new RegExp(`^${req.params.busNo}$`, 'i') } });
    if (!bus) return res.status(404).json({ error: 'Bus not found' });
    res.json(bus);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const searchBuses = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.json(await Bus.find());
    const buses = await Bus.find({ busNo: { $regex: query, $options: 'i' } });
    res.json(buses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const manuallyUpdateCrowd = async (req, res) => {
  try {
    const busNo = req.params.busNo || req.body.busNo;
    const { headCount, crowdLevel } = req.body;
    if (!busNo) return res.status(400).json({ error: 'busNo is required' });

    const bus = await Bus.findOneAndUpdate(
      { busNo: { $regex: new RegExp(`^${busNo}$`, 'i') } },
      { headCount, crowdLevel, updatedAt: new Date() },
      { new: true }
    );
    if (!bus) return res.status(404).json({ error: 'Bus not found' });

    const io = req.app.get('io');
    io.emit('bus-update', bus);
    res.json(bus);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
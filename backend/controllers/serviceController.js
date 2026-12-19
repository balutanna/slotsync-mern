import Service from '../models/Service.js';

export const getServices = async (req, res) => {
  try {
    const { category, keyword } = req.query;
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (keyword) query.title = { $regex: keyword, $options: 'i' };

    const services = await Service.find(query).populate('host', 'name email').sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createService = async (req, res) => {
  try {
    const { title, description, category, durationMinutes, startHour, endHour } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    if (Number(startHour) >= Number(endHour)) {
      return res.status(400).json({ message: 'End hour must be after start hour' });
    }

    const service = await Service.create({
      host: req.user._id,
      title,
      description,
      category,
      durationMinutes: Number(durationMinutes) || 30,
      startHour: Number(startHour) ?? 9,
      endHour: Number(endHour) ?? 17,
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHostServices = async (req, res) => {
  try {
    const services = await Service.find({ host: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

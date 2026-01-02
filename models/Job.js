const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  workMode: String,
  description: String,
  salaryRange: String,
  benefits: [String],
  responsibilities: [String],
  requiredSkills: [String],
  education: String,
  experience: String,
  techSkills: [String],
  softSkills: [String]
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);

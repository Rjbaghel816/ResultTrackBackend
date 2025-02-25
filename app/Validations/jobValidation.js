import Joi from 'joi';

const JobUpdateValidation = (req, res, next) => {
  // Define validation schema
  const schema = Joi.object({
    title: Joi.string().min(3).max(30),
    description: Joi.string().min(3),
    salaryMin: Joi.number().min(0),
    salaryMax: Joi.number().min(0),
    jobType: Joi.string().valid('full-time', 'part-time', 'contract', 'internship'),
    companyId: Joi.number().min(1),
    salaryRange: Joi.string().min(0),
    location: Joi.string().min(3),
    status: Joi.string().valid('open', 'closed'),
    experienceRequired: Joi.number().min(0),
    requiredSkills: Joi.string().min(3)
  });

  // Validate data against schema
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).send({error: true, message: error.details[0].message });
  return next();
};

const JobCreateValidation = (req, res, next) => {
  // Validation schema
  const schema = Joi.object({
    title: Joi.string().min(3).max(30).required(),
    description: Joi.string().min(3).required(),
    salaryRange: Joi.string().min(0).required(),
    location: Joi.string().min(3).required(),
    jobType: Joi.string().valid('full-time', 'part-time', 'contract', 'internship').required(),
    companyId: Joi.number().min(1).required(),
    status: Joi.string().valid('open', 'closed').required(),
    experienceRequired: Joi.number().min(0).required(),
    requiredSkills: Joi.string().min(3).required()
  });
  
  // Validate data
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).send({error: true, message: error.details[0].message });
  return next();
};
export { JobUpdateValidation, JobCreateValidation};

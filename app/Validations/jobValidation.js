import Joi from 'joi';

const JobUpdateValidation = (req, res, next) => {
  // Define validation schema
  const schema = Joi.object({
    jobId: Joi.number().required(),
    title: Joi.string().min(3).max(30),
    description: Joi.string().min(3),
    salaryMin: Joi.number().min(0),
    salaryMax: Joi.number().min(0),
    jobType: Joi.string().valid('Full-Time', 'Part-Time', 'Contract'),
    companyId: Joi.number().min(1)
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
    // salaryMax: Joi.number().min(0).required(),
    jobType: Joi.string().valid('Full-Time', 'Part-Time', 'Contract').required(),
    companyId: Joi.number().min(1).required(),
    recruiterId: Joi.number().min(1).required(), // Yeh field add kiya gaya hai
    status: Joi.string().valid('open', 'closed').required() // Yeh field add kiya gaya hai
  });
  
  // Validate data
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).send({error: true, message: error.details[0].message });
  return next();
};
export { JobUpdateValidation, JobCreateValidation};

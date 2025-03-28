import Joi from 'joi';

// ✅ Add Course Validation
export const addCourseValidation = Joi.object({
  courseName: Joi.string().required(),
  session: Joi.string().required(),
  date: Joi.date().required()
});

// ✅ Update Course Status Validation
export const updateCourseStatusValidation = Joi.object({
  status: Joi.string().valid('Pending', 'Received', 'Not Received').required()
});

// ✅ Add OMR Sending Details Validation (Fixed courseId issue)
export const addOMRSendingDetailsValidation = Joi.object({
  courseName: Joi.string().required(), // courseId removed, replaced with courseName
  omrSendingDate: Joi.date().required()
});

// ✅ Update OMR Sending Details Validation
export const updateOMRSendingDetailsValidation = Joi.object({
  omrSendingDate: Joi.date(), // Optional for update
  status: Joi.string().valid('Pending', 'Sent', 'Not Sent').required()
});

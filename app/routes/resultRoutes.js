import express from "express";
import db from "../models/index.js";
import { 
  getAllResults, 
  getResultById, 
  checkResult, 
  raiseIssue, 
  resolveIssue, 
  markResultsComplete, 
  getResultsByStatus,
  getResultAdminDashboard,
  returnResultWithRemark,
  resubmitResult,
  markCompleted,
  addRemarkToResult,
  deleteResult
} from "../controllers/resultController.js";

const { Result, Remark, ResultRemark, OMRReceivedDetails, CbcsOMRReceivedDetails } = db;
const router = express.Router();

// Helper to find record in any of the 3 main models (copied from resultController logic for consistency)
const findRecordInAnyModel = async (id) => {
  const numericId = Number(id);
  if (isNaN(numericId)) return { record: null, modelType: null };

  let record = await Result.findByPk(numericId);
  if (record) return { record, modelType: 'RESULT' };

  record = await OMRReceivedDetails.findByPk(numericId);
  if (record) return { record, modelType: 'OMR' };

  record = await CbcsOMRReceivedDetails.findByPk(numericId);
  if (record) return { record, modelType: 'CBCS_OMR' };

  return { record: null, modelType: null };
};

// MOVED TO PROCESSING - Mandatory Fix from User
router.post("/:id/start-processing", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🚀 START PROCESSING REQUEST for ID:", id);
    
    // Search in all possible tables since "Done" records might live in OMRReceivedDetails
    const { record, modelType } = await findRecordInAnyModel(id);

    if (!record) {
      console.log("❌ Record NOT FOUND in any table for ID:", id);
      return res.status(404).json({ success: false, message: "Result not found" });
    }

    console.log(`🔍 Found record in ${modelType} table. Updating status...`);

    // Standard system status for "In Process"
    // Note: status field name is consistent across models
    await record.update({
      status: "Result In Process",
      isReturned: false,
      isCompleted: false
    });

    // Handle remark
    const remarkText = req.body.remark || req.body.finalRemark;
    if (remarkText && String(remarkText).trim()) {
      const cleanedRemark = String(remarkText).trim();
      console.log("Result ID:", id);
      console.log("Remark:", cleanedRemark);

      const remarkData = {
        text: cleanedRemark,
        role: 'RESULT_ADMIN'
      };
      
      // Map to correct foreign key based on model
      if (modelType === 'RESULT') remarkData.resultId = id;

      await Remark.create(remarkData);
      
      // Essential: Unify with ResultRemark (our primary history source)
      await ResultRemark.create({
        resultId: Number(id),
        sourceType: modelType,
        section: 'Process',
        remark: cleanedRemark
      });
    }


    console.log(`✅ SUCCESSFULLY moved ${modelType} record to processing:`, id);
    return res.json({ success: true, message: "Moved to processing", record });
  } catch (err) {
    console.error('❌ Start processing error:', err);
    return res.status(500).json({ success: false, message: "Server error", details: err.message });
  }
});

// GET all results -> /api/results
router.get("/", getAllResults);

// GET filtered results -> /api/results/filter
router.get("/filter", getResultsByStatus);

// GET admin dashboard -> /api/results/admin-dashboard
router.get("/admin-dashboard", getResultAdminDashboard);

// CHECK result -> /api/results/check
router.get("/check", checkResult);

// GET single result -> /api/results/:id
router.get("/:id", getResultById);

// DELETE result -> /api/results/:id
router.delete("/:id", deleteResult);

// Other result routes
router.post("/raise-issue", raiseIssue);
router.post("/resolve", resolveIssue);
router.post("/:id/return", returnResultWithRemark);
router.post("/:id/resubmit", resubmitResult);
router.post("/:id/mark-completed", markCompleted);
router.post("/:id/remarks", addRemarkToResult);
router.put("/mark-complete", markResultsComplete);

export default router;

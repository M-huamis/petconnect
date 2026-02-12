const express = require('express');
const router = express.Router();
const { auth, role } = require('../middleware/auth');
const vetPortalController = require('../controllers/vetPortalController');

router.get('/overview', auth, role(['vet', 'admin']), vetPortalController.getDashboardOverview);
router.get('/overview/:vetId', auth, role(['vet', 'admin']), vetPortalController.getDashboardOverview);

// Health records routes - specific routes must come before parameterized routes
router.post('/health-records/note', auth, role(['vet']), vetPortalController.addHealthNote);
router.post('/health-records/vaccination', auth, role(['vet']), vetPortalController.addVaccination);
router.post('/health-records/weight', auth, role(['vet']), vetPortalController.addWeightRecord);
router.delete('/health-records/item', auth, role(['vet']), vetPortalController.deleteHealthRecordItem);
router.delete('/health-records/all', auth, role(['vet']), vetPortalController.deleteAllHealthRecords);
router.delete('/health-records', auth, role(['vet']), vetPortalController.deleteHealthRecord);
router.get('/health-records', auth, role(['vet', 'admin']), vetPortalController.getHealthRecords);
router.get('/health-records/:vetId', auth, role(['vet', 'admin']), vetPortalController.getHealthRecords);

router.post('/prescriptions', auth, role(['vet']), vetPortalController.createPrescription);
router.put('/prescriptions/:prescriptionId', auth, role(['vet', 'admin']), vetPortalController.updatePrescription);

router.get('/chat-sessions', auth, role(['vet', 'admin']), vetPortalController.getChatSessions);
router.get('/chat-sessions/:vetId', auth, role(['vet', 'admin']), vetPortalController.getChatSessions);
router.post('/chat-sessions', auth, role(['vet']), vetPortalController.ensureChatSession);
router.post('/chat-messages', auth, role(['vet', 'buyer', 'seller']), vetPortalController.sendChatMessage);

module.exports = router;


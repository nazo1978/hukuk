import express from 'express';
import { YargitayController } from '../controllers/yargitay.controller';

const router = express.Router();

router.post('/search', YargitayController.search);
router.get('/decision', YargitayController.getDecision);
router.get('/download-pdf', YargitayController.downloadPdf);

export default router;

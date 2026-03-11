import express from 'express';
import { getBuses, updateBusData, getBusByNo, searchBuses, manuallyUpdateCrowd } from '../controllers/busController.js';

const router = express.Router();

router.get('/', getBuses);
router.get('/search', searchBuses);
router.get('/:busNo', getBusByNo);
router.post('/update', updateBusData);
router.put('/:busNo/crowd', manuallyUpdateCrowd);

export default router;

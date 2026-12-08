const router = require('express').Router();
const { rentalYield, roi } = require('../utils/finance');
const wrap = (fn) => (req, res, next) => { try { res.json(fn(req.body)); } catch (e) { next(e); } };
router.post('/yield', wrap(rentalYield));
router.post('/roi', wrap(roi));
module.exports = router;

import { Router } from 'express';

import userRoutes from './front/user.route.js';
import nftRoutes from './front/nft.route.js';

const router = Router();

router.use('/user', userRoutes);
router.use('/nft', nftRoutes);

export default router;
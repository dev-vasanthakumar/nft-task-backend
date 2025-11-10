
import { Router } from 'express';

import {
    getTransactions,
    getNFTList,
    createNFT,
    getNextNftId,
    buyNFT
} from '../../controllers/front/nft.controller.js';

const router = Router();

router.get('/next-id',
    getNextNftId
);

router.get('/',
    getNFTList
);

router.post('/',
    createNFT
);

router.post('/buy',
    buyNFT
);

router.get('/transaction-history/:id',
    getTransactions
);

export default router;
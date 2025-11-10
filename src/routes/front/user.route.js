
import { Router } from 'express';
import { validate } from 'express-validation';

const router = Router();

import { rateLimiterMiddleware } from '../../services/rate-limiter.js';
import {
    mutateWalletStatusSchema,
} from '../../validations/front/user.validation.js';
import {
    connectWallet,
    userProfile,
    getOwnedNFTs,
    listNFTToMarketplace,
    cancelListing,
} from '../../controllers/front/user.controller.js';


router.post('/connect-wallet',
    rateLimiterMiddleware,
    validate(mutateWalletStatusSchema),
    connectWallet
);

router.get('/owned-nfts/:address',
    getOwnedNFTs
);

router.post('/nft/list-for-sale',
    listNFTToMarketplace
);

router.post('/nft/cancel-listing',
    cancelListing
);

router.get('/profile',
    userProfile
);

export default router;
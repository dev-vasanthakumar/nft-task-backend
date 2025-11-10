import { RateLimiterMemory } from 'rate-limiter-flexible';

const rateLimiter = new RateLimiterMemory({
    points: 100, // maximum number of requests allowed  
    duration: 60, // time frame in seconds
});

export function rateLimiterMiddleware(req, res, next) {
    rateLimiter.consume(req.ip)
        .then(() => {
            next();
        })
        .catch(() => {
            return res.status(429).json({
                status: false,
                message: "Too many requests in 1 minutes. Try again later"
            });
        });
}
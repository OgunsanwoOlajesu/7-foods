import {randomUUID} from 'node:crypto';
import type {NextFunction, Request, Response} from 'express';
import { logger } from '../utils/loggers';

export function requestId(req: Request, res: Response, next: NextFunction): void {
    req.id = randomUUID()
    res.setHeader('X-Request-Id', req.id);

    const startedAt = Date.now();
    res.on('finish', ()=> {
        logger.info({
            requestId: req.id,
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            ms:Date.now() - startedAt,
        }, 'request')
    })
    next()
}
import Redis from 'ioredis'
import { env } from '../../config/env'


export const redis = env.REDIS_URL ? new Redis(env.REDIS_URL, { 
    maxRetriesPerRequest: 1, // give up on a command quickly
    commandTimeout: 500, // ...never wait for more than half a second
})
: null;

redis?.on('error', (error) => console.warn('Redis Problem', error.message))
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

import { db } from './drizzle'
import morganMiddleware from './middlewares/morganMiddleware'
import rateLimitingMiddleware from './middlewares/rateLimitingMiddleware'
import ROUTER from './routes'
import { CORS_ALLOWED_ORIGINS } from './routes/constants/corsAllowedOrigins'

const APP = express()

// Drizzle request context middleware
APP.use((req, res, next) => {
  req.db = db
  next()
})

// Security headers
APP.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    },
    xPoweredBy: false,
    xXssProtection: false
  })
)

// CORS configuration with credentials support
APP.use(
  cors({
    origin: CORS_ALLOWED_ORIGINS,
    credentials: true
  })
)

// Cookie parser
APP.use(cookieParser())

// Body parsers
APP.use(express.raw())
APP.use(express.json({ limit: '50mb' }))

// HTTP request logger
APP.use(morganMiddleware)

// Rate limiting
APP.use(rateLimitingMiddleware)

APP.use('/', ROUTER)

export default APP

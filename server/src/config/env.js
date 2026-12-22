import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 8080),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientOrigin: process.env.CLIENT_ORIGIN,
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadSize: Number(
    process.env.MAX_UPLOAD_SIZE || 5242880,
  ),
};

if (!env.mongoUri || !env.jwtSecret) {
  throw new Error('Missing required environment variables');
}
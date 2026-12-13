// import winston from 'winston';
// import 'winston-daily-rotate-file';

// const logger = winston.createLogger({
//   format: winston.format.combine(
//     winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
//     winston.format.colorize({ all: true }),
//     winston.format.printf(
//       ({ level, timestamp, message }) => 
//         `[${level.toUpperCase()}] [${timestamp}] ${message}`
//     )
//   ),
//   transports: [
//     new winston.transports.Console(),
//     new winston.transports.DailyRotateFile({
//       filename: '../../logs/app-%DATE%.log',
//       datePattern: 'YYYY-MM-DD',
//       format: winston.format.combine(
//         winston.format.uncolorize(),
//         winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
//         winston.format.json()
//       ),
//       maxSize: '100m',
//       maxFiles: '60d'
//     })
//   ]
// });

// // stdout 가로채기
// const originalStdoutWrite = process.stdout.write.bind(process.stdout);
// process.stdout.write = (chunk: any, encoding?: any, callback?: any) => {
//   if (typeof chunk === 'string') {
//     logger.info(chunk.trim());
//   }
//   return originalStdoutWrite(chunk, encoding, callback);
// };

// // stderr 가로채기
// const originalStderrWrite = process.stderr.write.bind(process.stderr);
// process.stderr.write = (chunk: any, encoding?: any, callback?: any) => {
//   if (typeof chunk === 'string') {
//     logger.error(chunk.trim());
//   }
//   return originalStderrWrite(chunk, encoding, callback);
// }; 
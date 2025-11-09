"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorLogger = exports.logger = void 0;
const winston_1 = require("winston");
// import path from 'path';
const { combine, timestamp, label, printf } = winston_1.format;
const myFormat = printf(({ message, label, timestamp }) => {
    const date = new Date(timestamp);
    return `
    /////////////////////////////////////////////////////////////////////
    Date :${date.toDateString()},
    Label: ${label},
    Message: ${message}
    ---------------------------------------------------------------------`;
});
// for info logger
const logger = (0, winston_1.createLogger)({
    level: 'info',
    format: combine(label({ label: 'Info Level' }), timestamp(), myFormat),
    transports: [
        new winston_1.transports.Console(),
        // new DailyRotateFile({
        //   filename: path.join(
        //     process.cwd(),
        //     'log/winston/Successes/phu-%DATE%-success.log',
        //   ),
        //   datePattern: 'YYYY-MM-DD-HH',
        //   zippedArchive: true,
        //   maxSize: '20m',
        //   maxFiles: '14d',
        // }),
    ],
});
exports.logger = logger;
// for error logger
const errorLogger = (0, winston_1.createLogger)({
    level: 'error',
    format: combine(label({ label: 'Error Level!' }), timestamp(), myFormat),
    transports: [
        new winston_1.transports.Console(),
        // new DailyRotateFile({
        //   filename: path.join(
        //     process.cwd(),
        //     'log/winston/Errors/phu-%DATE%-error.log',
        //   ),
        //   datePattern: 'YYYY-MM-DD-HH',
        //   zippedArchive: true,
        //   maxSize: '20m',
        //   maxFiles: '14d',
        // }),
    ],
});
exports.errorLogger = errorLogger;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const handleValidationError_1 = __importDefault(require("../../errors/handleValidationError"));
const ApiError_1 = __importDefault(require("../../errors/ApiError"));
const zod_1 = require("zod");
const handleZodError_1 = __importDefault(require("../../errors/handleZodError"));
const handleCastError_1 = __importDefault(require("../../errors/handleCastError"));
const config_1 = __importDefault(require("../../config"));
const logger_1 = require("../../shared/logger");
const globalErrorHandler = (err, req, res, next) => {
    if (config_1.default.NODE_ENV === 'development') {
        console.log('🥂 GlobalErrorHandler: ', err);
    }
    else {
        logger_1.errorLogger.error('🥂 GlobalErrorHandler: ', err);
    }
    let status_code = 500;
    let message = 'Something went wrong';
    let error_messages = [];
    //! to handle mongoose validation errors
    if ((err === null || err === void 0 ? void 0 : err.name) === 'ValidationError') {
        const simplifiedError = (0, handleValidationError_1.default)(err);
        status_code = simplifiedError.status_code;
        message = simplifiedError.message;
        error_messages = simplifiedError.error_messages;
    }
    //! to handle normal Errors
    else if (err instanceof Error) {
        message = err === null || err === void 0 ? void 0 : err.message;
        error_messages = (err === null || err === void 0 ? void 0 : err.message)
            ? [
                {
                    path: '',
                    message: err === null || err === void 0 ? void 0 : err.message,
                },
            ]
            : [];
    }
    //! to handle Api errors
    else if (err instanceof ApiError_1.default) {
        status_code = err === null || err === void 0 ? void 0 : err.status_code;
        message = err === null || err === void 0 ? void 0 : err.message;
        error_messages = (err === null || err === void 0 ? void 0 : err.message)
            ? [
                {
                    path: '',
                    message: err === null || err === void 0 ? void 0 : err.message,
                },
            ]
            : [];
    }
    //! to handle Zod validation errors
    else if (err instanceof zod_1.ZodError) {
        const simplifiedError = (0, handleZodError_1.default)(err);
        status_code = simplifiedError.status_code;
        message = simplifiedError.message;
        error_messages = simplifiedError.error_messages;
    }
    //! to handle cast errors
    else if ((err === null || err === void 0 ? void 0 : err.name) === 'CastError') {
        const simplifiedError = (0, handleCastError_1.default)(err);
        status_code = simplifiedError.status_code;
        message = simplifiedError.message;
        error_messages = simplifiedError.error_messages;
    }
    res.status(status_code).json({
        success: false,
        message,
        error_messages,
        stack: config_1.default.NODE_ENV != 'production' ? err === null || err === void 0 ? void 0 : err.stack : undefined,
    });
};
exports.default = globalErrorHandler;

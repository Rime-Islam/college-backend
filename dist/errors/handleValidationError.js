"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const handleValidationError = (error) => {
    const errors = Object.values(error.errors).map((el) => {
        return {
            path: el === null || el === void 0 ? void 0 : el.path,
            message: el === null || el === void 0 ? void 0 : el.message,
        };
    });
    const status_code = 400;
    return {
        status_code,
        message: 'Validation Error',
        error_messages: errors,
    };
};
exports.default = handleValidationError;

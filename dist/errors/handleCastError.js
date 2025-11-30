"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const handleCastError = (error) => {
    const errors = [
        {
            path: error.path,
            message: 'Invalid Id',
        },
    ];
    const status_code = 400;
    return {
        status_code,
        message: 'Cast Error',
        error_messages: errors,
    };
};
exports.default = handleCastError;

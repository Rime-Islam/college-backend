"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const route_1 = __importDefault(require("./route"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app = (0, express_1.default)();
const corsOptions = {
    origin: [
        'https://youngcast.classicecommerce.com',
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:3001',
    ],
    credentials: true,
};
app.use((0, cors_1.default)(corsOptions));
app.use((0, cookie_parser_1.default)());
//parser
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/api/v1/', route_1.default);
app.get('/', (req, res) => {
    res.send('Working  successfully');
});
// global error handler
// app.use(globalErrorHandler);
// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
app.use((err, req, res, next) => {
    const statusCode = err.status_code || 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json(Object.assign({ success: false, message }, (process.env.NODE_ENV !== 'production' && { stack: err.stack })));
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Optionally shut down the server gracefully
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    // Optionally shut down the server gracefully
});
exports.default = app;

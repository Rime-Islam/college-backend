"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOrderId = generateOrderId;
function generateOrderId() {
    const now = new Date();
    const day = now.getDate(); // 9
    const month = now.getMonth() + 1; // 11
    const year = now.getFullYear() % 100; // 25
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
        rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${day}-${month}-${year}-${rand}`;
}

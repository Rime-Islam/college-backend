"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stock = void 0;
const mongoose_1 = require("mongoose");
const StockSchema = new mongoose_1.Schema({
    // supplier_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "supplier",
    //   required: true,
    // },
    product_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "product",
        required: true,
    },
    product_manufacture_cost: {
        type: Number,
        required: true,
    },
    selling_price: {
        type: Number,
        required: true,
    },
    // total_amount: {
    //   type: Number,
    //   required: true,
    // },
    // due_amount: {
    //   type: Number,
    //   default: 0,
    // },
    // paid_amount: {
    //   type: Number,
    //   default: 0,
    // },
    expiry_date: {
        type: Date,
    },
    quantity: {
        type: Number,
        default: 0,
    },
    stock_manage_status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
    created_by: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        //   required: true,
    },
    updated_by: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        default: null,
    },
}, {
    timestamps: true,
});
exports.Stock = (0, mongoose_1.model)("stock", StockSchema);

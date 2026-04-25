const userModel = require("../models/user.model")
const accountModel = require("../models/account.model")
const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const mongoose = require("mongoose")

/**
 * GET /api/admin/users
 * Get all users (system user excluded)
 */
async function getAllUsers(req, res) {
    const users = await userModel.find({ systemUser: { $ne: true } })
        .select("-password")
        .sort({ createdAt: -1 })

    return res.status(200).json({ users })
}

/**
 * GET /api/admin/accounts
 * Get all accounts with user info and balance
 */
async function getAllAccounts(req, res) {
    const accounts = await accountModel.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })

    // Attach balance to each account
    const accountsWithBalance = await Promise.all(
        accounts.map(async (acc) => {
            const balance = await acc.getBalance()
            return {
                ...acc.toObject(),
                balance
            }
        })
    )

    return res.status(200).json({ accounts: accountsWithBalance })
}

/**
 * PATCH /api/admin/accounts/:accountId/status
 * Change account status: ACTIVE | FROZEN | CLOSED
 */
async function updateAccountStatus(req, res) {
    const { accountId } = req.params
    const { status } = req.body

    const validStatuses = ["ACTIVE", "FROZEN", "CLOSED"]
    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            message: `Status must be one of: ${validStatuses.join(", ")}`
        })
    }

    const account = await accountModel.findByIdAndUpdate(
        accountId,
        { status },
        { new: true }
    ).populate("user", "name email")

    if (!account) {
        return res.status(404).json({ message: "Account not found" })
    }

    return res.status(200).json({
        message: `Account status updated to ${status}`,
        account
    })
}

/**
 * GET /api/admin/transactions
 * Get all transactions (latest 100)
 */
async function getAllTransactions(req, res) {
    const transactions = await transactionModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .populate("fromAccount", "currency user")
        .populate("toAccount", "currency user")

    return res.status(200).json({ transactions })
}

/**
 * POST /api/admin/funds
 * Admin adds initial funds to any account
 * Uses the system/initial-funds flow
 */
// async function addFunds(req, res) {
//     const { toAccount, amount, idempotencyKey } = req.body

//     if (!toAccount || !amount || !idempotencyKey) {
//         return res.status(400).json({
//             message: "toAccount, amount and idempotencyKey are required"
//         })
//     }

//     if (amount <= 0) {
//         return res.status(400).json({ message: "Amount must be greater than 0" })
//     }

//     const toUserAccount = await accountModel.findById(toAccount)
//     if (!toUserAccount) {
//         return res.status(404).json({ message: "Account not found" })
//     }

//     if (toUserAccount.status !== "ACTIVE") {
//         return res.status(400).json({ message: "Target account must be ACTIVE" })
//     }

//     // Check idempotency
//     const existing = await transactionModel.findOne({ idempotencyKey })
//     if (existing) {
//         return res.status(200).json({
//             message: "Transaction already processed",
//             transaction: existing
//         })
//     }

//     // Get system user's account
//     const systemAccount = await accountModel.findOne({ user: req.user._id })
//     if (!systemAccount) {
//         return res.status(500).json({ message: "System account not found" })
//     }

//     const session = await mongoose.startSession()
//     session.startTransaction()

//     try {
//         const transaction = new transactionModel({
//             fromAccount: systemAccount._id,
//             toAccount,
//             amount,
//             idempotencyKey,
//             status: "PENDING"
//         })

//         await ledgerModel.create([{
//             account: systemAccount._id,
//             amount,
//             transaction: transaction._id,
//             type: "DEBIT"
//         }], { session })

//         await ledgerModel.create([{
//             account: toAccount,
//             amount,
//             transaction: transaction._id,
//             type: "CREDIT"
//         }], { session })

//         transaction.status = "COMPLETED"
//         await transaction.save({ session })

//         await session.commitTransaction()
//         session.endSession()

//         return res.status(201).json({
//             message: `₹${amount} added successfully to account`,
//             transaction
//         })
//     } 
//     // catch (error) {
//     //     await session.abortTransaction()
//     //     session.endSession()
//     //     return res.status(500).json({ message: "Failed to add funds, please retry" })
//     // }
//     catch (error) {
//     console.log("ADD FUNDS ERROR:", error); // 👈 ADD THIS

//     await session.abortTransaction()
//     session.endSession()
//     return res.status(500).json({ 
//         message: error.message || "Failed to add funds"
//     })
// }
// }

async function addFunds(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body;

    // Input validation
    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount, amount and idempotencyKey are required",
        });
    }

    if (amount <= 0) {
        return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    try {
        // Check target account
        const toUserAccount = await accountModel.findById(toAccount);
        if (!toUserAccount) {
            return res.status(404).json({ message: "Account not found" });
        }
        if (toUserAccount.status !== "ACTIVE") {
            return res.status(400).json({ message: "Target account must be ACTIVE" });
        }

        // Idempotency
        const existing = await transactionModel.findOne({ idempotencyKey });
        if (existing) {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: existing,
            });
        }

        // Check req.user
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized: system user not found" });
        }

        const systemAccount = await accountModel.findOne({ user: req.user._id });
        if (!systemAccount) {
            return res.status(500).json({ message: "System account not found" });
        }

        // Try MongoDB session (safe for single-node too)
        let session;
        try {
            session = await mongoose.startSession();
            session.startTransaction();
        } catch (err) {
            console.warn("MongoDB transactions not available, continuing without session.");
        }

        const transaction = new transactionModel({
            fromAccount: systemAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING",
        });

        if (session) {
            await ledgerModel.create(
                [
                    { account: systemAccount._id, amount, transaction: transaction._id, type: "DEBIT" },
                    { account: toAccount, amount, transaction: transaction._id, type: "CREDIT" },
                ],
                { session }
            );
            transaction.status = "COMPLETED";
            await transaction.save({ session });
            await session.commitTransaction();
            session.endSession();
        } else {
            // fallback without session
            await ledgerModel.create({ account: systemAccount._id, amount, transaction: transaction._id, type: "DEBIT" });
            await ledgerModel.create({ account: toAccount, amount, transaction: transaction._id, type: "CREDIT" });
            transaction.status = "COMPLETED";
            await transaction.save();
        }

        return res.status(201).json({
            message: `₹${amount} added successfully to account`,
            transaction,
        });
    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error("ADD FUNDS ERROR:", error);
        return res.status(500).json({
            message: error.message || "Failed to add funds",
        });
    }
}

module.exports = {
    getAllUsers,
    getAllAccounts,
    updateAccountStatus,
    getAllTransactions,
    addFunds
}

const { Router } = require("express")
const authMiddleware = require("../middleware/auth.middleware")
const adminController = require("../controllers/admin.controller")

const adminRoutes = Router()

// All admin routes protected by systemUser middleware

/**
 * GET /api/admin/users
 * Get all registered users
 */
adminRoutes.get("/users", authMiddleware.authSystemUserMiddleware, adminController.getAllUsers)

/**
 * GET /api/admin/accounts
 * Get all accounts with balances
 */
adminRoutes.get("/accounts", authMiddleware.authSystemUserMiddleware, adminController.getAllAccounts)

/**
 * PATCH /api/admin/accounts/:accountId/status
 * Update account status (ACTIVE / FROZEN / CLOSED)
 */
adminRoutes.patch("/accounts/:accountId/status", authMiddleware.authSystemUserMiddleware, adminController.updateAccountStatus)

/**
 * GET /api/admin/transactions
 * Get all transactions
 */
adminRoutes.get("/transactions", authMiddleware.authSystemUserMiddleware, adminController.getAllTransactions)

/**
 * POST /api/admin/funds
 * Add funds to any account
 */
adminRoutes.post("/funds", authMiddleware.authSystemUserMiddleware, adminController.addFunds)

module.exports = adminRoutes

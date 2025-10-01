const { User, Transaction } = require('../models');
const { generateReferralCode } = require('../utils/helpers');
const logger = require('../utils/logger');

class UserController {
  // Find or create user
  static async findOrCreateUser(userData) {
    try {
      const [user, created] = await User.findOrCreate({
        where: { telegram_id: userData.telegram_id },
        defaults: {
          ...userData,
          referral_code: generateReferralCode(userData.telegram_id),
          last_activity: new Date()
        }
      });

      if (!created) {
        // Update existing user info
        await user.update({
          username: userData.username,
          first_name: userData.first_name,
          last_name: userData.last_name,
          last_activity: new Date()
        });
      } else {
        logger.logUserAction(user.id, 'registration', userData);
      }

      return [user, created];
    } catch (error) {
      logger.error('Error in findOrCreateUser:', error);
      throw error;
    }
  }

  // Get user by ID
  static async getUserById(userId) {
    try {
      return await User.findByPk(userId);
    } catch (error) {
      logger.error('Error in getUserById:', error);
      throw error;
    }
  }

  // Update user
  static async updateUser(userId, updateData) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      await user.update(updateData);
      return user;
    } catch (error) {
      logger.error('Error in updateUser:', error);
      throw error;
    }
  }

  // Update user balance
  static async updateUserBalance(userId, amount) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      const newBalance = parseFloat(user.balance) + parseFloat(amount);
      await user.update({ balance: newBalance });
      
      return user;
    } catch (error) {
      logger.error('Error in updateUserBalance:', error);
      throw error;
    }
  }
  static async getUserByTelegramId(telegramId) {
    try {
      return await User.findOne({
        where: { telegram_id: telegramId },
        include: [
          {
            model: User,
            as: 'referrals',
            attributes: ['id', 'first_name', 'created_at']
          }
        ]
      });
    } catch (error) {
      logger.error('Error in getUserByTelegramId:', error);
      throw error;
    }
  }

  // Update user balance
  static async updateBalance(userId, amount, type = 'adjustment') {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const newBalance = parseFloat(user.balance) + parseFloat(amount);
      
      if (newBalance < 0) {
        throw new Error('Insufficient balance');
      }

      await user.update({ balance: newBalance });

      // Create transaction record
      await Transaction.create({
        user_id: userId,
        type: type,
        amount: Math.abs(amount),
        currency: 'USD',
        status: 'completed',
        description: `Balance ${amount > 0 ? 'increase' : 'decrease'}: ${type}`,
        processed_at: new Date()
      });

      logger.logTransaction(userId, type, amount);
      return user;
    } catch (error) {
      logger.error('Error in updateBalance:', error);
      throw error;
    }
  }

  // Get user statistics
  static async getUserStats(userId) {
    try {
      const user = await User.findByPk(userId, {
        include: [
          {
            model: User,
            as: 'referrals',
            attributes: ['id', 'first_name', 'created_at', 'total_spent']
          }
        ]
      });

      if (!user) {
        throw new Error('User not found');
      }

      const referralEarnings = user.referrals.reduce((total, referral) => {
        return total + (parseFloat(referral.total_spent) * parseFloat(process.env.REFERRAL_BONUS || 0.05));
      }, 0);

      return {
        balance: parseFloat(user.balance),
        totalSpent: parseFloat(user.total_spent),
        totalEarned: parseFloat(user.total_earned),
        referralCount: user.referrals.length,
        referralEarnings: referralEarnings,
        memberSince: user.created_at
      };
    } catch (error) {
      logger.error('Error in getUserStats:', error);
      throw error;
    }
  }

  // Handle referral bonus
  static async processReferralBonus(referrerId, amount) {
    try {
      const referrer = await User.findByPk(referrerId);
      if (!referrer) return;

      const bonusAmount = parseFloat(amount) * parseFloat(process.env.REFERRAL_BONUS || 0.05);
      
      await this.updateBalance(referrerId, bonusAmount, 'referral_bonus');
      
      await referrer.update({
        total_earned: parseFloat(referrer.total_earned) + bonusAmount
      });

      logger.logTransaction(referrerId, 'referral_bonus', bonusAmount);
    } catch (error) {
      logger.error('Error in processReferralBonus:', error);
    }
  }

  // Set user as admin
  static async setAdmin(userId, isAdmin = true) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await user.update({ is_admin: isAdmin });
      logger.logAdminAction(userId, isAdmin ? 'admin_granted' : 'admin_revoked');
      
      return user;
    } catch (error) {
      logger.error('Error in setAdmin:', error);
      throw error;
    }
  }

  // Ban/unban user
  static async setBanned(userId, isBanned = true) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await user.update({ is_banned: isBanned });
      logger.logAdminAction(userId, isBanned ? 'user_banned' : 'user_unbanned');
      
      return user;
    } catch (error) {
      logger.error('Error in setBanned:', error);
      throw error;
    }
  }

  // Get user by referral code
  static async getUserByReferralCode(referralCode) {
    try {
      return await User.findOne({
        where: { referral_code: referralCode }
      });
    } catch (error) {
      logger.error('Error in getUserByReferralCode:', error);
      throw error;
    }
  }

  // Set referrer for user
  static async setReferrer(userId, referrerId) {
    try {
      const user = await User.findByPk(userId);
      if (!user || user.referred_by) {
        return false; // User not found or already has referrer
      }

      await user.update({ referred_by: referrerId });
      logger.logUserAction(userId, 'referrer_set', { referrer_id: referrerId });
      
      return true;
    } catch (error) {
      logger.error('Error in setReferrer:', error);
      throw error;
    }
  }

  // Get user transaction history
  static async getTransactionHistory(userId, limit = 10, offset = 0) {
    try {
      return await Transaction.findAndCountAll({
        where: { user_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']]
      });
    } catch (error) {
      logger.error('Error in getTransactionHistory:', error);
      throw error;
    }
  }

  // Update user language
  static async updateLanguage(userId, language) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await user.update({ language });
      logger.logUserAction(userId, 'language_changed', { language });
      
      return user;
    } catch (error) {
      logger.error('Error in updateLanguage:', error);
      throw error;
    }
  }

  // Get all users (admin only)
  static async getAllUsers(limit = 50, offset = 0) {
    try {
      return await User.findAndCountAll({
        limit,
        offset,
        order: [['created_at', 'DESC']],
        attributes: {
          exclude: ['created_at', 'updated_at']
        }
      });
    } catch (error) {
      logger.error('Error in getAllUsers:', error);
      throw error;
    }
  }
}

module.exports = UserController;
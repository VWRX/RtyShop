const UserController = require('../controllers/UserController');
const { formatPrice, formatDate } = require('../utils/helpers');
const Keyboards = require('../keyboards/keyboards');
const logger = require('../utils/logger');

class ReferralService {
  // Handle referrals menu
  static async handleReferralsMenu(ctx) {
    try {
      const user = ctx.session.user;
      const stats = await UserController.getUserStats(user.id);

      // Generate referral link
      const botUsername = process.env.BOT_USERNAME || '@YourShopBot';
      const referralLink = `https://t.me/${botUsername.replace('@', '')}?start=${user.referral_code}`;

      const referralMessage = `
👥 Referral Program

🎁 Earn ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}% commission on every referral purchase!

📊 Your Statistics:
• 👥 Total Referrals: ${stats.referralCount}
• 💰 Referral Earnings: ${formatPrice(stats.referralEarnings)}
• 🔗 Your Referral Code: \`${user.referral_code}\`

📱 Your Referral Link:
\`${referralLink}\`

📋 How it works:
1. Share your referral link with friends
2. They register using your link
3. You earn ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}% of their purchases
4. Earnings are added to your balance instantly

💡 Tips for more referrals:
• Share in social media groups
• Tell friends about our quality services
• Post in relevant communities
      `;

      const keyboard = [
        [{ text: '📱 Share Referral Link', switch_inline_query: `Join the best digital services shop! ${referralLink}` }],
        [{ text: '👥 View My Referrals', callback_data: 'view_referrals' }],
        [{ text: '🔙 Main Menu', callback_data: 'main_menu' }]
      ];

      if (ctx.callbackQuery) {
        await ctx.editMessageText(referralMessage, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: keyboard }
        });
      } else {
        await ctx.reply(referralMessage, {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: keyboard }
        });
      }
    } catch (error) {
      logger.error('Error in handleReferralsMenu:', error);
      await ctx.reply('❌ Failed to load referral information.');
    }
  }

  // Handle view referrals
  static async handleViewReferrals(ctx, page = 1) {
    try {
      const user = ctx.session.user;
      const limit = 10;
      const offset = (page - 1) * limit;

      // Get user with referrals
      const userWithReferrals = await UserController.getUserByTelegramId(user.telegram_id);
      
      if (!userWithReferrals || !userWithReferrals.referrals) {
        await ctx.editMessageText(
          '👥 Your Referrals\n\nYou haven\'t referred anyone yet.\nStart sharing your referral link to earn commissions!',
          Keyboards.backButton('referrals')
        );
        return;
      }

      const referrals = userWithReferrals.referrals.slice(offset, offset + limit);
      const totalReferrals = userWithReferrals.referrals.length;

      let message = '👥 Your Referrals\n\n';

      if (referrals.length === 0) {
        message += 'No referrals found for this page.';
      } else {
        referrals.forEach((referral, index) => {
          const joinDate = formatDate(referral.created_at, 'MMM DD, YYYY');
          const earnings = parseFloat(referral.total_spent) * parseFloat(process.env.REFERRAL_BONUS || 0.05);
          
          message += `👤 ${referral.first_name || 'Unknown'}\n`;
          message += `📅 Joined: ${joinDate}\n`;
          message += `💰 Total Spent: ${formatPrice(referral.total_spent)}\n`;
          message += `🎁 Your Earnings: ${formatPrice(earnings)}\n\n`;
        });
      }

      // Pagination info
      const totalPages = Math.ceil(totalReferrals / limit);
      if (totalPages > 1) {
        message += `📄 Page ${page} of ${totalPages} (${totalReferrals} total referrals)`;
      } else {
        message += `👥 Total: ${totalReferrals} referrals`;
      }

      const keyboard = [];
      
      if (page > 1) {
        keyboard.push([
          { text: '⬅️ Previous', callback_data: `referrals_page_${page - 1}` }
        ]);
      }
      
      if (page < totalPages) {
        keyboard.push([
          { text: '➡️ Next', callback_data: `referrals_page_${page + 1}` }
        ]);
      }
      
      keyboard.push([
        { text: '🔙 Back to Referrals', callback_data: 'referrals' }
      ]);

      await ctx.editMessageText(message, {
        reply_markup: { inline_keyboard: keyboard }
      });
    } catch (error) {
      logger.error('Error in handleViewReferrals:', error);
      await ctx.reply('❌ Failed to load referrals list.');
    }
  }

  // Process referral registration
  static async processReferralRegistration(ctx, referralCode) {
    try {
      if (!referralCode || referralCode.length !== 8) {
        return false; // Invalid referral code format
      }

      const user = ctx.session.user;
      
      // Check if user already has a referrer
      if (user.referred_by) {
        return false; // User already has a referrer
      }

      // Find referrer by referral code
      const referrer = await UserController.getUserByReferralCode(referralCode);
      
      if (!referrer) {
        return false; // Referral code not found
      }

      if (referrer.telegram_id === user.telegram_id) {
        return false; // Cannot refer yourself
      }

      // Set referrer for user
      const success = await UserController.setReferrer(user.id, referrer.id);
      
      if (success) {
        // Update session user
        ctx.session.user.referred_by = referrer.id;

        // Send notification to new user
        await ctx.reply(
          `🎉 Welcome! You've been referred by ${referrer.first_name || 'someone'}.\n\n` +
          `🎁 They will earn ${(parseFloat(process.env.REFERRAL_BONUS || 0.05) * 100)}% commission from your purchases.\n` +
          `💰 Start shopping to help them earn rewards!`
        );

        // Log the referral
        logger.logUserAction(user.id, 'referral_registered', {
          referrer_id: referrer.id,
          referrer_name: referrer.first_name
        });

        return true;
      }

      return false;
    } catch (error) {
      logger.error('Error in processReferralRegistration:', error);
      return false;
    }
  }

  // Calculate referral earnings for a purchase
  static calculateReferralEarnings(amount) {
    const bonusRate = parseFloat(process.env.REFERRAL_BONUS || 0.05);
    return parseFloat(amount) * bonusRate;
  }

  // Get referral statistics for admin
  static async getReferralStats() {
    try {
      const { User } = require('../models');
      
      const stats = await User.findAll({
        attributes: [
          [User.sequelize.fn('COUNT', User.sequelize.col('referrals.id')), 'referral_count'],
          [User.sequelize.fn('SUM', User.sequelize.col('referrals.total_spent')), 'referral_revenue'],
          'id', 'first_name', 'username', 'referral_code'
        ],
        include: [
          {
            model: User,
            as: 'referrals',
            attributes: []
          }
        ],
        group: ['User.id'],
        having: User.sequelize.where(
          User.sequelize.fn('COUNT', User.sequelize.col('referrals.id')),
          '>',
          0
        ),
        order: [[User.sequelize.fn('COUNT', User.sequelize.col('referrals.id')), 'DESC']],
        limit: 20
      });

      return stats.map(user => ({
        id: user.id,
        name: user.first_name || user.username || 'Unknown',
        referral_code: user.referral_code,
        referral_count: parseInt(user.dataValues.referral_count),
        referral_revenue: parseFloat(user.dataValues.referral_revenue) || 0,
        earnings: (parseFloat(user.dataValues.referral_revenue) || 0) * parseFloat(process.env.REFERRAL_BONUS || 0.05)
      }));
    } catch (error) {
      logger.error('Error in getReferralStats:', error);
      return [];
    }
  }

  // Handle referral bonus payout
  static async processReferralBonus(referrerId, purchaseAmount) {
    try {
      const bonusAmount = this.calculateReferralEarnings(purchaseAmount);
      
      if (bonusAmount <= 0) {
        return false;
      }

      // Add bonus to referrer's balance
      await UserController.updateBalance(referrerId, bonusAmount, 'referral_bonus');

      // Update referrer's total earned
      const referrer = await require('../models').User.findByPk(referrerId);
      if (referrer) {
        await referrer.update({
          total_earned: parseFloat(referrer.total_earned) + bonusAmount
        });
      }

      logger.logTransaction(referrerId, 'referral_bonus', bonusAmount, {
        purchase_amount: purchaseAmount,
        bonus_rate: process.env.REFERRAL_BONUS
      });

      return true;
    } catch (error) {
      logger.error('Error in processReferralBonus:', error);
      return false;
    }
  }

  // Generate referral report
  static async generateReferralReport(userId) {
    try {
      const user = await UserController.getUserByTelegramId(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const stats = await UserController.getUserStats(user.id);
      const referralStats = await this.getReferralStats();
      
      // Find user's rank in referral leaderboard
      const userRank = referralStats.findIndex(stat => stat.id === user.id) + 1;

      return {
        user: {
          name: user.first_name || user.username || 'Unknown',
          referral_code: user.referral_code,
          total_referrals: stats.referralCount,
          total_earnings: stats.referralEarnings,
          rank: userRank > 0 ? userRank : 'Not ranked'
        },
        global_stats: {
          top_referrers: referralStats.slice(0, 10),
          total_referral_program_revenue: referralStats.reduce((sum, stat) => sum + stat.referral_revenue, 0)
        }
      };
    } catch (error) {
      logger.error('Error in generateReferralReport:', error);
      throw error;
    }
  }
}

module.exports = ReferralService;
import Star from './stars.js';
import Platform from './Platform.js';
import StarPlatform from './starPlatforms.js';
import Review from './reviews.js';
import User from './User.js';
import Booking from './orders.js';

// Platform ↔ StarPlatform
Platform.hasMany(StarPlatform, { foreignKey: 'platformId' });
StarPlatform.belongsTo(Platform, { foreignKey: 'platformId' });

// Star ↔ StarPlatform
Star.hasMany(StarPlatform, { foreignKey: 'userId', sourceKey: 'userId' });
StarPlatform.belongsTo(Star, { foreignKey: 'userId', targetKey: 'userId' });

// Star ↔ Review
Star.hasMany(Review, { foreignKey: 'starId', sourceKey: 'userId' });
Review.belongsTo(Star, { foreignKey: 'starId', targetKey: 'userId' });

// User ↔ Review
User.hasMany(Review, { foreignKey: 'uId', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'uId', as: 'user' });

// Star ↔ Booking
Star.hasMany(Booking, { foreignKey: 'starId', sourceKey: 'userId' });
Booking.belongsTo(Star, { foreignKey: 'starId', targetKey: 'userId' });

// User ↔ Booking
User.hasMany(Booking, { foreignKey: 'uid', sourceKey: 'id' });
Booking.belongsTo(User, { foreignKey: 'uid', targetKey: 'id' });

export {
  Star,
  Platform,
  StarPlatform,
  Review,
  User,
  Booking
};

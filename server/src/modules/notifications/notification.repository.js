import Notification from "./notification.model.js";
import User from "../users/user.model.js";

import buildPagination from "../../common/utils/pagination.js";

class NotificationRepository {

    /*
    =====================================
    Create One Notification
    =====================================
    */

    async create(notificationData) {

        return await Notification.create(notificationData);

    }

    /*
    =====================================
    Create The Same Notification For
    Every User Holding One Of The
    Given Roles
    =====================================
    */

    async createForRoles(roles, notificationData, excludeUserId = null) {

        const users =

            await User.find({

                role: { $in: roles },
                isActive: true,
                ...(excludeUserId ? { _id: { $ne: excludeUserId } } : {})

            })

                .select("_id");

        if (users.length === 0) {

            return [];

        }

        const documents =

            users.map((user) => ({

                ...notificationData,
                recipient: user._id

            }));

        return await Notification.insertMany(documents);

    }

    /*
    =====================================
    Find A User's Notifications
    (Paginated, Newest First)
    =====================================
    */

    async findAllForUser(userId, filters, page, limit) {

        const skip = (page - 1) * limit;

        const query = { recipient: userId };

        if (filters.isRead !== undefined) {

            query.isRead = filters.isRead;

        }

        if (filters.type) {

            query.type = filters.type;

        }

        const notifications =

            await Notification.find(query)

                .sort({ createdAt: -1 })

                .skip(skip)

                .limit(limit);

        const total = await Notification.countDocuments(query);

        return {

            notifications,

            pagination: buildPagination(

                total,
                page,
                limit

            )

        };

    }

    /*
    =====================================
    Count Unread Notifications
    =====================================
    */

    async countUnread(userId) {

        return await Notification.countDocuments({

            recipient: userId,
            isRead: false

        });

    }

    /*
    =====================================
    Mark One Notification As Read
    (Scoped To The Owning User)
    =====================================
    */

    async markAsRead(notificationId, userId) {

        return await Notification.findOneAndUpdate(

            {

                _id: notificationId,
                recipient: userId

            },

            { isRead: true },

            { new: true }

        );

    }

    /*
    =====================================
    Mark All Of A User's Notifications
    As Read
    =====================================
    */

    async markAllAsRead(userId) {

        return await Notification.updateMany(

            {

                recipient: userId,
                isRead: false

            },

            { isRead: true }

        );

    }

}

export default new NotificationRepository();

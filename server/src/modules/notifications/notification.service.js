import notificationRepository from "./notification.repository.js";
import { emitToUser } from "../../config/socket.js";

class NotificationService {

    /*
    =====================================
    Notify A Single User
    =====================================
    */

    async notify(

        recipientId,

        {

            type,
            title,
            message,
            relatedEntityType = null,
            relatedEntityId = null

        }

    ) {

        const notification =

            await notificationRepository.create({

                recipient: recipientId,
                type,
                title,
                message,
                relatedEntityType,
                relatedEntityId

            });

        emitToUser(

            recipientId,
            "notification",
            notification

        );

        return notification;

    }

    /*
    =====================================
    Notify Every User Holding
    Any Of The Given Roles

    (Used For Alerts That Concern A
    Team Rather Than One Owner —
    e.g. Low Stock)
    =====================================
    */

    async notifyRoles(

        roles,

        {

            type,
            title,
            message,
            relatedEntityType = null,
            relatedEntityId = null

        },

        excludeUserId = null

    ) {

        const notifications =

            await notificationRepository.createForRoles(

                roles,

                {

                    type,
                    title,
                    message,
                    relatedEntityType,
                    relatedEntityId

                },

                excludeUserId

            );

        notifications.forEach((notification) => {

            emitToUser(

                notification.recipient,
                "notification",
                notification

            );

        });

        return notifications;

    }

    /*
    =====================================
    Get My Notifications
    =====================================
    */

    async getMyNotifications(userId, query) {

        const page = Number(query.page) || 1;

        const limit = Number(query.limit) || 20;

        const filters = {};

        if (query.isRead !== undefined) {

            filters.isRead = query.isRead === "true";

        }

        if (query.type) {

            filters.type = query.type;

        }

        return await notificationRepository.findAllForUser(

            userId,
            filters,
            page,
            limit

        );

    }

    /*
    =====================================
    Unread Count
    =====================================
    */

    async getUnreadCount(userId) {

        const count =
            await notificationRepository.countUnread(userId);

        return { unreadCount: count };

    }

    /*
    =====================================
    Mark As Read
    =====================================
    */

    async markAsRead(notificationId, userId) {

        return await notificationRepository.markAsRead(

            notificationId,
            userId

        );

    }

    /*
    =====================================
    Mark All As Read
    =====================================
    */

    async markAllAsRead(userId) {

        return await notificationRepository.markAllAsRead(

            userId

        );

    }

}

export default new NotificationService();

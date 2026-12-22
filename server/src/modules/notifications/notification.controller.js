import asyncHandler from "../../common/utils/asyncHandler.js";
import ApiResponse from "../../common/responses/ApiResponse.js";
import { HTTP_STATUS } from "../../common/constants/index.js";

import notificationService from "./notification.service.js";

/*
=========================================
Get My Notifications
=========================================
*/

export const getMyNotifications = asyncHandler(async (req, res) => {

    const result =

        await notificationService.getMyNotifications(

            req.user._id,

            req.query

        );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Notifications fetched successfully.",
            result

        )

    );

});

/*
=========================================
Get Unread Count
=========================================
*/

export const getUnreadCount = asyncHandler(async (req, res) => {

    const result =

        await notificationService.getUnreadCount(

            req.user._id

        );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Unread count fetched successfully.",
            result

        )

    );

});

/*
=========================================
Mark One Notification As Read
=========================================
*/

export const markAsRead = asyncHandler(async (req, res) => {

    const notification =

        await notificationService.markAsRead(

            req.params.id,

            req.user._id

        );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Notification marked as read.",
            notification

        )

    );

});

/*
=========================================
Mark All Notifications As Read
=========================================
*/

export const markAllAsRead = asyncHandler(async (req, res) => {

    await notificationService.markAllAsRead(

        req.user._id

    );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "All notifications marked as read.",
            null

        )

    );

});

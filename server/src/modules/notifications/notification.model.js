import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(

    {

        /*
        =====================================
        Recipient
        =====================================
        */

        recipient: {

            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true

        },

        /*
        =====================================
        Notification Content
        =====================================
        */

        type: {

            type: String,

            enum: [

                "Low Stock",
                "Purchase Order Approved",
                "Shipment Delivered",
                "Invoice Generated",
                "Supplier Added",
                "Document Processed",
                "Document Uploaded"

            ],

            required: true

        },

        title: {

            type: String,
            required: true,
            trim: true

        },

        message: {

            type: String,
            required: true,
            trim: true

        },

        /*
        =====================================
        Related Entity
        (What This Notification Is About)
        =====================================
        */

        relatedEntityType: {

            type: String,
            default: null

        },

        relatedEntityId: {

            type: mongoose.Schema.Types.ObjectId,
            default: null

        },

        /*
        =====================================
        Read Status
        =====================================
        */

        isRead: {

            type: Boolean,
            default: false

        }

    },

    {

        timestamps: true

    }

);

/*
=====================================
Recipient's Inbox Is Always Queried
Newest-First, Often Filtered By
Read Status
=====================================
*/

notificationSchema.index({

    recipient: 1,
    createdAt: -1

});

const Notification = mongoose.model(

    "Notification",
    notificationSchema

);

export default Notification;

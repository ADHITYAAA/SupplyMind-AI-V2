import ApiError from "../common/errors/ApiError.js";
import { HTTP_STATUS } from "../common/constants/index.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALID_DOCUMENT_TYPES = [

    "Invoice",
    "Purchase Order",
    "Shipment",
    "Supplier Contract",
    "Inventory Report",
    "Forecast",
    "Other"

];

/*
=====================================
Login Input Validation

Catches Malformed Requests Before
They Reach The Database Layer —
An Empty Or Missing Email/Password,
Or An Email That Isn't Even Shaped
Like An Email
=====================================
*/

export const validateLogin = (req, res, next) => {

    const { email, password } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {

        return next(

            new ApiError(

                HTTP_STATUS.BAD_REQUEST,
                "Email is required."

            )

        );

    }

    if (!EMAIL_PATTERN.test(email.trim())) {

        return next(

            new ApiError(

                HTTP_STATUS.BAD_REQUEST,
                "Please provide a valid email address."

            )

        );

    }

    if (!password || typeof password !== "string" || !password.trim()) {

        return next(

            new ApiError(

                HTTP_STATUS.BAD_REQUEST,
                "Password is required."

            )

        );

    }

    next();

};

/*
=====================================
Document Upload Input Validation

Rejects An Unknown documentType
Immediately, Before Any Parsing,
Embedding, Or Graph Work Ever Starts
=====================================
*/

export const validateDocumentUpload = (req, res, next) => {

    const { documentType } = req.body;

    if (

        documentType &&
        !VALID_DOCUMENT_TYPES.includes(documentType)

    ) {

        return next(

            new ApiError(

                HTTP_STATUS.BAD_REQUEST,

                `Invalid document type. Must be one of: ` +
                VALID_DOCUMENT_TYPES.join(", ")

            )

        );

    }

    next();

};

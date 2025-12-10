import { body } from "express-validator";

// Strong password regex (min 6 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special char)
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

export const signupValidator = [
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("userId").notEmpty().withMessage("User ID is required"),
  body("password")
    .matches(strongPasswordRegex)
    .withMessage(
      "Password must be at least 6 characters and include uppercase, lowercase, number, and special character"
    ),
];

// 🟢 LOGIN
export const loginValidator = [
  body("uId").notEmpty().withMessage("User ID (uId) is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

// 🟢 CHANGE PASSWORD
export const changePasswordValidator = [
  body("oldPassword").notEmpty().withMessage("Old password is required"),
  body("newPassword")
    .matches(strongPasswordRegex)
    .withMessage(
      "New password must be at least 6 characters and include uppercase, lowercase, number, and special character"
    ),
  body("confirmPassword").notEmpty().withMessage("Confirm password is required"),
  body("newPassword").custom((value, { req }) => {
    if (value === req.body.oldPassword) {
      throw new Error("New password must be different from old password");
    }
    return true;
  }),
];

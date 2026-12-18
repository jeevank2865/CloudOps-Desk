import { body } from 'express-validator';

const name = body('name')
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage('Name must be between 2 and 100 characters');

const email = body('email')
  .trim()
  .isEmail()
  .withMessage('Please provide a valid email address')
  .normalizeEmail();

const password = body('password')
  .isString()
  .withMessage('Password must be a string')
  .isLength({ min: 8, max: 128 })
  .withMessage('Password must be between 8 and 128 characters');

export const registerValidation = [name, email, password];
export const loginValidation = [email, password];

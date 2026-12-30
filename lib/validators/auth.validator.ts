import { z } from "zod";

export const signupSchema = z.object({
    firstName: z.string().min(1, "First name is required").trim().min(2, "Must be at least 2 characters").max(50),
    lastName: z.string().min(1, "Last name is required").trim().min(2, "Must be at least 2 characters").max(50),
    email: z.string().min(1, "Email is required").trim().toLowerCase().email("Invalid email address"),
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Must contain an uppercase letter")
        .regex(/[a-z]/, "Must contain a lowercase letter")
        .regex(/[0-9]/, "Must contain a number")
        .regex(/[!@#$%^&*(),.?\":{}|<>]/, "Must contain a special character"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Password must be same",
        path: ["confirmPassword"]
    }
)

export const otpSchema = z.object({
    otp: z.string().regex(/^\d{4}$/, "OTP should not be empty and must be a 4-digit number"),
});

export const loginSchema = z.object({
    email: z.string().min(1, "Email is required").trim().toLowerCase().email("Invalid email address"),
    password: z.string().min(1, "Password is required")
});

export const emailSchema = z.object({
    email: z.string().min(1, "Email is required").trim().toLowerCase().email("Invalid email address")
});

export const ResetPassSchema = z.object({
    newPassword: z.string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Must contain an uppercase letter")
        .regex(/[a-z]/, "Must contain a lowercase letter")
        .regex(/[0-9]/, "Must contain a number")
        .regex(/[!@#$%^&*(),.?\":{}|<>]/, "Must contain a special character"),
    confirmNewPassword: z.string().min(1, "Password is required"),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Password must be same",
    path: ["confirmNewPassword"]
});

export const updateUserSchema = z.object({
    firstName: z.string().trim().min(2, "FirstName must be atleast 2 characters").max(50).optional(),
    lastName: z.string().trim().min(2, "LastName must be atleast 2 characters").max(50).optional(),
}).refine(
    (data) => data.firstName !== undefined || data.lastName !== undefined, {
    message: "At least one of firstName or lastName is required"
})

const dateOfBirthSchema = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .refine((value) => {
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value &&
            date <= new Date();
    }, "Enter a valid past date")
    .transform((value) => new Date(`${value}T00:00:00.000Z`));

export const onboardingProfileSchema = z.object({
    username: z.string().trim().toLowerCase().min(3, "Username must be atleast 3 characters").max(30).regex(/^[a-z0-9_]+$/),
    dateOfBirth: dateOfBirthSchema,
    timezone: z.string().trim().refine((timezone) => {
        try {
            new Intl.DateTimeFormat("en-US", { timeZone: timezone });
            return true;
        } catch {
            return false;
        }
    }, "Invalid timezone")
})


export type SignupFormData = z.infer<typeof signupSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
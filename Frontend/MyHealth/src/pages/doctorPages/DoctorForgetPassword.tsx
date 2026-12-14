import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import toast from "react-hot-toast";
import Input from "../../sharedComponents/Input";
import Button from "../../sharedComponents/Button";
import doctorLogin from "../../assets/doctorLogin.png";
import applogoWhite from "../../assets/applogoWhite.png";
import { forgotDoctorPassword } from "../../api/doctor/doctorApi";
import { sendMail } from "../../utils/mailService";

const doctorEmailSchema = z.object({
  email: z.string().email("Invalid email address"),
});

type DoctorEmailData = z.infer<typeof doctorEmailSchema>;

function DoctorForgetPassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<DoctorEmailData>({
    email: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof DoctorEmailData, string>>
  >({
    email: "",
  });
  const [isFormValid, setIsFormValid] = useState(false);
  const [touched, setTouched] = useState<Record<keyof DoctorEmailData, boolean>>({
    email: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  useEffect(() => {
    const result = doctorEmailSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof DoctorEmailData, string>> = {};
      result.error.errors.forEach((err) => {
        fieldErrors[err.path[0] as keyof DoctorEmailData] = err.message;
      });
      setErrors(fieldErrors);
      setIsFormValid(false);
    } else {
      setErrors({ email: "" });
      setIsFormValid(true);
    }
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({
      ...prev,
      [name as keyof DoctorEmailData]: true,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = doctorEmailSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof DoctorEmailData, string>> = {};
      result.error.errors.forEach((err) => {
        fieldErrors[err.path[0] as keyof DoctorEmailData] = err.message;
      });
      setErrors(fieldErrors);
      setTouched({ email: true });
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await forgotDoctorPassword(formData.email.trim());

      if (!response || !response.mailData) {
        toast.error("Failed to generate password reset magic link.");
        return;
      }

      await sendMail(response.mailData);

      setSentEmail(response.email || formData.email.trim());
      toast.success(
        "Password reset magic link sent to your email. Valid for 3 hours."
      );
    } catch (error: any) {
      console.error("Doctor forgot password error:", error);
      const errMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to send password reset email.";
      toast.error(errMessage);
      setErrors({ email: errMessage });
      setTouched({ email: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-200 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-70">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="doctorForgetPasswordGrid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="0.5"
                opacity="0.8"
              />
            </pattern>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="url(#doctorForgetPasswordGrid)"
          />
        </svg>
      </div>

      {/* Floating background elements */}
      <div className="absolute top-10 left-5 w-16 h-16 sm:w-20 sm:h-20 bg-blue-300/20 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute top-20 right-10 w-24 h-24 sm:w-32 sm:h-32 bg-purple-300/20 rounded-full blur-xl animate-pulse delay-1000"></div>
      <div className="absolute bottom-10 left-1/4 w-20 h-20 sm:w-24 sm:h-24 bg-blue-400/20 rounded-full blur-xl animate-pulse delay-2000"></div>

      {/* Header */}
      <header className="relative z-10 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="container mx-auto flex justify-start items-center">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 bg-blue-300 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-white/20">
              <img
                src={applogoWhite}
                alt="My Health Care Live logo"
                className="w-full h-full object-contain p-1"
              />
            </div>
            <span className="text-lg sm:text-xl md:text-2xl font-bold text-blue-300 drop-shadow-md">
              MY HEALTH CARE LIVE
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
        <div className="w-full max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl border border-white/30 overflow-hidden min-h-[500px] sm:min-h-[600px]">
            {/* Left Side - Illustration */}
            <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-blue-100 via-blue-50 to-white p-8 xl:p-12 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>
              <div className="relative z-10 max-w-md w-full">
                <img
                  src={doctorLogin}
                  alt="Doctor Forgot Password Illustration"
                  className="w-full h-auto object-contain drop-shadow-lg"
                />
                <div className="text-center mt-6">
                  <h3 className="text-xl xl:text-2xl font-bold text-gray-700 mb-2">
                    Reset Doctor Password
                  </h3>
                  <p className="text-sm xl:text-base text-gray-600 leading-relaxed">
                    Enter your registered doctor email to receive a magic reset
                    link valid for 3 hours.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side - Form / Confirmation */}
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 xl:p-12 bg-white">
              <div className="w-full max-w-md mx-auto">
                {/* Mobile Logo */}
                <div className="lg:hidden flex justify-center mb-6 sm:mb-8">
                  <div className="h-16 w-16 sm:h-20 sm:w-20 bg-gradient-to-br from-blue-300 to-blue-600 rounded-2xl shadow-lg overflow-hidden p-2">
                    <img
                      src={applogoWhite}
                      alt="My Health Care Live logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                {sentEmail ? (
                  <div className="text-center space-y-5">
                    <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 text-2xl font-bold">
                      ✓
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                      Check Your Email
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                      We sent a password reset magic link to{" "}
                      <span className="font-semibold text-gray-800">
                        {sentEmail}
                      </span>
                      . The link is valid for{" "}
                      <span className="font-semibold text-blue-600">
                        3 hours
                      </span>
                      .
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Click the magic link in your email to set a new password
                      for your My Health Care Live doctor account.
                    </p>

                    <div className="pt-2 space-y-3">
                      <Button
                        type="button"
                        text="Back to Doctor Login"
                        onClick={() => navigate("/doctor/login")}
                        className="w-full min-h-[48px] text-sm sm:text-base font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg transition-all duration-300"
                      />
                      <button
                        type="button"
                        onClick={() => setSentEmail(null)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium hover:underline"
                      >
                        Didn’t receive the email? Try again
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Header */}
                    <div className="text-center mb-6 sm:mb-8">
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2 sm:mb-3">
                        Forgot Password
                      </h1>
                      <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                        Enter your registered email address to receive a magic
                        password reset link
                      </p>
                    </div>

                    {/* Form */}
                    <form
                      onSubmit={handleSubmit}
                      className="space-y-5 sm:space-y-6"
                    >
                      <div className="space-y-4 sm:space-y-5">
                        <Input
                          id="email"
                          name="email"
                          label="Email Address"
                          type="email"
                          placeholder="Enter your registered email address"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className={`transition-all duration-200 min-h-[44px] text-sm sm:text-base ${
                            touched.email && errors.email
                              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                              : "focus:border-blue-500 focus:ring-blue-500/20"
                          }`}
                          error={touched.email ? errors.email : ""}
                        />
                      </div>

                      <div className="pt-2">
                        <Button
                          type="submit"
                          text={
                            isSubmitting
                              ? "Sending Magic Link..."
                              : "Send Magic Reset Link"
                          }
                          disabled={!isFormValid || isSubmitting}
                          className={`w-full min-h-[48px] sm:min-h-[52px] text-sm sm:text-base font-semibold rounded-xl transition-all duration-300 transform ${
                            isFormValid && !isSubmitting
                              ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                        />
                      </div>
                    </form>

                    {/* Back to Login */}
                    <div className="text-center mt-6 sm:mt-8 pt-4 border-t border-gray-100">
                      <p className="text-sm sm:text-base text-gray-600">
                        Remembered your password?{" "}
                        <button
                          type="button"
                          onClick={() => navigate("/doctor/login")}
                          className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors duration-200 min-h-[44px] inline-flex items-center"
                        >
                          Back to Sign In
                        </button>
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default DoctorForgetPassword;

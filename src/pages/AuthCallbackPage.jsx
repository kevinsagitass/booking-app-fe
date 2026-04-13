import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { authAPI } from "../lib/api";
import toast from "react-hot-toast";
import { LoadingScreen } from "../components/ui";

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("token");
    const error = params.get("error");

    if (error) {
      toast.error("Google sign-in failed. Please try again.");
      navigate("/login");
      return;
    }

    if (token) {
      // Store token temporarily to make the /me request
      setAuth({}, token);
      authAPI
        .getMe()
        .then((res) => {
          const user = res.data.data.user;
          setAuth(user, token);
          // toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
          navigate(user.role === "ADMIN" ? "/admin" : "/dashboard");
        })
        .catch((e) => {
          navigate("/login");
        });
    } else {
      navigate("/login");
    }
  }, []);

  return <LoadingScreen />;
}

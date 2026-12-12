import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import "../tracker/tracker.css";

export const metadata: Metadata = {
  title: "UNAIDS Login",
};

export default function UnaidsLoginPage() {
  return <LoginForm />;
}

import { notFound } from "next/navigation";
import SarvamTestClient from "./test-client";

export default function SarvamTestPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <SarvamTestClient />;
}

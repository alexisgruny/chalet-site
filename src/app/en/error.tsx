"use client";

import ErrorPage from "@/components/page/errorPage";

export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorPage {...props} lang="en" />;
}

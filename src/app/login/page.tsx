"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Alert from "@cloudscape-design/components/alert";
import Box from "@cloudscape-design/components/box";
import Button from "@cloudscape-design/components/button";
import Checkbox from "@cloudscape-design/components/checkbox";
import Container from "@cloudscape-design/components/container";
import Form from "@cloudscape-design/components/form";
import FormField from "@cloudscape-design/components/form-field";
import Header from "@cloudscape-design/components/header";
import Input from "@cloudscape-design/components/input";
import SpaceBetween from "@cloudscape-design/components/space-between";
import { ApiError, getSession, login } from "@/lib/api";
import styles from "./login.module.css";

const DEFAULT_REDIRECT = "/route53/v2/hostedzones";
const SHOW_DEMO_HINT = process.env.NEXT_PUBLIC_SHOW_DEMO_HINT !== "false";

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return DEFAULT_REDIRECT;
  }
  return rawNext;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const [account, setAccount] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    getSession()
      .then((session) => {
        if (!active) return;
        queryClient.setQueryData(["auth", "session"], session);
        router.replace(nextPath);
      })
      .catch(() => {
        if (active) {
          setCheckingSession(false);
        }
      });
    return () => {
      active = false;
    };
  }, [nextPath, queryClient, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const session = await login({
        account: account.trim(),
        username: username.trim(),
        password,
        remember,
      });
      queryClient.setQueryData(["auth", "session"], session);
      router.replace(nextPath);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setErrorMessage(
            err.message ||
              "Your authentication information is incorrect. Please try again.",
          );
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage("Unable to sign in. Please try again.");
      }
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <Box textAlign="center" padding="xxxl" color="text-body-secondary">
        Checking session...
      </Box>
    );
  }

  return (
    <main aria-label="Sign in" className={styles.loginPage}>
      <Box padding={{ top: "xxxl", horizontal: "l", bottom: "xl" }}>
        <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <SpaceBetween size="l">
          <Box textAlign="center">
            <Box variant="h1" fontSize="heading-xl" fontWeight="bold">
              AWS Route 53 Console
            </Box>
            <Box variant="p" color="text-body-secondary">
              IAM user sign in
            </Box>
          </Box>

          <Container header={<Header variant="h2">Sign in</Header>}>
            <form onSubmit={handleSubmit}>
              <Form
                actions={
                  <Button
                    variant="primary"
                    formAction="submit"
                    loading={submitting}
                    disabled={
                      !account.trim() || !username.trim() || !password
                    }
                    fullWidth
                  >
                    Sign in
                  </Button>
                }
              >
                <SpaceBetween size="m">
                  {errorMessage && (
                    <Alert type="error" header="There was a problem">
                      {errorMessage}
                    </Alert>
                  )}

                  <FormField
                    label="Account ID (12 digits) or account alias"
                    constraintText="For example, 123456789012 or demo-account"
                  >
                    <Input
                      value={account}
                      onChange={({ detail }) => setAccount(detail.value)}
                      placeholder="123456789012"
                      autoComplete="organization"
                      disabled={submitting}
                    />
                  </FormField>

                  <FormField label="IAM user name">
                    <Input
                      value={username}
                      onChange={({ detail }) => setUsername(detail.value)}
                      placeholder="admin"
                      autoComplete="username"
                      disabled={submitting}
                    />
                  </FormField>

                  <FormField label="Password">
                    <Input
                      type="password"
                      value={password}
                      onChange={({ detail }) => setPassword(detail.value)}
                      autoComplete="current-password"
                      disabled={submitting}
                    />
                  </FormField>

                  <Checkbox
                    checked={remember}
                    onChange={({ detail }) => setRemember(detail.checked)}
                    disabled={submitting}
                  >
                    Remember me
                  </Checkbox>
                </SpaceBetween>
              </Form>
            </form>
          </Container>

          {SHOW_DEMO_HINT && (
            <Alert type="info" header="Demo credentials">
              <SpaceBetween size="xxs">
                <Box variant="p">
                  Account: <strong>123456789012</strong> (or{" "}
                  <strong>demo-account</strong>)
                </Box>
                <Box variant="p">
                  IAM user name: <strong>admin</strong> · Password:{" "}
                  <strong>Route53Demo!23</strong>
                </Box>
              </SpaceBetween>
            </Alert>
          )}

          {/* UNVERIFIED-UI: Mocked AWS sign-in footer links */}
          <Box
            textAlign="center"
            variant="small"
            color="text-body-secondary"
          >
            © 2026, Amazon Web Services, Inc. or its affiliates. · Privacy · Terms
          </Box>
        </SpaceBetween>
      </div>
      </Box>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box textAlign="center" padding="xxxl" color="text-body-secondary">
          Loading...
        </Box>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

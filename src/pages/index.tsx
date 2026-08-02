import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import React from "react"

export default function HomePage() {
  return (
    <main
      style={{
        // maxWidth: 1200,
        height: "100vh",
        margin: "0 auto",
        padding: "96px 24px",
      }}
    >
      {/* Hero */}

      <section
        style={{
          textAlign: "center",
          marginBottom: 96,
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            // background: "var(--ifm-color-primary)",
            margin: "0 auto 24px",
          }}
        >
          <img src={useBaseUrl("/images/logo.png")} />
        </div>

        <h1
          style={{
            fontSize: 56,
            marginBottom: 20,
            fontWeight: 700,
          }}
        >
          0xPay
        </h1>

        <p
          style={{
            fontSize: 22,
            maxWidth: 720,
            margin: "0 auto",
            color: "var(--ifm-color-emphasis-700)",
            lineHeight: 1.7,
          }}
        >
          Developer documentation for integrating cryptocurrency payments, managing projects, processing webhooks and
          interacting with the API.
        </p>

        <div
          style={{
            marginTop: 48,
            display: "flex",
            justifyContent: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <Link
            className="button button--primary button--lg"
            to="/docs/overview"
            style={{ backgroundColor: "#3A6FF8" }}
          >
            Overview
          </Link>

          <Link className="button button--secondary button--lg" to="/docs/core-concepts/project">
            Docs
          </Link>
        </div>
      </section>
    </main>
  )
}

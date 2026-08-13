---
sidebar_position: 5
title: Webhook
---

# Webhook

The payment gateway uses webhooks to notify your application about events occurring within a Project.

Webhooks should be treated as notifications that allow your application to react to changes in real time. Depending on
the event type, your application may either process the event directly or retrieve the latest entity state using the
corresponding Retrieve API.

## Overview

Webhook endpoints are configured **per Project** in the Admin Panel.

Each supported entity has its own webhook configuration:

- Invoice
- Charge
- Payout

For every entity, you can configure:

- Webhook URL
- Enabled events

For example, a Charge webhook may subscribe only to:

- `charge:payment:confirmed`
- `charge:payment:failed`

while ignoring `charge:payment:pending`.

---

## Event Types

Webhook events are divided into two categories:

- **Entity-level events**
- **Payment-level events**

### Entity-level Events

Entity-level events indicate that the state of an entity has changed.

These events contain only the entity identifier. After receiving an entity-level event, retrieve the latest entity state
using the corresponding Retrieve API.

Examples:

- `invoice:paid`
- `invoice:underpaid`
- `invoice:overpaid`
- `invoice:expired`

### Payment-level Events

Payment-level events represent individual blockchain transactions.

Unlike entity-level events, payment-level events already contain all information required to process the payment and
typically do not require an additional Retrieve API request.

Examples:

- `invoice:payment:*`
- `charge:payment:*`

---

## Delivery Guarantees

Webhook delivery follows an **at-least-once** delivery model.

- Events may be delivered more than once.
- Event delivery order is **not guaranteed**.
- Consumers must process webhook notifications idempotently.

---

## Retry Policy

If delivery fails (for example, due to a timeout or a non-2xx response), the gateway automatically retries delivery for
up to **3 days**.

Retries use an exponential backoff strategy:

- Initial delay: **10 seconds**
- Backoff factor: **2**
- Maximum delay between retries: **10 minutes**

If delivery still fails after the retry window expires, the notification is considered permanently failed.

---

## Idempotency

Applications must process webhook notifications idempotently.

Because delivery follows an at-least-once model, the same notification may be delivered multiple times.

For **payment-level events**, it is recommended to use the transaction identifier (`tx.id`) to ensure that the same
blockchain transaction is never processed more than once.

For **entity-level events**, duplicate notifications are harmless. Simply retrieve the latest entity state using the
corresponding Retrieve API and reconcile your local data.

---

## Webhook Integration

To receive webhook notifications, configure a publicly accessible HTTP endpoint.

Before enabling webhooks:

1. Create a Project.
2. Obtain the `PROJECT_ID` and `PROJECT_SECRET`.
3. Configure webhook endpoints for the required entities in the Admin Panel.
4. Select the events your application should receive.

Your endpoint must:

- Accept HTTP `POST` requests.
- Respond with a `2xx` status code.
- Verify the webhook signature.
- Process webhook notifications idempotently.

---

## Webhook Payload Schema

Each webhook request contains the following fields:

| Field       | Type     | Description                                                              |
|-------------|----------|--------------------------------------------------------------------------|
| `id`        | `string` | Unique webhook notification identifier (uuid v7).                        |
| `event`     | `string` | Event type that triggered the webhook.                                   |
| `data`      | `object` | Event-specific payload.                                                  |
| `attempt`   | `number` | Current delivery attempt number.                                         |
| `timestamp` | `string` | ISO 8601 timestamp indicating when the webhook notification was created. |

---

## Signature Verification

Every webhook request includes an HMAC SHA-256 signature in the `X-Webhook-Signature` header.

The signature is calculated over the **raw HTTP request body** using the `PROJECT_SECRET` as the HMAC key.

To verify the webhook:

1. Read the raw request body exactly as received.
2. Compute an HMAC SHA-256 digest using the Project Secret.
3. Compare the computed digest with the value of the `X-Webhook-Signature` header using a constant-time comparison.

Requests with an invalid signature must be rejected.

> **Important**
>
> Always verify the signature using the **raw request body** before parsing the JSON payload. Re-encoding or modifying
> the request body will result in a different signature.

---

## Example

### TypeScript Example (NestJS Guard)

```typescript
class WebhookSignatureVerifier implements CanActivate {
  protected logger = new Logger(WebhookSignatureVerifier.name)
  protected static readonly signatureHeader = "X-Webhook-Signature"
  protected static readonly secret = process.env.ZERO_PAY_PROJECT_SECRET

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RawBodyRequest<Request>>()

    if (!req.rawBody) {
      this.logger.error(`Cannot validate webhook message because req.rawBody is undefined`)
      return false
    }

    const signatureHeader = req.header(WebhookSignatureVerifier.signatureHeader)
    if (!signatureHeader) {
      return false
    }

    const message = req.rawBody
    const computedSignature = WebhookSignatureVerifier.computeMessageSignature(
      message,
      WebhookSignatureVerifier.secret,
    )

    return crypto.timingSafeEqual(
      Buffer.from(signatureHeader, "hex"),
      Buffer.from(computedSignature, "hex"),
    )
  }

  public static computeMessageSignature(message: Buffer, apiSecret: Buffer) {
    return crypto.createHmac("sha256", apiSecret).update(message).digest("hex")
  }
}
```

---

## Best Practices

- Verify every webhook signature before processing the payload.
- Process webhook notifications idempotently.
- Treat entity-level events as state change notifications and retrieve the latest entity state using the corresponding
  Retrieve API.
- Payment-level events already contain the transaction information required for processing.
- Use `tx.id` to prevent processing the same blockchain transaction more than once.
- Respond with a `2xx` status code as quickly as possible.

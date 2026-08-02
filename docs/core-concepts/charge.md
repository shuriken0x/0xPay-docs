---
title: Charge
sidebar_position: 3
---

# Charge

A Charge allocates one or more permanent blockchain addresses that can be reused to receive payments from a customer.

Unlike an Invoice, a Charge never expires and does not have a payment status. Every incoming blockchain transaction is
reported independently through payment-level webhook events.

## How It Works

1. Create a Charge.
2. The gateway allocates one or more permanent deposit addresses.
3. Display the addresses to your customer.
4. The customer sends one or more blockchain transactions.
5. Receive payment-level webhook events as transactions are detected and confirmed.


## Create Charge

Creates a new Charge and returns the created Charge object.

```shell title="Request"
curl -X POST "$ZERO_PAY_URL/api/charge/create" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "reference": null,
    "blockchains": [
      "bitcoin",
      "litecoin",
      "dogecoin",
      "tron",
      "ethereum",
      "polygon",
      "bsc",
      "arbitrum",
      "base",
      "avalanche",
      "optimism",
      "solana",
      "ton",
      "ripple",
      "monero"
    ]
  }'
```

> **Using `reference`**
>
> The `reference` field is not interpreted by the gateway and is returned unchanged in Retrieve API responses and
> webhook notifications.
>
> A common integration pattern is to store the identifier of your internal record (for example, an order ID or user ID).
> This allows webhook handlers to locate the corresponding record in your application without maintaining an additional
> mapping.

---

## Charge Object

The Charge object represents a permanent set of deposit addresses assigned to a customer.

| Field       | Type             | Description                                                                      |
|-------------|------------------|----------------------------------------------------------------------------------|
| `id`        | `string`         | Unique Charge identifier.                                                        |
| `reference` | `string \| null` | Merchant-defined identifier returned in API responses and webhook notifications. |
| `memo`      | `string`         | Numeric memo/tag value used by supported blockchain networks.                    |
| `addresses` | `object`         | Blockchain deposit addresses grouped by network.                                 |
| `projectId` | `string`         | Identifier of the Project that owns the Charge.                                  |
| `createdAt` | `string`         | ISO 8601 timestamp indicating when the Charge was created.                       |

### Example

```json
{
  "id": "cedb1171-66b1-4eae-8781-4ff3362f3e5c",
  "reference": null,
  "memo": "10003",
  "addresses": {
	"bitcoin": "bcrt1q7am2j7lxjn3fuz8rp0p73fuekspvsegq7lrs5w",
	"litecoin": "bcrt1q7am2j7lxjn3fuz8rp0p73fuekspvsegq7lrs5w",
	"dogecoin": "bcrt1q7am2j7lxjn3fuz8rp0p73fuekspvsegq7lrs5w",
	"tron": "TGpzwqWZUeWwHCepUgejFzPY9WztM1412r",
	"ethereum": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"polygon": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"bsc": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"arbitrum": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"base": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"avalanche": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"optimism": "0x4b3b7d448a36e1fd21104c116f98043f4f9112d9",
	"solana": "9Lfo7WewNYofRB9UZhPQ2efbtRw42UF1VhYE8KVRdLWb",
	"ton": "UQBuTgz3aJaQktQqmQdGXXhmEnfxmg_Y_z1LQ8MRaZA7zV7y",
	"ripple": "rJ8WwCaSY1M1mxXrKJ5FHxv27eFsiaUqBw",
	"monero": "4CSnBQVTZvZ2WERcW7rmUFbACNJRDZjC49BKFeqPr2E9Ck9W6juC3dteoyfJ4BQKweLNBDbNFErQxPpucJEUb6uKBCn2rEx66LE3BTo1Ma"
  },
  "projectId": "019fc3f9-73a0-71e8-990a-866bbb00db80",
  "createdAt": "2026-08-02T19:35:33.035Z"
}
```

---

## Retrieve Charge

Retrieves the current Charge object.

To retrieve a Charge, provide its unique identifier in the `id` query parameter.

```shell title="Request"
curl -X GET \
  "$ZERO_PAY_URL/api/charge/retrieve?id=cedb1171-66b1-4eae-8781-4ff3362f3e5c" \
  -u "$ZERO_PAY_PROJECT_ID:$ZERO_PAY_PROJECT_SECRET"
```

Returns a [Charge Object](#charge-object).

Unlike an Invoice, retrieving a Charge is typically unnecessary during normal payment processing because payment-level
webhook events already contain the transaction details required by the application.

---



## Webhook

Charge exposes only **payment-level events**.

Each webhook represents a change in the lifecycle of an individual blockchain transaction. The payload already contains
all information required to process the payment and typically does not require an additional Retrieve API request.

Supported events:

| Event                      | Description                                                                   |
|----------------------------|-------------------------------------------------------------------------------|
| `charge:payment:pending`   | Transaction detected but not yet confirmed.                                   |
| `charge:payment:confirmed` | Transaction has reached the required number of confirmations.                 |
| `charge:payment:failed`    | Transaction became invalid (for example, due to a blockchain reorganization). |

All payment-level events share the same payload structure. Only the `event` field differs.

### Example

```json
{
  "id": "fd806c29-2657-4d0d-a008-e3b074cf7d49",
  "event": "charge:payment:confirmed",
  "data": {
	"id": "cedb1171-66b1-4eae-8781-4ff3362f3e5c",
	"tx": {
	  "id": "3f8c8234-9721-4475-ae92-1c27891a20b7",
	  "txid": "397f59d3e77b91cc8dd6ab2db13cad6b4b21dc995a27109b52bd562405c244d3",
	  "amount": "0.01",
	  "token": "BTC",
	  "blockchain": "bitcoin",
	  "detectedAt": "2026-08-01T00:19:37.452Z"
	},
	"meta": {
	  "reference": null
	}
  },
  "timestamp": "2026-08-01T00:19:38.252Z"
}
```

Applications should process payment-level events idempotently. Since webhook delivery follows an at-least-once model,
the same notification may be delivered multiple times. It is recommended to use `tx.id` to ensure that each blockchain
transaction is processed only once.
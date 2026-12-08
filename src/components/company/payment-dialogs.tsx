"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { InfoNote, Modal } from "@/components/ui/modal";
import { PartyHeader } from "@/components/ui/party-header";
import { type PaymentMethod, walletProblem } from "@/lib/company";
import { formatMoney } from "@/lib/job-posts";

/** Figma frame 382 "Frame 845" — signed. Offers payment, but only once both sides have signed. */
export function ContractSignedDialog({
  recruiter,
  amount,
  paymentDue,
  onPay,
  onClose,
}: {
  recruiter: string;
  /** Formatted, e.g. "€2,000". */
  amount: string;
  paymentDue: boolean;
  onPay: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="contract-signed-title" onClose={onClose} dim="dark" className="max-w-[439px] gap-8 p-6 sm:p-10">
      <PartyHeader />
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <h2 id="contract-signed-title" className="text-trim text-title text-primary">
              Contract Signed Successfully!
            </h2>
            <p className="text-trim max-w-[339px] text-body text-primary">
              Thank you for signing the contract with {recruiter}.{" "}
              {paymentDue
                ? "Your next step is to make the payment to activate the agreement."
                : `Once ${recruiter} has signed too, you can make the payment to activate the agreement.`}
            </p>
          </div>
          <InfoNote className="py-4">
            <ul className="flex list-disc flex-col gap-6 py-1 pl-4 leading-6">
              <li>NOTE: Payment would be released once hired.</li>
              <li>
                Total Amount Due: <span className="font-medium">{amount}</span>
              </li>
              <li>Payment Method: Credit/Debit Card or ScootOver Wallet.</li>
            </ul>
          </InfoNote>
        </div>
        <div className={`flex items-center ${paymentDue ? "justify-between" : "justify-end"}`}>
          {paymentDue ? (
            <>
              <Button variant="outline-sm" onClick={onClose}>
                Complete Later
              </Button>
              <Button variant="primary-sm" onClick={onPay}>
                <Image src="/bids/pay-coin.svg" alt="" width={16} height={16} />
                Make Payment Now
              </Button>
            </>
          ) : (
            <Button variant="primary-sm" onClick={onClose}>
              Done
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function Method({
  value,
  selected,
  disabled,
  icon,
  title,
  detail,
  aside,
  onSelect,
}: {
  value: PaymentMethod;
  selected: boolean;
  disabled?: boolean;
  icon: React.ReactNode;
  title: string;
  detail: string;
  aside?: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <label
      className={`flex items-center gap-4 rounded-2xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent sm:gap-8 sm:p-[31px] ${
        selected ? "border-mint-light bg-mint-light" : "border-[rgba(0,202,78,0.09)]"
      } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
    >
      <input
        type="radio"
        name="payment-method"
        value={value}
        checked={selected}
        disabled={disabled}
        onChange={onSelect}
        className="sr-only"
      />
      <Image src={selected ? "/bids/radio-on.svg" : "/bids/radio-off.svg"} alt="" width={18} height={18} className="shrink-0" />
      <span className="flex min-w-0 flex-1 items-center gap-4">
        {icon}
        <span className="flex min-w-0 flex-col gap-3">
          <span className="text-trim block text-title text-strong">{title}</span>
          <span className="text-trim block text-small text-tertiary">{detail}</span>
        </span>
      </span>
      {aside}
    </label>
  );
}

/**
 * Figma frame 399 — choose how to pay.
 * STUB: nothing is charged and no card details are collected. TODO: Stripe Checkout and a real wallet.
 */
export function PaymentDialog({
  amount,
  currency,
  wallet,
  onPay,
  onClose,
}: {
  amount: number;
  currency: string;
  wallet: number;
  onPay: (method: PaymentMethod) => void;
  onClose: () => void;
}) {
  const problem = walletProblem(wallet, amount, currency);
  const [method, setMethod] = useState<PaymentMethod>(problem ? "card" : "wallet");

  return (
    <Modal labelledBy="payment-title" onClose={onClose} dim="dark" className="max-w-[710px] rounded-2xl p-6 sm:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onPay(method);
        }}
        className="flex flex-col gap-8"
      >
        <h2 id="payment-title" className="text-trim text-title text-strong">
          Choose your preferred payment method
        </h2>
        <div className="flex flex-col gap-6">
          <div role="radiogroup" aria-labelledby="payment-title" className="flex flex-col gap-4 sm:mr-4">
            <Method
              value="wallet"
              selected={method === "wallet"}
              disabled={!!problem}
              icon={<Image src="/bids/wallet.svg" alt="" width={48} height={48} className="shrink-0" />}
              title="Scootover Wallet"
              detail={`Bal: ${formatMoney("€", wallet)}${problem ? ` · ${problem}` : ""}`}
              aside={
                <span title="The company wallet is coming soon" className="text-small whitespace-nowrap text-tertiary max-sm:hidden">
                  See wallet
                </span>
              }
              onSelect={() => setMethod("wallet")}
            />
            <Method
              value="card"
              selected={method === "card"}
              icon={
                <span className="flex h-[41.915px] w-12 shrink-0 items-center justify-center rounded-[10.817px] bg-[#f8f8f8]">
                  <Image src="/bids/stripe.svg" alt="" width={20} height={20} />
                </span>
              }
              title="Pay with Card"
              detail="Stripe payment"
              onSelect={() => setMethod("card")}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 sm:pl-16">
            {/* Figma says "Secure Payment", which wouldn't be true until payments are real. */}
            <p className="flex items-center gap-2.5 text-small text-value">
              <Image src="/bids/secure.svg" alt="" width={16} height={16} />
              Demo: no money will be taken
            </p>
            <div className="flex gap-6">
              <Button type="button" variant="outline-sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary-sm">
                <Image src="/bids/pay-coin.svg" alt="" width={16} height={16} />
                Pay Now
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/** Figma frame 401 — payment went through. Closes itself. */
export function PaymentSuccess({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const t = setTimeout(() => done.current(), 2200);
    return () => clearTimeout(t);
  }, []);
  return (
    <Modal labelledBy="payment-success-title" onClose={onDone} dim="dark" className="max-w-[548px] rounded-2xl p-8">
      <div role="status" className="flex flex-col items-center gap-8">
        <Image src="/bids/party-popper-lg.svg" alt="" width={68} height={68} />
        <p id="payment-success-title" className="text-trim text-title text-primary">
          Payment successful
        </p>
      </div>
    </Modal>
  );
}
